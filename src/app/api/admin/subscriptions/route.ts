import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  appendAuditLog,
  appendNotification,
  makeId,
  mutateSaasStore,
  readSaasStore,
} from "@/lib/admin-store";
import { canAccessOrganization, VERIFIED_PLAN_RATES_GBP } from "@/lib/rbac";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import {
  subscriptionCreateSchema,
  subscriptionUpdateSchema,
} from "@/schemas/admin";
import type { SubscriptionRecord } from "@/types/admin";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "subscriptions:read");
  if (!auth.ok) return auth.response;

  const store = await readSaasStore();
  const subs = store.subscriptions.filter((s) =>
    canAccessOrganization(auth.user, s.organizationId)
  );
  return NextResponse.json({
    ok: true,
    paymentGatewayConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    data: subs,
  });
}

export async function POST(request: Request) {
  const auth = await authenticateAdminRequest(request, "subscriptions:write");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = subscriptionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid subscription details." },
      { status: 400 }
    );
  }

  if (!canAccessOrganization(auth.user, parsed.data.organizationId)) {
    return NextResponse.json(
      { ok: false, message: "Forbidden: cross-tenant access denied." },
      { status: 403 }
    );
  }

  const rate =
    parsed.data.deploymentMode === "hosted_by_tillu"
      ? VERIFIED_PLAN_RATES_GBP[parsed.data.plan]
      : null;

  const result = await mutateSaasStore((store) => {
    const org = store.organizations.find((o) => o.id === parsed.data.organizationId);
    if (!org) return { error: "Organization not found." as const };
    const now = new Date().toISOString();
    const record: SubscriptionRecord = {
      id: makeId("sub"),
      ...parsed.data,
      monthlyRateGbp: rate,
      createdAt: now,
      updatedAt: now,
    };
    store.subscriptions.unshift(record);
    return { record, orgName: org.name };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error },
      { status: 404 }
    );
  }

  await appendNotification({
    category: "subscription",
    title: `Subscription Updated: ${result.orgName}`,
    detail: `${result.record.plan} (${result.record.deploymentMode}) — ${result.record.status}`,
    entityType: "subscription",
    entityId: result.record.id,
  });

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "subscription.created",
    entityType: "subscription",
    entityId: result.record.id,
    metadata: {
      organizationId: result.record.organizationId,
      plan: result.record.plan,
      deploymentMode: result.record.deploymentMode,
      status: result.record.status,
    },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.record }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authenticateAdminRequest(request, "subscriptions:write");
  if (!auth.ok) return auth.response;

  let body: { id?: string; [key: string]: unknown };
  try {
    body = (await request.json()) as { id?: string; [key: string]: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!body.id) {
    return NextResponse.json(
      { ok: false, message: "Subscription ID is required." },
      { status: 400 }
    );
  }

  const parsed = subscriptionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid update payload." },
      { status: 400 }
    );
  }

  const result = await mutateSaasStore((store) => {
    const sub = store.subscriptions.find((s) => s.id === body.id);
    if (!sub) return { error: "not_found" as const };
    if (!canAccessOrganization(auth.user, sub.organizationId)) {
      return { error: "forbidden" as const };
    }
    Object.assign(sub, parsed.data, { updatedAt: new Date().toISOString() });
    if (sub.deploymentMode === "hosted_by_tillu") {
      sub.monthlyRateGbp = VERIFIED_PLAN_RATES_GBP[sub.plan];
    } else {
      sub.monthlyRateGbp = null;
    }
    return { record: sub };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error === "forbidden" ? "Forbidden" : "Not found" },
      { status: result.error === "forbidden" ? 403 : 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "subscription.updated",
    entityType: "subscription",
    entityId: result.record.id,
    metadata: parsed.data,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.record });
}

export async function DELETE(request: Request) {
  const auth = await authenticateAdminRequest(request, "subscriptions:write");
  if (!auth.ok) return auth.response;

  if (auth.user.role !== "super_admin") {
    return NextResponse.json(
      { ok: false, message: "Only Super Admin can delete subscriptions." },
      { status: 403 }
    );
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { ok: false, message: "Subscription ID query parameter is required." },
      { status: 400 }
    );
  }

  const removed = await mutateSaasStore((store) => {
    const idx = store.subscriptions.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    store.subscriptions.splice(idx, 1);
    return true;
  });

  if (!removed) {
    return NextResponse.json(
      { ok: false, message: "Subscription not found." },
      { status: 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "subscription.deleted",
    entityType: "subscription",
    entityId: id,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true });
}
