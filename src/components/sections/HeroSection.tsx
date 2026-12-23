"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown } from "lucide-react";
import { HeroWordDrop } from "@/components/animations/Reveal";

const InteractiveScene = dynamic(
  () =>
    import("@/components/three/InteractiveScene").then(
      (mod) => mod.InteractiveScene
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(37,99,235,0.28),transparent_60%)]"
        aria-hidden="true"
      />
    ),
  }
);

const HERO_BULLETS = [
  "Immersive & life-like virtual venues",
  "Webinars, matchmaking & chat tools",
  "Powerful mobile event app",
  "Dedicated project support",
];

export function HeroSection() {
  return (
    <section
      aria-label="Hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#020617] pt-24 pb-16"
    >
      {/* Atmospheric midnight gradient lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(37,99,235,0.28) 0%, rgba(14,116,144,0.1) 42%, transparent 72%)",
        }}
      />

      {/* Subtle architectural energy grid */}
      <div
        className="bg-energy-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_18%,transparent_72%)]"
        aria-hidden="true"
      />

      {/* 3D Interactive Cube & Particle Scene */}
      <div className="pointer-events-auto absolute inset-0 z-0 opacity-95">
        <InteractiveScene variant="hero" />
      </div>

      {/* Subtle vignette so typography stays ultra crisp */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#020617]/70 via-[#020617]/28 to-[#020617]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_46%,rgba(2,6,23,0.42)_0%,rgba(2,6,23,0.72)_78%)]"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: -24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-400/30 bg-[#06122c]/75 px-3.5 py-1.5 text-center backdrop-blur-xl sm:gap-2.5 sm:px-4"
        >
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-100 sm:text-xs sm:tracking-[0.22em]">
            Enterprise Event Technology Platform
          </span>
        </motion.div>

        <h1 className="mt-7 max-w-5xl text-[clamp(2.35rem,5.8vw,4.95rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-white">
          <HeroWordDrop
            as="span"
            text="The Hybrid, In-Person &"
            accentWord="Virtual"
            delay={0.12}
            stagger={0.07}
            className="inline"
          />
          <br className="hidden sm:inline" />{" "}
          <HeroWordDrop
            as="span"
            text="Event Platform All Event Organizers Love"
            delay={0.44}
            stagger={0.055}
            className="inline"
          />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: -20, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.78, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
        >
          Tillu is an all-in-one hybrid, in-person and virtual events platform
          built to help organizations deliver remarkable conferences, trade shows,
          webinars and exhibitions that delight global audiences.
        </motion.p>

        {/* Hero verified value points */}
        <motion.ul
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 grid max-w-3xl grid-cols-1 gap-x-6 gap-y-2.5 text-left sm:grid-cols-2"
        >
          {HERO_BULLETS.map((bullet) => (
            <li
              key={bullet}
              className="flex items-center gap-2.5 text-sm text-slate-200/95"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>{bullet}</span>
            </li>
          ))}
        </motion.ul>

        {/* Dual CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row"
        >
          <Link
            href="/features"
            className="btn-primary-glow inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold text-white sm:w-auto"
          >
            Explore Features
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/request-demo"
            className="btn-ghost-glass inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold text-white sm:w-auto"
          >
            Request a Demo
            <ArrowUpRight className="h-4 w-4 text-cyan-300" />
          </Link>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#solutions-overview"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        aria-label="Scroll to event solutions"
        className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-[0.22em] text-slate-400 transition hover:text-cyan-300 sm:flex [@media(max-height:780px)]:hidden"
      >
        <span>Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-cyan-300" />
      </motion.a>
    </section>
  );
}
