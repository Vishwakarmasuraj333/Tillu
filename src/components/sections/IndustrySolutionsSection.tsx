"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { Reveal, SectionEyebrow, WordReveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { INDUSTRY_CATEGORIES } from "@/lib/content";
import { cn } from "@/lib/utils";

export function IndustrySolutionsSection() {
  const [activeId, setActiveId] = useState(INDUSTRY_CATEGORIES[0].id);
  const current =
    INDUSTRY_CATEGORIES.find((c) => c.id === activeId) ?? INDUSTRY_CATEGORIES[0];

  return (
    <section
      id="industry-solutions"
      className="relative overflow-hidden border-t border-white/8 bg-[#04091b] py-20 sm:py-28"
    >
      {/* Seamless dark aurora + blueprint drift matching rest of homepage */}
      <AnimatedBackground variant="aurora" />
      {/* Clearly visible animated architectural blueprint grid lines */}
      <div
        aria-hidden="true"
        className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_50%,black_32%,transparent_90%)]"
      />

      {/* Animated SVG circuit & diagonal perspective energy lines with traveling pulses */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="indLineCyan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#48D8FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#48D8FF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#48D8FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="indLineViolet" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7772FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#7772FF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7772FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Fine static diagonal architectural lines */}
        <line x1="0" y1="120" x2="1440" y2="260" stroke="#48D8FF" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="0" y1="360" x2="1440" y2="220" stroke="#7772FF" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="0" y1="540" x2="1440" y2="660" stroke="#48D8FF" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="0" y1="680" x2="1440" y2="500" stroke="#287BFF" strokeOpacity="0.18" strokeWidth="1" />

        {/* Animated dashed energy lines flowing continuously */}
        <motion.path
          d="M -60 175 L 360 175 L 430 235 L 1500 235"
          fill="none"
          stroke="url(#indLineCyan)"
          strokeWidth="1.6"
          strokeDasharray="140 220"
          animate={{ strokeDashoffset: [0, -720] }}
          transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M 1500 410 L 1060 410 L 990 350 L -60 350"
          fill="none"
          stroke="url(#indLineViolet)"
          strokeWidth="1.6"
          strokeDasharray="160 240"
          animate={{ strokeDashoffset: [0, 800] }}
          transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M -60 615 L 520 615 L 590 555 L 1500 555"
          fill="none"
          stroke="url(#indLineCyan)"
          strokeWidth="1.4"
          strokeDasharray="120 200"
          animate={{ strokeDashoffset: [0, -640] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {/* Crisp sweeping horizontal laser scan lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[22%] h-px overflow-hidden bg-[#48D8FF]/12">
        <div className="animate-line-shimmer h-full w-2/3 bg-gradient-to-r from-transparent via-[#48D8FF]/90 to-transparent" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[54%] h-px overflow-hidden bg-[#7772FF]/12">
        <motion.div
          animate={{ x: ["120%", "-120%"] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: "linear" }}
          className="h-full w-2/3 bg-gradient-to-r from-transparent via-[#7772FF]/90 to-transparent"
        />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[82%] h-px overflow-hidden bg-[#48D8FF]/12">
        <motion.div
          animate={{ x: ["-120%", "120%"] }}
          transition={{ duration: 9, repeat: Infinity, ease: "linear", delay: 1.5 }}
          className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#FFC400]/65 to-transparent"
        />
      </div>

      {/* Subtle glowing vertical trace lines */}
      {[
        { left: "14%", color: "via-[#48D8FF]/55", dur: 7, delay: 0 },
        { left: "50%", color: "via-[#7772FF]/50", dur: 9, delay: 1.5 },
        { left: "86%", color: "via-[#48D8FF]/55", dur: 8, delay: 0.8 },
      ].map((vl) => (
        <div
          key={vl.left}
          aria-hidden="true"
          style={{ left: vl.left }}
          className="pointer-events-none absolute inset-y-0 w-px overflow-hidden bg-white/[0.06]"
        >
          <motion.div
            animate={{ y: ["-100%", "200%"] }}
            transition={{ duration: vl.dur, repeat: Infinity, ease: "linear", delay: vl.delay }}
            className={`h-44 w-full bg-gradient-to-b from-transparent ${vl.color} to-transparent`}
          />
        </div>
      ))}

      {/* Top electric shimmer line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10"
      >
        <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
      </div>

      {/* Animated SVG geometric graphics (rotating orbital rings + subtle constellation nodes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[340px] w-[340px] opacity-30 sm:h-[420px] sm:w-[420px]"
      >
        <motion.svg
          viewBox="0 0 300 300"
          className="h-full w-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="150" cy="150" r="120" fill="none" stroke="#48D8FF" strokeWidth="1" strokeDasharray="6 10" />
          <circle cx="150" cy="150" r="88" fill="none" stroke="#7772FF" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="270" cy="150" r="4" fill="#48D8FF" />
          <circle cx="62" cy="150" r="3.5" fill="#FFC400" />
        </motion.svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-[340px] w-[340px] opacity-28 sm:h-[420px] sm:w-[420px]"
      >
        <motion.svg
          viewBox="0 0 300 300"
          className="h-full w-full"
          animate={{ rotate: -360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        >
          <polygon points="150,24 259,87 259,213 150,276 41,213 41,87" fill="none" stroke="#7772FF" strokeWidth="1" strokeDasharray="8 8" />
          <circle cx="150" cy="24" r="4" fill="#FFC400" />
          <circle cx="259" cy="213" r="4" fill="#48D8FF" />
        </motion.svg>
      </div>

      {/* Curved royal-violet / midnight glowing arch honoring original Tillu geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-60%] top-4 bottom-4 bg-[radial-gradient(ellipse_75%_68%_at_50%_50%,rgba(88,28,175,0.34)_0%,rgba(30,27,75,0.38)_52%,transparent_88%)] [clip-path:ellipse(72%_49%_at_50%_50%)] sm:inset-x-[-18%]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 34, -24, 0], y: [0, -20, 22, 0], scale: [1, 1.09, 0.96, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-[#7772FF]/18 blur-[120px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -30, 22, 0], y: [0, 22, -16, 0], scale: [1, 0.95, 1.08, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute right-1/4 bottom-1/4 h-72 w-72 rounded-full bg-[#48D8FF]/14 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="04" label="Industry Solutions" />
          <WordReveal
            as="h2"
            from="top"
            text="Industry-Specific Event Solutions"
            className="mt-6 text-[clamp(2rem,4vw,3.3rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-[#F7FAFF]"
          />
          <Reveal direction="up" delay={0.16}>
            <p className="mt-4 text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
              Tailor your events to meet your organization&rsquo;s objectives.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left vertical category tabs with glowing sliding bar */}
          <Reveal
            direction="left"
            distance={32}
            delay={0.1}
            className="flex flex-col gap-2 lg:col-span-4"
          >
            <div role="tablist" aria-label="Industry categories" className="flex flex-col gap-2">
              {INDUSTRY_CATEGORIES.map((category) => {
                const selected = category.id === activeId;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveId(category.id)}
                    className={cn(
                      "group relative rounded-2xl border py-4 pr-5 pl-6 text-left transition-all duration-300",
                      selected
                        ? "border-[#48D8FF]/40 bg-gradient-to-r from-[#287BFF]/22 via-[#4c1d95]/22 to-transparent shadow-[0_14px_40px_-20px_rgba(72,216,255,0.45)] backdrop-blur-md"
                        : "border-white/8 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="industryActiveBar"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                        className="absolute top-3 bottom-3 left-0 w-[3.5px] rounded-r-full bg-gradient-to-b from-[#48D8FF] via-[#7772FF] to-[#FFC400] shadow-[0_0_16px_rgba(72,216,255,0.85)]"
                      />
                    )}
                    <h3
                      className={cn(
                        "text-base font-semibold transition-all duration-300 sm:text-[17px]",
                        selected
                          ? "translate-x-0.5 text-[#F7FAFF]"
                          : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-white"
                      )}
                    >
                      {category.label}
                    </h3>
                    <p
                      className={cn(
                        "mt-1.5 text-xs leading-relaxed transition-colors duration-300 sm:text-[13px]",
                        selected ? "text-slate-200" : "text-[#A9B8CC]/80"
                      )}
                    >
                      {category.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <Link
                href="/features"
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border border-[#FFC400]/45 bg-[#2A0557] px-7 py-3.5 text-sm font-semibold text-[#FFC400] shadow-[0_14px_34px_-12px_rgba(119,114,255,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FFC400] hover:bg-[#3a0a75] hover:shadow-[0_18px_40px_-10px_rgba(255,196,0,0.45)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <span className="relative z-10">Explore All Solution</span>
                <ChevronRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          {/* Right dark glassmorphic 3×2 card grid with official PNG icons */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {current.solutions.map((item, idx) => (
                  <motion.div
                    key={`${current.id}-${item.title}`}
                    initial={{ opacity: 0, x: idx % 3 === 0 ? -24 : idx % 3 === 2 ? 24 : 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.055,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -6 }}
                    onPointerMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                    }}
                    className="glass-panel glass-panel-hover card-sheen spotlight-surface group relative flex h-full flex-col rounded-2xl border-white/12 p-6"
                  >
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white/95 p-0.5 ring-2 ring-[#48D8FF]/30 shadow-[0_0_24px_-6px_rgba(72,216,255,0.65)] transition-all duration-300 group-hover:scale-110 group-hover:ring-[#48D8FF] group-hover:shadow-[0_0_28px_-4px_rgba(72,216,255,0.9)]">
                      {item.iconImage && (
                        <img
                          src={item.iconImage}
                          alt=""
                          width={48}
                          height={48}
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <h4 className="relative z-10 mt-5 text-[17px] leading-snug font-semibold text-[#F7FAFF] transition-colors duration-300 group-hover:text-[#48D8FF]">
                      {item.title}
                    </h4>
                    <p className="relative z-10 mt-2.5 text-[13px] leading-relaxed text-[#A9B8CC]">
                      {item.description}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
