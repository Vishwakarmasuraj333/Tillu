"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Reveal, WordReveal } from "@/components/animations/Reveal";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { FlowingWaterWaves } from "@/components/three/FlowingWaterWaves";

export function CtaAndNewsletterSection({
  theme = "dark",
}: {
  theme?: "dark" | "light";
}) {
  const isLight = theme === "light";

  return (
    <>
      {/* Host Game-Changing Events banner with flowing animated water-wave background */}
      <section
        className={
          isLight
            ? "relative overflow-hidden bg-white py-10 sm:py-14"
            : "relative overflow-hidden bg-gradient-to-b from-[#04091b] via-[#07142e] to-[#070b22] py-16 sm:py-24"
        }
      >
        {!isLight && <FlowingWaterWaves subtle />}

        <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
          <Reveal
            direction="left"
            distance={34}
            className="relative overflow-hidden rounded-tl-[52px] rounded-br-[52px] rounded-tr-xl rounded-bl-xl border border-[#48D8FF]/30 bg-gradient-to-br from-[#0b1f4d] via-[#1c0f52] to-[#071426] px-6 py-14 text-center shadow-[0_28px_74px_-22px_rgba(40,123,255,0.52)] sm:rounded-tl-[72px] sm:rounded-br-[72px] sm:px-14 sm:py-20"
          >
            {/* Multi-layer flowing water waves clipped cleanly inside the banner */}
            <FlowingWaterWaves />

            {/* Subtle top glass sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#48D8FF]/70 to-transparent"
            />

            <div className="relative z-10 mx-auto max-w-xl">
              <WordReveal
                as="h2"
                from="top"
                text="Host Game-Changing Events"
                className="text-[clamp(1.85rem,3.8vw,2.9rem)] leading-[1.15] font-bold tracking-[-0.02em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
              />
              <Reveal direction="up" delay={0.14}>
                <p className="mt-3 text-sm font-medium text-white/90 sm:text-base">
                  Explore Tillu and plan your next event with us.
                </p>
              </Reveal>
              <Reveal direction="up" delay={0.22} className="mt-8">
                <Link
                  href="/request-demo"
                  className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-[#FFC400] px-9 py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_30px_-8px_rgba(255,196,0,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffd033] hover:shadow-[0_18px_38px_-6px_rgba(255,196,0,0.92)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <span className="relative z-10">Request Demo</span>
                </Link>
              </Reveal>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Subscribe To The Tillu Newsletter — seamlessly melts into #190134 footer */}
      <section
        className={
          isLight
            ? "relative overflow-hidden bg-[#f5f5f7] py-14 sm:py-18"
            : "relative overflow-hidden border-t border-white/8 bg-gradient-to-b from-[#070b22] via-[#120632] to-[#190134] py-16 sm:py-22"
        }
      >
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 32, 0], opacity: [0.18, 0.36, 0.18] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className={
            isLight
              ? "pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-transparent via-[#ddd6fe]/50 to-transparent blur-2xl"
              : "pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-transparent via-[#7772FF]/22 to-transparent blur-3xl"
          }
        />
        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <WordReveal
            as="h2"
            from="top"
            text="Subscribe To The Tillu Newsletter"
            className={
              isLight
                ? "text-[clamp(1.65rem,3.4vw,2.5rem)] leading-[1.18] font-bold tracking-[-0.02em] text-[#5B35A8]"
                : "text-[clamp(1.75rem,3.6vw,2.65rem)] leading-[1.18] font-bold tracking-[-0.02em] text-[#F7FAFF]"
            }
          />
          <Reveal direction="right" distance={30} delay={0.14}>
            <p
              className={
                isLight
                  ? "mt-2.5 text-sm font-semibold text-[#111827] sm:text-base"
                  : "mt-3 text-sm font-medium text-[#A9B8CC] sm:text-base"
              }
            >
              Get event tips, case studies and more straight to your inbox!
            </p>
          </Reveal>
          <Reveal direction="left" distance={30} delay={0.22} className="mt-8">
            <NewsletterForm source="homepage" variant="tillu" onDark={!isLight} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
