"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Reveal, SectionEyebrow, WordReveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { TESTIMONIALS } from "@/lib/content";
import { cn } from "@/lib/utils";

function initials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TestimonialSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setActiveIdx((curr) => (curr + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () =>
    setActiveIdx((curr) => (curr - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () =>
    setActiveIdx((curr) => (curr + 1) % TESTIMONIALS.length);

  const activeItem = TESTIMONIALS[activeIdx] ?? TESTIMONIALS[0];

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden border-t border-white/8 bg-[#050819] py-20 sm:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatedBackground variant="particles" />

      {/* Top glowing shimmer divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10"
      >
        <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#7772FF] to-transparent" />
      </div>

      {/* Subtle floating geometric ring graphic behind container */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 opacity-18"
      >
        <motion.svg
          viewBox="0 0 400 400"
          className="h-full w-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="200" cy="200" r="180" fill="none" stroke="#48D8FF" strokeWidth="1" strokeDasharray="10 14" />
          <circle cx="200" cy="200" r="130" fill="none" stroke="#7772FF" strokeWidth="1" strokeDasharray="5 10" />
          <circle cx="200" cy="20" r="5" fill="#48D8FF" />
          <circle cx="380" cy="200" r="4" fill="#FFC400" />
        </motion.svg>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-tl-[64px] rounded-tr-3xl rounded-br-3xl rounded-bl-3xl border border-[#7772FF]/28 bg-gradient-to-br from-[#131942]/82 via-[#0b1230]/90 to-[#070b20]/94 px-5 pt-14 pb-12 shadow-[0_30px_90px_-34px_rgba(40,123,255,0.48)] backdrop-blur-xl sm:rounded-tl-[104px] sm:px-10 sm:pt-16 sm:pb-16">
          {/* Animated top-edge beam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px overflow-hidden"
          >
            <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
          </div>

          {/* Drifting royal violet glow orb inside panel */}
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 30, -24, 0], y: [0, -18, 18, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#7772FF]/24 blur-[110px]"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -26, 22, 0], y: [0, 16, -16, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#48D8FF]/16 blur-[110px]"
          />

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <SectionEyebrow index="05" label="Testimonials" />
            <WordReveal
              as="h2"
              from="top"
              text="Testimonial"
              className="mt-5 text-[clamp(2rem,3.8vw,3rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-[#F7FAFF]"
            />
            <Reveal direction="up" delay={0.14}>
              <p className="mt-3 text-sm font-medium text-[#A9B8CC] sm:text-base">
                Where the world comes to us, and the experience knows no bounds!
              </p>
            </Reveal>
          </div>

          {/* Desktop & Tablet equal-height 3-column animated glass bubbles */}
          <div className="relative z-10 mt-14 hidden gap-7 md:grid md:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <Reveal
                  key={item.id}
                  direction={idx === 0 ? "left" : idx === 2 ? "right" : "up"}
                  delay={idx * 0.1}
                  className="flex h-full flex-col items-center"
                >
                  <motion.figure
                    onClick={() => setActiveIdx(idx)}
                    animate={{ y: isActive ? -7 : 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    whileHover={{ y: -9 }}
                    className="group flex h-full w-full cursor-pointer flex-col items-center"
                  >
                    {/* Dark glass quote bubble */}
                    <div
                      className={cn(
                        "relative flex w-full flex-1 flex-col justify-between rounded-2xl rounded-bl-[46px] border px-6 pt-7 pb-14 text-center backdrop-blur-xl transition-[box-shadow,border-color,background-color] duration-300 sm:min-h-[250px] sm:px-7",
                        isActive
                          ? "border-[#48D8FF]/60 bg-[#101c45]/92 shadow-[0_24px_60px_-18px_rgba(72,216,255,0.45)]"
                          : "border-white/12 bg-[#0b1332]/78 shadow-[0_14px_36px_-18px_rgba(2,6,23,0.85)] group-hover:border-[#7772FF]/55 group-hover:bg-[#101b42]/88"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
                          <Quote aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <span className="rounded-full border border-[#48D8FF]/25 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#48D8FF]">
                          {item.context}
                        </span>
                      </div>
                      <blockquote className="mt-5 flex-1 text-[13.5px] leading-[1.72] text-slate-200">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    {/* Avatar placed OUTSIDE the quote bubble so NO stacking context or overflow can ever clip it */}
                    <div className="relative z-20 -mt-11">
                      {item.avatar ? (
                        <img
                          src={item.avatar}
                          alt={item.author}
                          width={88}
                          height={88}
                          className={cn(
                            "h-[88px] w-[88px] rounded-full border-[3px] bg-white object-cover transition-all duration-300 group-hover:scale-108",
                            isActive
                              ? "border-[#48D8FF] shadow-[0_0_28px_-2px_rgba(72,216,255,0.85)]"
                              : "border-[#7772FF]/65 shadow-[0_10px_24px_-6px_rgba(2,6,23,0.9)]"
                          )}
                        />
                      ) : (
                        <div className="flex h-[88px] w-[88px] items-center justify-center rounded-full border-[3px] border-[#48D8FF] bg-[#2A0557] text-lg font-bold text-[#FFC400]">
                          {initials(item.author)}
                        </div>
                      )}
                    </div>

                    <figcaption className="mt-4 text-center">
                      <p className="text-[15px] font-semibold text-[#F7FAFF] transition-colors duration-300 group-hover:text-[#48D8FF]">
                        {item.author}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[#A9B8CC]">
                        {item.role}
                      </p>
                    </figcaption>
                  </motion.figure>
                </Reveal>
              );
            })}
          </div>

          {/* Mobile animated slide carousel */}
          <div className="relative z-10 mt-12 md:hidden">
            <AnimatePresence mode="wait">
              <motion.figure
                key={activeItem.id}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -28 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="flex w-full flex-col items-center"
              >
                <div className="relative flex min-h-[220px] w-full flex-col justify-between rounded-2xl rounded-bl-[46px] border border-[#48D8FF]/50 bg-[#101c45]/92 px-6 pt-7 pb-14 text-center shadow-[0_20px_50px_-18px_rgba(72,216,255,0.4)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
                      <Quote aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <span className="rounded-full border border-[#48D8FF]/25 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#48D8FF]">
                      {activeItem.context}
                    </span>
                  </div>
                  <blockquote className="mt-5 text-[13.5px] leading-[1.7] text-slate-200">
                    &ldquo;{activeItem.quote}&rdquo;
                  </blockquote>
                </div>

                {/* Unclipped overlapping avatar outside bubble */}
                <div className="relative z-20 -mt-11">
                  {activeItem.avatar ? (
                    <img
                      src={activeItem.avatar}
                      alt={activeItem.author}
                      width={88}
                      height={88}
                      className="h-[88px] w-[88px] rounded-full border-[3px] border-[#48D8FF] bg-white object-cover shadow-[0_0_24px_-2px_rgba(72,216,255,0.8)]"
                    />
                  ) : (
                    <div className="flex h-[88px] w-[88px] items-center justify-center rounded-full border-[3px] border-[#48D8FF] bg-[#2A0557] text-lg font-bold text-[#FFC400]">
                      {initials(activeItem.author)}
                    </div>
                  )}
                </div>

                <figcaption className="mt-4 text-center">
                  <p className="text-[15px] font-semibold text-[#F7FAFF]">
                    {activeItem.author}
                  </p>
                  <p className="mt-1 text-[11.5px] leading-snug text-[#A9B8CC]">
                    {activeItem.role}
                  </p>
                </figcaption>
              </motion.figure>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#48D8FF]/35 bg-[#0b1730]/85 text-[#F7FAFF] transition hover:border-[#48D8FF] hover:text-[#48D8FF]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2" role="tablist" aria-label="Testimonials">
                {TESTIMONIALS.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={i === activeIdx}
                    aria-label={`Show testimonial from ${t.author}`}
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      "h-2 rounded-full transition-all duration-300",
                      i === activeIdx
                        ? "w-8 bg-gradient-to-r from-[#287BFF] to-[#48D8FF] shadow-[0_0_12px_rgba(72,216,255,0.8)]"
                        : "w-2 bg-white/25"
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#48D8FF]/35 bg-[#0b1730]/85 text-[#F7FAFF] transition hover:border-[#48D8FF] hover:text-[#48D8FF]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Desktop subtle indicator dots */}
          <div className="relative z-10 mt-10 hidden items-center justify-center gap-2.5 md:flex" role="tablist" aria-label="Highlight testimonial">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={i === activeIdx}
                aria-label={`Highlight testimonial from ${t.author}`}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === activeIdx
                    ? "w-9 bg-gradient-to-r from-[#287BFF] to-[#48D8FF] shadow-[0_0_12px_rgba(72,216,255,0.8)]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
