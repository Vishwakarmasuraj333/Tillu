"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Reveal, WordReveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function CtaAndNewsletterSection({
  theme = "dark",
}: {
  theme?: "dark" | "light";
}) {
  const isLight = theme === "light";

  return (
    <>
      {/* Host Game-Changing Events purple diagonal banner with animated hexagon texture */}
      <section
        className={
          isLight
            ? "relative bg-white py-10 sm:py-14"
            : "relative overflow-hidden bg-[#050819] py-16 sm:py-24"
        }
      >
        {!isLight && <AnimatedBackground variant="halo" />}
        <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
          <Reveal
            direction="left"
            distance={34}
            className="relative overflow-hidden rounded-tl-[52px] rounded-br-[52px] rounded-tr-xl rounded-bl-xl border border-[#7772FF]/35 bg-gradient-to-br from-[#2A0557] via-[#1c0b4a] to-[#0d193d] px-6 py-14 text-center shadow-[0_28px_74px_-22px_rgba(119,114,255,0.5)] sm:rounded-tl-[72px] sm:rounded-br-[72px] sm:px-14 sm:py-18"
          >
            {/* Subtle animated hexagon pattern */}
            <motion.img
              src="/official/host-bg.png"
              alt=""
              aria-hidden="true"
              animate={{ scale: [1, 1.08, 1], x: [0, -12, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-lighten"
            />
            {/* Soft drifting purple/cyan energy glow inside card */}
            <motion.div
              aria-hidden="true"
              animate={{ x: [-48, 48, -48], opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c3aed]/40 blur-3xl"
            />

            <div className="relative z-10 mx-auto max-w-xl">
              <WordReveal
                as="h2"
                from="top"
                text="Host Game-Changing Events"
                className="text-[clamp(1.85rem,3.8vw,2.9rem)] leading-[1.15] font-bold tracking-[-0.02em] text-white"
              />
              <Reveal direction="up" delay={0.14}>
                <p className="mt-3 text-sm font-medium text-white/85 sm:text-base">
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
          animate={{ x: [0, 36, 0], opacity: [0.22, 0.45, 0.22] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className={
            isLight
              ? "pointer-events-none absolute top-0 left-1/4 h-48 w-48 rounded-full bg-[#ddd6fe]/60 blur-3xl"
              : "pointer-events-none absolute top-0 left-1/4 h-56 w-56 rounded-full bg-[#7772FF]/25 blur-[100px]"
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
