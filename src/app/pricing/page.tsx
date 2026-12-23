import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { PricingClient } from "@/components/sections/PricingClient";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { PRICING_COMPARISON_ROWS } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing Plans",
  description:
    "Event Solutions For Everyone — Pricing That Fits Your Business. Hosted by Tillu: Standard (£99), Essential (£199), Enterprise (£299) per stand/month, or contact us for Self Managed deployment.",
  alternates: { canonical: `${SITE_URL}/pricing` },
};

export default function PricingPage() {
  return (
    <>
      <PageHeader
        index="PRICING"
        eyebrow="Event Solutions For Everyone"
        title="Pricing That Fits Your"
        accentWord="Business"
        description="Choose Hosted by Tillu per-stand plans with transparent visitor limits and full feature tiers, or enquire about Self Managed deployment."
      />

      {/* Interactive Hosted / Self Managed Pricing Plans */}
      <section className="relative overflow-hidden py-20 sm:py-24">
        <AnimatedBackground variant="aurora" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <PricingClient />
        </div>
      </section>

      {/* Complete Feature Comparison Matrix */}
      <section className="relative overflow-hidden border-y border-white/8 bg-[#071426] py-20 sm:py-28">
        <AnimatedBackground variant="spotlight" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
              Side-by-Side Comparison
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl">
              Compare Every Plan Capability
            </h2>
          </div>

          <div className="glass-panel overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[660px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-5 font-semibold text-[#A9B8CC]">Capability</th>
                  <th className="p-5 text-center font-semibold text-[#F7FAFF]">
                    Standard (£99)
                  </th>
                  <th className="p-5 text-center font-semibold text-[#48D8FF]">
                    Essential (£199)
                  </th>
                  <th className="p-5 text-center font-semibold text-[#F7FAFF]">
                    Enterprise (£299)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {PRICING_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="transition hover:bg-white/[0.02]">
                    <td className="p-4 sm:p-5 text-slate-200">{row.feature}</td>
                    {(["standard", "essential", "enterprise"] as const).map(
                      (col) => {
                        const value = row[col];
                        return (
                          <td key={col} className="p-4 sm:p-5 text-center">
                            {typeof value === "boolean" ? (
                              value ? (
                                <Check
                                  className="mx-auto h-4 w-4 text-[#48D8FF]"
                                  aria-label="Included"
                                />
                              ) : (
                                <Minus
                                  className="mx-auto h-4 w-4 text-slate-600"
                                  aria-label="Not included"
                                />
                              )
                            ) : (
                              <span className="font-mono text-xs text-slate-200">
                                {value}
                              </span>
                            )}
                          </td>
                        );
                      }
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection />
    </>
  );
}
