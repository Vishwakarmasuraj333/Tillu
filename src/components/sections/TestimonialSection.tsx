"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Reveal, SectionEyebrow } from "@/components/animations/Reveal";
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

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden py-24 sm:py-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatedBackground variant="aurora" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="07" label="Testimonial" />
          <h2 className="mt-6 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.14] font-semibold tracking-[-0.03em] text-[#F7FAFF]">
            Where the world comes to us, and the experience{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-gradient-electric">
              knows no bounds!
            </span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {TESTIMONIALS.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <Reveal
                key={item.id}
                direction={idx === 0 ? "left" : idx === 2 ? "right" : "up"}
                delay={idx * 0.08}
                className={cn(
                  "flex",
                  // On mobile show active slide cleanly; on desktop show all 3 with active spotlight
                  !isActive && "hidden lg:flex"
                )}
              >
                <figure
                  onClick={() => setActiveIdx(idx)}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                  }}
                  className={cn(
                    "glass-panel glass-panel-hover card-sheen spotlight-surface group flex w-full cursor-pointer flex-col rounded-[2rem] p-7 sm:p-8 transition-all duration-500",
                    isActive
                      ? "border-[#48D8FF]/55 shadow-[0_26px_70px_-24px_rgba(40,123,255,0.55)] lg:-translate-y-2"
                      : "border-[#48D8FF]/18 opacity-85 hover:opacity-100"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF] transition duration-300 group-hover:scale-110">
                      <Quote className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-[#48D8FF]/25 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#48D8FF]">
                      {item.context}
                    </span>
                  </div>

                  <blockquote className="mt-6 flex-1 text-sm leading-[1.75] text-slate-200 sm:text-[15px]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <figcaption className="mt-7 flex items-center gap-3.5 border-t border-white/10 pt-5">
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#48D8FF]/50 bg-gradient-to-br from-[#287BFF] to-[#48D8FF] text-xs font-bold text-[#071426] transition",
                        isActive && "shadow-[0_0_24px_-4px_rgba(72,216,255,0.85)]"
                      )}
                    >
                      {initials(item.author)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#F7FAFF]">
                        {item.author}
                      </p>
                      <p className="text-xs leading-snug text-[#A9B8CC]">
                        {item.role}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>

        {/* Interactive Slider Controls */}
        <div className="mt-9 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#0B1730]/80 text-[#F7FAFF] transition hover:border-[#48D8FF] hover:text-[#48D8FF]"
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
                    : "w-2 bg-white/25 hover:bg-white/50"
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next testimonial"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#0B1730]/80 text-[#F7FAFF] transition hover:border-[#48D8FF] hover:text-[#48D8FF]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
