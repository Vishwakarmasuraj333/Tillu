"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { ImageReveal, Reveal, SectionEyebrow } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { EVENT_SOLUTIONS } from "@/lib/content";
import { cn } from "@/lib/utils";

const IMG_DIRECTIONS = [
  "left-to-right",
  "bottom-to-top",
  "right-to-left",
  "top-to-bottom",
  "left-to-right",
  "right-to-left",
] as const;

export function EventSolutionsSection() {
  const [index, setIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 768) setVisibleCount(1);
      else if (window.innerWidth < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const maxIndex = Math.max(0, EVENT_SOLUTIONS.length - visibleCount);
  const safeIndex = Math.min(index, maxIndex);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setIndex((curr) => (curr >= maxIndex ? 0 : curr + 1));
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, maxIndex]);

  const prev = () => setIndex((curr) => (curr <= 0 ? maxIndex : curr - 1));
  const next = () => setIndex((curr) => (curr >= maxIndex ? 0 : curr + 1));

  return (
    <section
      id="event-solutions"
      className="relative overflow-hidden py-24 sm:py-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatedBackground variant="aurora" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal direction="left" className="max-w-2xl">
            <SectionEyebrow index="03" label="Solutions Suite" />
            <h2 className="mt-6 text-[clamp(2rem,4vw,3.3rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-[#F7FAFF]">
              Deliver the Best Hybrid, In-Person &amp; Virtual{" "}
              <span className="font-serif text-[1.1em] font-normal italic text-gradient-electric">
                Event Experiences
              </span>
            </h2>
          </Reveal>

          <Reveal direction="right" delay={0.1} className="flex flex-col items-start gap-4 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#A9B8CC] sm:text-base lg:text-right">
              Build the event you want with our comprehensive range of features
              spanning virtual venues, webinars, matchmaking and sponsorships.
            </p>
            {/* Slider Navigation Arrows */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous solution slide"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#0B1730]/80 text-[#F7FAFF] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#48D8FF] hover:bg-[#287BFF]/30 hover:text-[#48D8FF] hover:shadow-[0_0_22px_-6px_rgba(72,216,255,0.7)]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next solution slide"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#48D8FF]/30 bg-[#0B1730]/80 text-[#F7FAFF] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#48D8FF] hover:bg-[#287BFF]/30 hover:text-[#48D8FF] hover:shadow-[0_0_22px_-6px_rgba(72,216,255,0.7)]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* Horizontal Carousel Viewport */}
        <div className="mt-14 overflow-hidden" role="region" aria-roledescription="carousel" aria-label="Event solutions slider">
          <motion.div
            animate={{ x: `-${(safeIndex * 100) / visibleCount}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className="flex -mx-3"
          >
            {EVENT_SOLUTIONS.map((solution, idx) => (
              <div
                key={solution.slug}
                style={{ flex: `0 0 ${100 / visibleCount}%` }}
                className="px-3 flex"
              >
                <article
                  className="glass-panel glass-panel-hover card-sheen spotlight-surface group flex w-full flex-col overflow-hidden rounded-3xl"
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                  }}
                >
                  <ImageReveal
                    direction={IMG_DIRECTIONS[idx % IMG_DIRECTIONS.length]}
                    delay={Math.min(idx * 0.05, 0.2)}
                    className="relative aspect-[16/9] w-full"
                  >
                    <img
                      src={solution.image}
                      alt={solution.title}
                      className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/22 to-transparent transition-opacity duration-500 group-hover:opacity-80" />
                    <div className="absolute top-4 right-4 rounded-full border border-[#48D8FF]/30 bg-[#071426]/80 px-3 py-1 backdrop-blur-md transition duration-300 group-hover:border-[#48D8FF] group-hover:shadow-[0_0_16px_rgba(72,216,255,0.45)]">
                      <span className="font-mono text-[11px] font-medium text-[#48D8FF]">
                        {solution.metricValue}
                      </span>
                    </div>
                  </ImageReveal>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#48D8FF]/85">
                      {solution.metricLabel}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#F7FAFF]">
                      {solution.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A9B8CC]">
                      {solution.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-white/8 pt-4">
                      {solution.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-xs text-slate-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#48D8FF]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-6">
                      <Link
                        href={`/features#${solution.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F7FAFF] transition hover:text-[#48D8FF]"
                      >
                        Learn more
                        <ArrowUpRight className="h-4 w-4 text-[#48D8FF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Pagination Dots */}
        <div className="mt-8 flex items-center justify-center gap-2" role="tablist" aria-label="Solution slides">
          {Array.from({ length: maxIndex + 1 }, (_, i) => {
            const active = i === safeIndex;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  active
                    ? "w-8 bg-gradient-to-r from-[#287BFF] to-[#48D8FF] shadow-[0_0_14px_rgba(72,216,255,0.8)]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                )}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
