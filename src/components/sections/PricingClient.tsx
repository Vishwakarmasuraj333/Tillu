"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { PRICING_TIERS, TILLU_CONTACT } from "@/lib/content";
import { cn } from "@/lib/utils";

type HostingMode = "hosted" | "self-managed";

export function PricingClient() {
  const [mode, setMode] = useState<HostingMode>("hosted");

  return (
    <div>
      {/* Verified Tillu Hosting Mode Toggle */}
      <div className="mb-14 flex justify-center">
        <div
          role="tablist"
          aria-label="Deployment model"
          className="glass-panel inline-flex rounded-full p-1.5"
        >
          <button
            role="tab"
            aria-selected={mode === "hosted"}
            type="button"
            onClick={() => setMode("hosted")}
            className={cn(
              "rounded-full px-6 py-2.5 text-xs font-semibold tracking-wide transition sm:text-sm",
              mode === "hosted"
                ? "bg-gradient-to-r from-[#287BFF] to-[#3456D1] text-white shadow-[0_0_24px_-6px_rgba(72,216,255,0.65)]"
                : "text-[#A9B8CC] hover:text-white"
            )}
          >
            Hosted by Tillu
          </button>
          <button
            role="tab"
            aria-selected={mode === "self-managed"}
            type="button"
            onClick={() => setMode("self-managed")}
            className={cn(
              "rounded-full px-6 py-2.5 text-xs font-semibold tracking-wide transition sm:text-sm",
              mode === "self-managed"
                ? "bg-gradient-to-r from-[#287BFF] to-[#3456D1] text-white shadow-[0_0_24px_-6px_rgba(72,216,255,0.65)]"
                : "text-[#A9B8CC] hover:text-white"
            )}
          >
            Self Managed
          </button>
        </div>
      </div>

      {mode === "hosted" ? (
        <>
          <div className="grid gap-7 lg:grid-cols-3 lg:items-stretch">
            {PRICING_TIERS.map((tier) => (
              <article
                key={tier.id}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                }}
                className={cn(
                  "glass-panel glass-panel-hover card-sheen spotlight-surface relative flex flex-col rounded-[2rem] p-8",
                  tier.featured &&
                    "border-[#48D8FF]/55 shadow-[0_30px_90px_-28px_rgba(40,123,255,0.6)] lg:-translate-y-3"
                )}
              >
                {tier.badge && (
                  <span className="absolute -top-3.5 left-8 rounded-full border border-[#48D8FF]/50 bg-gradient-to-r from-[#287BFF] to-[#48D8FF] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#071426] shadow-[0_0_24px_-4px_rgba(72,216,255,0.75)]">
                    {tier.badge}
                  </span>
                )}

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-2xl font-semibold text-[#F7FAFF]">
                    {tier.name}
                  </h2>
                  <span className="rounded-full border border-[#48D8FF]/25 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[11px] text-[#48D8FF]">
                    {tier.visitorLimit}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                  {tier.description}
                </p>

                <div className="mt-7 flex items-baseline gap-2 border-y border-white/10 py-6">
                  <span className="font-mono text-5xl font-semibold tracking-tight text-[#F7FAFF]">
                    £{tier.monthlyPriceGbp}
                  </span>
                  <span className="text-sm text-[#A9B8CC]">
                    {tier.unitLabel}
                  </span>
                </div>

                <ul className="mt-7 flex-1 space-y-3.5">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-slate-200"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#48D8FF]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-9">
                  <Link
                    href="/contact"
                    className={cn(
                      "inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white",
                      tier.featured ? "btn-primary-glow" : "btn-ghost-glass"
                    )}
                  >
                    {tier.ctaLabel}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-[#A9B8CC]">
            Published Hosted-by-Tillu pricing per stand per month from{" "}
            <a
              href="https://tillu.co.uk/"
              target="_blank"
              rel="noreferrer"
              className="text-[#48D8FF] underline decoration-[#48D8FF]/40 underline-offset-4 hover:text-white"
            >
              tillu.co.uk
            </a>
            . Switch to &ldquo;Self Managed&rdquo; above to enquire about custom
            software deployment and branding.
          </p>
        </>
      ) : (
        <div className="glass-panel mx-auto max-w-3xl rounded-[2rem] border-[#48D8FF]/30 p-10 text-center sm:p-14">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
            Self-Managed Deployment
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-[#F7FAFF] sm:text-4xl">
            Custom Licensing &amp; Full Branding
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#A9B8CC]">
            Run Tillu under your own brand and internal workflows. Because
            self-managed deployment pricing depends on your event volume, custom
            integrations and support scope, our team provides a tailored
            quotation directly rather than listing a fixed public price.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/request-demo"
              className="btn-primary-glow inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white"
            >
              Request Pricing Quote
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href={`mailto:${TILLU_CONTACT.email}`}
              className="btn-ghost-glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
            >
              <Mail className="h-4 w-4 text-[#48D8FF]" />
              {TILLU_CONTACT.email}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
