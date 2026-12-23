"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function CtaAndNewsletterSection() {
  return (
    <>
      {/* Halo CTA Band inspired by reference video frame 40.9s */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <AnimatedBackground variant="halo" />

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <Reveal className="glass-panel card-sheen spotlight-surface rounded-[2.5rem] border-cyan-400/32 px-7 py-14 shadow-[0_30px_90px_-30px_rgba(40,123,255,0.5)] sm:px-14 sm:py-20">
            <div
              className="pointer-events-none absolute inset-x-10 top-0 h-px overflow-hidden"
              aria-hidden="true"
            >
              <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
              Ready to Launch?
            </p>
            <h2 className="mt-5 text-[clamp(2.1rem,4.5vw,3.6rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-white">
              Host{" "}
              <span className="font-serif text-[1.1em] font-normal italic text-gradient-electric">
                Game-Changing
              </span>{" "}
              Events
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Explore Tillu with our event specialists and design your next
              virtual, hybrid or in-person experience from concept to live
              analytics.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/request-demo"
                className="btn-primary-glow inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold text-white sm:w-auto"
              >
                Request a Demo
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="btn-ghost-glass inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold text-white sm:w-auto"
              >
                View Pricing
                <ArrowRight className="h-4 w-4 text-cyan-300" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Newsletter Band */}
      <section className="relative border-t border-white/8 bg-[#03091a] py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center">
          <div className="max-w-lg">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
              Subscribe to the Tillu{" "}
              <span className="font-serif font-normal italic text-cyan-300">
                Newsletter
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400 sm:text-base">
              Get practical event tips, virtual exhibition insights and product
              updates straight to your inbox.
            </p>
          </div>
          <NewsletterForm source="homepage" />
        </div>
      </section>
    </>
  );
}
