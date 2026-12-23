import { NextResponse } from "next/server";
import {
  appendAuditLog,
  appendNotification,
  makeId,
  mutateSaasStore,
} from "@/lib/admin-store";
import { VERIFIED_PLAN_RATES_GBP } from "@/lib/rbac";
import {
  mapStripeSubscriptionStatus,
  verifyStripeWebhookSignature,
} from "@/lib/stripe";
import type { SubscriptionPlan } from "@/types/admin";

interface StripeEvent {
  id?: string;
  type?: string;
  data?: {
    object?: Record<string, unknown>;
  };
}

function asValidPlan(raw: unknown): SubscriptionPlan {
  if (raw === "standard" || raw === "essential" || raw === "enterprise" || raw === "custom") {
    return raw;
  }
  return "standard";
}

function isoFromUnix(val: unknown): string | null {
  if (typeof val !== "number" || !Number.isFinite(val)) return null;
  return new Date(val * 1000).toISOString();
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      {
        ok: false,
        message: "STRIPE_WEBHOOK_SECRET is not configured on this server.",
      },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  const verification = verifyStripeWebhookSignature(rawBody, signature, webhookSecret);
  if (!verification.valid) {
    return NextResponse.json(
      { ok: false, message: verification.reason || "Invalid webhook signature." },
      { status: 400 }
    );
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed webhook JSON." },
      { status: 400 }
    );
  }

  const eventId = event.id;
  const eventType = event.type;
  const obj = event.data?.object;
  if (!eventId || !eventType || !obj) {
    return NextResponse.json(
      { ok: false, message: "Incomplete Stripe event payload." },
      { status: 400 }
    );
  }

  const result = await mutateSaasStore((store) => {
    if (store.processedWebhookEvents.includes(eventId)) {
      return { duplicate: true as const };
    }

    const now = new Date().toISOString();
    const metadata = (obj.metadata as Record<string, unknown> | undefined) || {};
    let notification: {
      title: string;
      detail: string;
      entityType: string;
      entityId: string | null;
    } | null = null;

    if (eventType === "checkout.session.completed") {
      const orgId = String(metadata.organizationId || obj.client_reference_id || "");
      const subRefId = metadata.subscriptionId ? String(metadata.subscriptionId) : null;
      const stripeSubId = obj.subscription ? String(obj.subscription) : null;
      const stripeCustomerId = obj.customer ? String(obj.customer) : null;
      const plan = asValidPlan(metadata.plan);
      const standCount = Math.max(1, Number(metadata.standCount) || 1);

      const org = store.organizations.find((o) => o.id === orgId);
      if (org) {
        let sub =
          (subRefId && store.subscriptions.find((s) => s.id === subRefId)) ||
          (stripeSubId &&
            store.subscriptions.find((s) => s.stripeSubscriptionId === stripeSubId)) ||
          null;

        if (sub) {
          sub.status = "active";
          sub.plan = plan;
          sub.standCount = standCount;
          sub.monthlyRateGbp = VERIFIED_PLAN_RATES_GBP[plan];
          sub.stripeCustomerId = stripeCustomerId;
          sub.stripeSubscriptionId = stripeSubId;
          sub.updatedAt = now;
        } else {
          sub = {
            id: makeId("sub"),
            organizationId: org.id,
            deploymentMode: "hosted_by_tillu",
            plan,
            status: "active",
            standCount,
            monthlyRateGbp: VERIFIED_PLAN_RATES_GBP[plan],
            stripeCustomerId,
            stripeSubscriptionId: stripeSubId,
            startDate: now.slice(0, 10),
            renewalDate: null,
            expiryDate: null,
            notes: `Created via Stripe Checkout (${String(obj.id || eventId)})`,
            createdAt: now,
            updatedAt: now,
          };
          store.subscriptions.unshift(sub);
        }

        notification = {
          title: `Checkout Completed: ${org.name}`,
          detail: `${plan} (${standCount} stand${standCount > 1 ? "s" : ""}) activated via Stripe.`,
          entityType: "subscription",
          entityId: sub.id,
        };
      }
    } else if (
      eventType === "customer.subscription.created" ||
      eventType === "customer.subscription.updated" ||
      eventType === "customer.subscription.deleted"
    ) {
      const stripeSubId = String(obj.id || "");
      const stripeCustomerId = obj.customer ? String(obj.customer) : null;
      const orgId = metadata.organizationId ? String(metadata.organizationId) : "";
      const mappedStatus =
        eventType === "customer.subscription.deleted"
          ? "cancelled"
          : mapStripeSubscriptionStatus(String(obj.status || "pending"));
      const renewalDate = isoFromUnix(obj.current_period_end);
      const expiryDate =
        eventType === "customer.subscription.deleted"
          ? now
          : isoFromUnix(obj.ended_at);

      let sub = store.subscriptions.find(
        (s) => s.stripeSubscriptionId === stripeSubId
      );
      if (!sub && orgId && store.organizations.some((o) => o.id === orgId)) {
        const plan = asValidPlan(metadata.plan);
        const standCount = Math.max(1, Number(metadata.standCount) || 1);
        sub = {
          id: makeId("sub"),
          organizationId: orgId,
          deploymentMode: "hosted_by_tillu",
          plan,
          status: mappedStatus,
          standCount,
          monthlyRateGbp: VERIFIED_PLAN_RATES_GBP[plan],
          stripeCustomerId,
          stripeSubscriptionId: stripeSubId,
          startDate: isoFromUnix(obj.start_date) || now,
          renewalDate,
          expiryDate,
          notes: "Synchronized via Stripe webhook",
          createdAt: now,
          updatedAt: now,
        };
        store.subscriptions.unshift(sub);
      } else if (sub) {
        sub.status = mappedStatus;
        if (stripeCustomerId) sub.stripeCustomerId = stripeCustomerId;
        if (renewalDate) sub.renewalDate = renewalDate;
        if (expiryDate) sub.expiryDate = expiryDate;
        sub.updatedAt = now;
      }

      if (sub) {
        notification = {
          title: `Subscription ${mappedStatus.replace("_", " ")}`,
          detail: `Stripe event ${eventType} synced for ${sub.id}.`,
          entityType: "subscription",
          entityId: sub.id,
        };
      }
    } else if (
      eventType === "invoice.payment_succeeded" ||
      eventType === "invoice.payment_failed"
    ) {
      const stripeInvoiceId = String(obj.id || eventId);
      const stripeSubId = obj.subscription ? String(obj.subscription) : null;
      const amountPence =
        eventType === "invoice.payment_succeeded"
          ? Number(obj.amount_paid) || 0
          : Number(obj.amount_due) || 0;
      const amountGbp = Math.round(amountPence / 100);
      const payStatus =
        eventType === "invoice.payment_succeeded" ? "succeeded" : "failed";

      const sub = stripeSubId
        ? store.subscriptions.find((s) => s.stripeSubscriptionId === stripeSubId)
        : null;

      if (sub) {
        let invoice = store.invoices.find(
          (i) => i.externalRef === stripeInvoiceId
        );
        if (!invoice) {
          invoice = {
            id: makeId("inv"),
            invoiceNumber: String(obj.number || `STRIPE-${stripeInvoiceId.slice(-8)}`),
            organizationId: sub.organizationId,
            subscriptionId: sub.id,
            amountGbp,
            status: payStatus,
            externalRef: stripeInvoiceId,
            issuedAt: now,
            dueAt: isoFromUnix(obj.due_date),
          };
          store.invoices.unshift(invoice);
        } else {
          invoice.status = payStatus;
          invoice.amountGbp = amountGbp;
        }

        const txnId = String(obj.payment_intent || obj.charge || stripeInvoiceId);
        const existingPayment = store.payments.find(
          (p) => p.externalTxnId === txnId
        );
        if (!existingPayment) {
          store.payments.unshift({
            id: makeId("pay"),
            subscriptionId: sub.id,
            invoiceId: invoice.id,
            provider: "stripe",
            externalTxnId: txnId,
            amountGbp,
            status: payStatus,
            recordedAt: now,
          });
        }

        if (payStatus === "failed") {
          sub.status = "past_due";
          sub.updatedAt = now;
        } else {
          sub.status = "active";
          sub.updatedAt = now;
        }

        notification = {
          title:
            payStatus === "succeeded"
              ? `Payment Received (£${amountGbp})`
              : `Payment Failed (£${amountGbp})`,
          detail: `Invoice ${invoice.invoiceNumber} marked ${payStatus}.`,
          entityType: "subscription",
          entityId: sub.id,
        };
      }
    }

    store.processedWebhookEvents.unshift(eventId);
    if (store.processedWebhookEvents.length > 500) {
      store.processedWebhookEvents = store.processedWebhookEvents.slice(0, 500);
    }

    return { duplicate: false as const, notification };
  });

  if (result.duplicate) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  if (result.notification) {
    await appendNotification({
      category: "subscription",
      ...result.notification,
    }).catch(() => {});
  }

  await appendAuditLog({
    actorId: "stripe_webhook",
    actorEmail: "webhook@stripe.com",
    actorRole: "system",
    action: `stripe.${eventType}`,
    entityType: "webhook",
    entityId: eventId,
  }).catch(() => {});

  return NextResponse.json({ ok: true, received: eventType });
}
