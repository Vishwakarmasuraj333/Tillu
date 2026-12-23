import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { appendAuditLog, appendNotification, mutateSaasStore } from "@/lib/admin-store";
import { canAccessOrganization } from "@/lib/rbac";
import { getClientIp } from "@/lib/security";
import { cancelStripeSubscription } from "@/lib/stripe";
import { hashIp } from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAdminRequest(request, "subscriptions:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const subInfo = await mutateSaasStore((store) => {
    const sub = store.subscriptions.find((s) => s.id === id);
    if (!sub) return { error: "not_found" as const };
    if (!canAccessOrganization(auth.user, sub.organizationId)) {
      return { error: "forbidden" as const };
    }
    return {
      stripeSubscriptionId: sub.stripeSubscriptionId || null,
      organizationId: sub.organizationId,
    };
  });

  if ("error" in subInfo) {
    return NextResponse.json(
      { ok: false, message: subInfo.error === "forbidden" ? "Forbidden" : "Not found" },
      { status: subInfo.error === "forbidden" ? 403 : 404 }
    );
  }

  let stripeCancelled = false;
  if (subInfo.stripeSubscriptionId) {
    const cancelRes = await cancelStripeSubscription(subInfo.stripeSubscriptionId);
    if (!cancelRes.ok) {
      return NextResponse.json(
        { ok: false, message: cancelRes.message },
        { status: 502 }
      );
    }
    stripeCancelled = true;
  }

  const updated = await mutateSaasStore((store) => {
    const sub = store.subscriptions.find((s) => s.id === id);
    if (!sub) return null;
    sub.status = "cancelled";
    sub.expiryDate = new Date().toISOString();
    sub.updatedAt = sub.expiryDate;
    return sub;
  });

  await appendNotification({
    category: "subscription",
    title: "Subscription Cancelled",
    detail: `${id} cancelled${stripeCancelled ? " via Stripe" : " (local record)"}.`,
    entityType: "subscription",
    entityId: id,
  });

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "subscription.cancelled",
    entityType: "subscription",
    entityId: id,
    metadata: { stripeCancelled },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, stripeCancelled, data: updated });
}
