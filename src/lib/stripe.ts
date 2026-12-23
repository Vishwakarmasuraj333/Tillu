import crypto from "crypto";
import { VERIFIED_PLAN_RATES_GBP } from "@/lib/rbac";
import type { SubscriptionPlan, SubscriptionStatus } from "@/types/admin";

const STRIPE_API_BASE = "https://api.stripe.com/v1";
const WEBHOOK_TOLERANCE_SECONDS = 300;

export const TILLU_STRIPE_PLANS = {
  standard: {
    name: "Tillu Standard (Hosted by Tillu)",
    unitAmountGbpPence: (VERIFIED_PLAN_RATES_GBP.standard ?? 99) * 100,
    monthlyRateGbp: VERIFIED_PLAN_RATES_GBP.standard ?? 99,
    envPriceKey: "STRIPE_PRICE_STANDARD",
  },
  essential: {
    name: "Tillu Essential (Hosted by Tillu)",
    unitAmountGbpPence: (VERIFIED_PLAN_RATES_GBP.essential ?? 199) * 100,
    monthlyRateGbp: VERIFIED_PLAN_RATES_GBP.essential ?? 199,
    envPriceKey: "STRIPE_PRICE_ESSENTIAL",
  },
  enterprise: {
    name: "Tillu Enterprise (Hosted by Tillu)",
    unitAmountGbpPence: (VERIFIED_PLAN_RATES_GBP.enterprise ?? 299) * 100,
    monthlyRateGbp: VERIFIED_PLAN_RATES_GBP.enterprise ?? 299,
    envPriceKey: "STRIPE_PRICE_ENTERPRISE",
  },
} as const;

export function getStripeStatus() {
  const secretKey = process.env.STRIPE_SECRET_KEY || "";
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
  return {
    configured: Boolean(secretKey),
    webhookConfigured: Boolean(webhookSecret),
    mode: secretKey.startsWith("sk_live_")
      ? "live"
      : secretKey.startsWith("sk_test_")
        ? "test"
        : secretKey
          ? "configured_unknown_prefix"
          : "not_configured",
    requiredEnvVars: [
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "NEXT_PUBLIC_SITE_URL",
    ],
  };
}

export function mapStripeSubscriptionStatus(
  stripeStatus: string
): SubscriptionStatus {
  switch (stripeStatus) {
    case "active":
    case "trialing":
      return "active";
    case "past_due":
    case "unpaid":
      return "past_due";
    case "paused":
      return "paused";
    case "canceled":
      return "cancelled";
    case "incomplete_expired":
      return "expired";
    default:
      return "pending";
  }
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): { valid: boolean; reason?: string } {
  if (!signatureHeader) {
    return { valid: false, reason: "Missing stripe-signature header." };
  }

  let timestamp: string | null = null;
  const signatures: string[] = [];
  for (const part of signatureHeader.split(",")) {
    const [k, v] = part.trim().split("=");
    if (k === "t" && v) timestamp = v;
    if (k === "v1" && v) signatures.push(v);
  }

  if (!timestamp || signatures.length === 0) {
    return { valid: false, reason: "Malformed stripe-signature header." };
  }

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) {
    return { valid: false, reason: "Invalid webhook timestamp." };
  }

  const age = Math.abs(Math.floor(Date.now() / 1000) - tsNum);
  if (age > WEBHOOK_TOLERANCE_SECONDS) {
    return { valid: false, reason: "Webhook timestamp outside tolerance window." };
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");

  const matched = signatures.some((sig) => {
    if (!/^[0-9a-f]+$/i.test(sig)) return false;
    const sigBuf = Buffer.from(sig, "hex");
    if (sigBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  });

  return matched ? { valid: true } : { valid: false, reason: "Signature mismatch." };
}

export async function createStripeCheckoutSession(params: {
  organizationId: string;
  organizationName: string;
  customerEmail: string;
  plan: Exclude<SubscriptionPlan, "custom">;
  standCount: number;
  subscriptionId?: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<
  | { ok: true; sessionId: string; url: string }
  | { ok: false; status: number; message: string }
> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return {
      ok: false,
      status: 503,
      message:
        "Stripe is not configured on this server. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable checkout.",
    };
  }

  const planConfig = TILLU_STRIPE_PLANS[params.plan];
  const configuredPriceId = process.env[planConfig.envPriceKey];

  const form = new URLSearchParams();
  form.set("mode", "subscription");
  form.set("customer_email", params.customerEmail);
  form.set("success_url", params.successUrl);
  form.set("cancel_url", params.cancelUrl);
  form.set("client_reference_id", params.organizationId);
  form.set("metadata[organizationId]", params.organizationId);
  form.set("metadata[organizationName]", params.organizationName.slice(0, 100));
  form.set("metadata[plan]", params.plan);
  form.set("metadata[standCount]", String(params.standCount));
  if (params.subscriptionId) {
    form.set("metadata[subscriptionId]", params.subscriptionId);
  }
  form.set("subscription_data[metadata][organizationId]", params.organizationId);
  form.set("subscription_data[metadata][plan]", params.plan);
  form.set("subscription_data[metadata][standCount]", String(params.standCount));

  if (configuredPriceId) {
    form.set("line_items[0][price]", configuredPriceId);
    form.set("line_items[0][quantity]", String(params.standCount));
  } else {
    form.set("line_items[0][price_data][currency]", "gbp");
    form.set("line_items[0][price_data][product_data][name]", planConfig.name);
    form.set(
      "line_items[0][price_data][unit_amount]",
      String(planConfig.unitAmountGbpPence)
    );
    form.set("line_items[0][price_data][recurring][interval]", "month");
    form.set("line_items[0][quantity]", String(params.standCount));
  }

  try {
    const res = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
      signal: AbortSignal.timeout(12000),
    });

    const data = (await res.json()) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };

    if (!res.ok || !data.id || !data.url) {
      return {
        ok: false,
        status: res.status >= 400 ? res.status : 502,
        message: data.error?.message || "Failed to create Stripe Checkout session.",
      };
    }

    return { ok: true, sessionId: data.id, url: data.url };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "Stripe API request failed or timed out.",
    };
  }
}

export async function cancelStripeSubscription(
  stripeSubscriptionId: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return { ok: false, message: "STRIPE_SECRET_KEY is not configured." };
  }

  try {
    const res = await fetch(
      `${STRIPE_API_BASE}/subscriptions/${encodeURIComponent(stripeSubscriptionId)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${secretKey}` },
        signal: AbortSignal.timeout(12000),
      }
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      return {
        ok: false,
        message: data.error?.message || `Stripe cancel failed (HTTP ${res.status}).`,
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, message: "Stripe API cancel request failed or timed out." };
  }
}
