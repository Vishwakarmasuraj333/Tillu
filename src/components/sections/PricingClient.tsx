"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Crown, Rocket, Shield } from "lucide-react";
import { PRICING_TIERS, SELF_MANAGED_PRICING_TIERS } from "@/lib/content";
import { cn } from "@/lib/utils";

type HostingMode = "hosted" | "self-managed";

const TIER_ICONS = {
  standard: Shield,
  essential: Crown,
  enterprise: Rocket,
} as const;

const TIER_HEADERS = {
  standard: "from-[#432387] via-[#3456D1] to-[#287BFF]",
  essential: "from-[#2A0557] via-[#4c1d95] to-[#287BFF]",
  enterprise: "from-[#1e1b4b] via-[#3456D1] to-[#0891b2]",
} as const;

function formatGbp(amount: number) {
  return `£${amount.toLocaleString("en-GB")}`;
}

export function PricingClient() {
  const [mode, setMode] = useState<HostingMode>("hosted");
  const tiers = mode === "hosted" ? PRICING_TIERS : SELF_MANAGED_PRICING_TIERS;

  return (
    <div>
      {/* Animated Sliding Hosting Mode Toggle */}
      <div className="mb-14 flex flex-col items-center gap-4">
        <div
          role="tablist"
          aria-label="Deployment model"
          className="glass-panel relative inline-flex rounded-full border-[#48D8FF]/28 p-1.5 shadow-[0_14px_40px_-16px_rgba(40,123,255,0.45)]"
        >
          {(
            [
              { id: "hosted", label: "Hosted by Tillu" },
              { id: "self-managed", label: "Self Managed" },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setMode(tab.id)}
                className={cn(
                  "relative z-10 rounded-full px-7 py-2.5 text-xs font-semibold tracking-wide transition-colors sm:text-sm",
                  active ? "text-[#071426]" : "text-[#A9B8CC] hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="pricingModePill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#FFC400] via-[#ffd342] to-[#FFC400] shadow-[0_0_24px_-4px_rgba(255,196,0,0.75)]"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="px-4 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-[#48D8FF]/85">
          {mode === "hosted"
            ? "Hosted by Tillu · Per Stand / Month"
            : "Self-Managed Deployment · One Time Cost for V1.0"}
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
            {tiers.map((tier, idx) => {
              const Icon = TIER_ICONS[tier.id];
              const isFeatured = Boolean(tier.featured);

              return (
                <motion.article
                  key={`${mode}-${tier.id}`}
                  initial={{
                    opacity: 0,
                    x: idx === 0 ? -32 : idx === 2 ? 32 : 0,
                    y: idx === 1 ? 28 : 16,
                  }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.56,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -8 }}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                  }}
                  className={cn(
                    "glass-panel spotlight-surface group relative flex flex-col overflow-hidden rounded-[2rem] border transition-[border-color,box-shadow] duration-300",
                    isFeatured
                      ? "border-[#FFC400]/55 shadow-[0_32px_90px_-28px_rgba(255,196,0,0.32),0_0_40px_-16px_rgba(119,114,255,0.5)] lg:-mt-4"
                      : "border-white/14 shadow-[0_24px_70px_-28px_rgba(40,123,255,0.4)] hover:border-[#48D8FF]/55"
                  )}
                >
                  {/* Animated laser shimmer across top of card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-8 top-0 z-20 h-[2px] overflow-hidden"
                  >
                    <div
                      className={cn(
                        "animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent to-transparent",
                        isFeatured ? "via-[#FFC400]" : "via-[#48D8FF]"
                      )}
                    />
                  </div>

                  {/* Signature TillU Curved Colored Header Cap */}
                  <div
                    className={cn(
                      "relative bg-gradient-to-br px-7 pt-8 pb-12 text-center",
                      TIER_HEADERS[tier.id]
                    )}
                  >
                    {tier.badge && (
                      <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#FFC400]/60 bg-[#FFC400]/18 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#FFC400] backdrop-blur-md">
                        <Crown className="h-3 w-3" />
                        {tier.badge}
                      </span>
                    )}

                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/12 text-white backdrop-blur-md">
                      <Icon className="h-5 w-5" />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-white sm:text-[26px]">
                      {tier.name}
                    </h2>
                    <p className="mt-1.5 text-xs text-white/80">
                      {tier.visitorLimit} · {tier.unitLabel}
                    </p>
                  </div>

                  {/* Overlapping Iconic Price Pill (gold on Essential, white/cyan on Standard & Enterprise) */}
                  <div className="relative z-10 -mt-7 flex justify-center px-4">
                    <div
                      className={cn(
                        "inline-flex min-w-[152px] items-center justify-center rounded-full px-7 py-2.5 font-mono text-2xl font-bold whitespace-nowrap shadow-[0_12px_28px_-8px_rgba(2,6,23,0.7)] transition-transform duration-300 group-hover:scale-105 sm:text-3xl",
                        isFeatured
                          ? "bg-[#FFC400] text-[#2A0557] shadow-[0_14px_30px_-8px_rgba(255,196,0,0.7)]"
                          : "bg-[#F7FAFF] text-[#2A0557] ring-2 ring-[#48D8FF]/45"
                      )}
                    >
                      {formatGbp(tier.monthlyPriceGbp)}
                    </div>
                  </div>

                  {/* Card Body & Complete Exact Itemized Checklist */}
                  <div className="relative z-10 flex flex-1 flex-col px-6 pt-6 pb-8 sm:px-7">
                    <p className="text-center text-xs leading-relaxed text-[#A9B8CC] sm:text-[13px]">
                      {tier.description}
                    </p>

                    <ul className="mt-6 flex-1 divide-y divide-white/[0.07] border-t border-white/10">
                      {tier.features.map((feature, fIdx) => (
                        <li
                          key={`${feature}-${fIdx}`}
                          className="flex items-start gap-2.5 py-2.5 text-[13px] text-slate-200 transition-colors hover:text-white"
                        >
                          <Check
                            className={cn(
                              "mt-0.5 h-4 w-4 shrink-0",
                              isFeatured ? "text-[#FFC400]" : "text-[#48D8FF]"
                            )}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8">
                      <Link
                        href="/contact"
                        className={cn(
                          "group/btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3.5 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5",
                          isFeatured
                            ? "bg-[#FFC400] text-[#2A0557] shadow-[0_12px_30px_-8px_rgba(255,196,0,0.75)] hover:bg-[#ffd033]"
                            : "border border-[#48D8FF]/45 bg-[#2A0557] text-[#F7FAFF] shadow-[0_12px_28px_-10px_rgba(119,114,255,0.55)] hover:border-[#48D8FF] hover:bg-[#287BFF]"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full"
                        />
                        <span className="relative z-10">{tier.ctaLabel}</span>
                        <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {mode === "hosted" && (
            <p className="mt-10 text-center text-xs text-[#A9B8CC]">
              Hosted by Tillu pricing is per stand per month. Switch to &ldquo;Self Managed&rdquo; above to view one-time V1.0 deployment tiers (£10,000 / £20,000 / £30,000).
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
