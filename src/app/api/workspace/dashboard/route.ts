import { NextResponse } from "next/server";
import { mapAdminRoleToWorkspaceRole, readSaasStore } from "@/lib/admin-store";
import { EVENT_PLATFORM_MODULES } from "@/lib/event-platform";
import { getStripeStatus } from "@/lib/stripe";
import { authenticateWorkspaceRequest } from "@/lib/workspace-auth";

export async function GET(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
  if (!auth.ok) return auth.response;

  const { user } = auth;
  const orgId = user.organizationId;
  const store = await readSaasStore();

  const organization = store.organizations.find((o) => o.id === orgId) || null;
  if (!organization) {
    return NextResponse.json(
      { ok: false, message: "Organization not found." },
      { status: 404 }
    );
  }

  // Strictly scoped to this single organization
  const events = store.events.filter((e) => e.organizationId === orgId);
  const subscriptions = store.subscriptions.filter((s) => s.organizationId === orgId);
  const subIds = new Set(subscriptions.map((s) => s.id));
  const invoices = store.invoices.filter((i) => i.organizationId === orgId);
  const invIds = new Set(invoices.map((i) => i.id));
  const payments = store.payments.filter(
    (p) =>
      (p.subscriptionId && subIds.has(p.subscriptionId)) ||
      (p.invoiceId && invIds.has(p.invoiceId))
  );
  const team = store.adminUsers
    .filter((u) => u.organizationId === orgId)
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: mapAdminRoleToWorkspaceRole(u.role),
      active: u.active,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    }));

  const stripeStatus = getStripeStatus();

  return NextResponse.json({
    ok: true,
    user,
    organization,
    integrations: {
      stripeConfigured: stripeStatus.configured,
      stripeMode: stripeStatus.mode,
      eventHostingConnected: false,
    },
    data: {
      events,
      subscriptions,
      invoices,
      payments,
      team,
      platformModules: EVENT_PLATFORM_MODULES,
    },
  });
}
