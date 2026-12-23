import { NextResponse } from "next/server";
import { getStripeStatus } from "@/lib/stripe";

export async function GET() {
  return NextResponse.json({
    ok: true,
    stripe: getStripeStatus(),
    pricingGbpPerStandMonthly: {
      hosted_by_tillu: {
        standard: 99,
        essential: 199,
        enterprise: 299,
      },
      self_managed: "custom_quote",
    },
  });
}
