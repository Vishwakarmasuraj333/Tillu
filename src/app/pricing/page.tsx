import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { PricingClient } from "@/components/sections/PricingClient";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { Reveal, SectionEyebrow, WordReveal } from "@/components/animations/Reveal";
import { PRICING_COMPARISON_ROWS } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing Plans",
  description:
    "Event Solutions For Everyone — Pricing That Fits Your Business. Hosted by Tillu: Standard (£99), Essential (£199), Enterprise (£299) per stand/month. Self Managed V1.0: Standard (£10,000), Essential (£20,000), Enterprise (£30,000) one time.",
  alternates: { canonical: `${SITE_URL}/pricing` },
};

export default function PricingPage() {
  return (
    <div className="bg-[#04091b] text-[#F7FAFF]">
      <PageHeader
        index="PRICING"
        eyebrow="Event Solutions For Everyone"
        title="Pricing That Fits Your"
        accentWord="Business"
        description="Choose Hosted by Tillu per-stand plans (£99–£299/mo) or Self Managed V1.0 deployment (£10,000–£30,000 one time) with full custom branding."
      />

      {/* Interactive Hosted / Self Managed Pricing Plans with animated blueprint grid */}
      <section className="relative overflow-hidden bg-[#04091b] py-20 sm:py-24">
        <AnimatedBackground variant="aurora" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_50%,black_25%,transparent_88%)]"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <PricingClient />
        </div>
      </section>

      {/* Complete Feature Comparison Matrix */}
      <section className="relative overflow-hidden border-t border-white/8 bg-[#050819] py-20 sm:py-28">
        <AnimatedBackground variant="spotlight" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10"
        >
          <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <SectionEyebrow label="Side-by-Side Comparison" />
            <WordReveal
              as="h2"
              from="top"
              text="Compare Every Plan Capability"
              className="mt-5 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl"
            />
          </div>

          <Reveal direction="up">
            <div className="glass-panel overflow-x-auto rounded-3xl border-[#48D8FF]/22">
              <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/12 bg-[#101840]/60">
                    <th className="p-5 font-semibold text-[#A9B8CC]">Capability</th>
                    <th className="p-5 text-center font-semibold text-[#F7FAFF]">
                      Standard (£99)
                    </th>
                    <th className="bg-[#7772FF]/15 p-5 text-center font-bold text-[#FFC400]">
                      Essential (£199)
                    </th>
                    <th className="p-5 text-center font-semibold text-[#48D8FF]">
                      Enterprise (£299)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {PRICING_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="transition hover:bg-white/[0.03]">
                      <td className="p-4 text-slate-200 sm:p-5">{row.feature}</td>
                      {(["standard", "essential", "enterprise"] as const).map(
                        (col) => {
                          const value = row[col];
                          return (
                            <td
                              key={col}
                              className={
                                col === "essential"
                                  ? "bg-[#7772FF]/8 p-4 text-center sm:p-5"
                                  : "p-4 text-center sm:p-5"
                              }
                            >
                              {typeof value === "boolean" ? (
                                value ? (
                                  <Check
                                    className={
                                      col === "essential"
                                        ? "mx-auto h-4 w-4 text-[#FFC400]"
                                        : "mx-auto h-4 w-4 text-[#48D8FF]"
                                    }
                                    aria-label="Included"
                                  />
                                ) : (
                                  <Minus
                                    className="mx-auto h-4 w-4 text-slate-600"
                                    aria-label="Not included"
                                  />
                                )
                              ) : (
                                <span
                                  className={
                                    col === "essential"
                                      ? "font-mono text-xs font-semibold text-[#FFC400]"
                                      : "font-mono text-xs text-slate-200"
                                  }
                                >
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
          </Reveal>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection theme="dark" />
    </div>
  );
}
