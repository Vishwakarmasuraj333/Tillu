import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { appendAuditLog, readSaasStore } from "@/lib/admin-store";
import { canAccessOrganization } from "@/lib/rbac";
import {
  getClientIp,
  verifySameOriginCsrf,
} from "@/lib/security";
import { createStripeCheckoutSession, getStripeStatus } from "@/lib/stripe";
import { hashIp } from "@/lib/storage";
import { SITE_URL } from "@/lib/utils";
import { authenticateWorkspaceRequest } from "@/lib/workspace-auth";

const checkoutSchema = z.object({
  organizationId: z.string().trim().min(3),
  plan: z.enum(["standard", "essential", "enterprise"]),
  standCount: z.number().int().min(1).max(1000),
  subscriptionId: z.string().trim().optional(),
  returnTo: z.enum(["admin", "workspace"]).optional(),
});


export async function POST(request: Request) {
  if (!verifySameOriginCsrf(request)) {
    return NextResponse.json(
      { ok: false, message: "Cross-origin request rejected." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please provide valid checkout plan details." },
      { status: 400 }
    );
  }

  // Authorize either active Admin (subscriptions:write) OR active Workspace Owner/Admin for that exact org
  let actor: { id: string; email: string; role: string } | null = null;
  const wsAuth = await authenticateWorkspaceRequest(request);

  if (
    wsAuth.ok &&
    wsAuth.user.organizationId === parsed.data.organizationId &&
    (wsAuth.user.role === "owner" || wsAuth.user.role === "admin")
  ) {
    actor = {
      id: wsAuth.user.userId,
      email: wsAuth.user.email,
      role: `workspace:${wsAuth.user.role}`,
    };
  } else {
    const auth = await authenticateAdminRequest(request, "subscriptions:write");
    if (!auth.ok) return auth.response;
    if (!canAccessOrganization(auth.user, parsed.data.organizationId)) {
      return NextResponse.json(
        { ok: false, message: "Forbidden: cross-tenant access denied." },
        { status: 403 }
      );
    }
    actor = { id: auth.user.userId, email: auth.user.email, role: auth.user.role };
  }

  const status = getStripeStatus();
  if (!status.configured) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        requiredEnvVars: status.requiredEnvVars,
        message:
          "Stripe checkout is not configured in this environment. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable live checkout.",
      },
      { status: 503 }
    );
  }

  const store = await readSaasStore();
  const org = store.organizations.find((o) => o.id === parsed.data.organizationId);
  if (!org) {
    return NextResponse.json(
      { ok: false, message: "Organization not found." },
      { status: 404 }
    );
  }

  const returnPath = parsed.data.returnTo === "workspace" ? "/workspace" : "/admin";
  const result = await createStripeCheckoutSession({
    organizationId: org.id,
    organizationName: org.name,
    customerEmail: org.primaryEmail,
    plan: parsed.data.plan,
    standCount: parsed.data.standCount,
    subscriptionId: parsed.data.subscriptionId,
    successUrl: `${SITE_URL}${returnPath}?billing=success`,
    cancelUrl: `${SITE_URL}${returnPath}?billing=cancelled`,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  await appendAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action: "billing.checkout_created",
    entityType: "organization",
    entityId: org.id,
    metadata: {
      plan: parsed.data.plan,
      standCount: parsed.data.standCount,
      stripeSessionId: result.sessionId,
    },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({
    ok: true,
    sessionId: result.sessionId,
    url: result.url,
  });
}
