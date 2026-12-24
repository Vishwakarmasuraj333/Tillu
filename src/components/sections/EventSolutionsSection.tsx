"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, useAnimationFrame, useMotionValue } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal, SectionEyebrow, WordReveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { HOME_SLIDER_SOLUTIONS } from "@/lib/content";
import { cn } from "@/lib/utils";

const SPEED_DESKTOP_PX_PER_SEC = 58;
const SPEED_MOBILE_PX_PER_SEC = 44;

function normalizeOffset(value: number, setWidth: number) {
  if (setWidth <= 0) return 0;
  let next = value % setWidth;
  if (next > 0) next -= setWidth;
  return next;
}

export function EventSolutionsSection() {
  const count = HOME_SLIDER_SOLUTIONS.length;
  // Triple list guarantees seamless infinite marquee wrapping at any viewport width
  const slides = [
    ...HOME_SLIDER_SOLUTIONS,
    ...HOME_SLIDER_SOLUTIONS,
    ...HOME_SLIDER_SOLUTIONS,
  ];

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setWidthRef = useRef(0);
  const cardWidthRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const isNudgingRef = useRef(false);
  const hoveredCardRef = useRef(false);

  const x = useMotionValue(0);

  const [visibleCount, setVisibleCount] = useState(3);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onMq);

    const measure = () => {
      const vw = window.innerWidth;
      const nextVisible = vw < 768 ? 1 : vw < 1024 ? 2 : 3;
      setVisibleCount(nextVisible);

      const vpWidth = viewportRef.current?.clientWidth ?? 0;
      if (vpWidth > 0) {
        const cardW = vpWidth / nextVisible;
        cardWidthRef.current = cardW;
        setWidthRef.current = cardW * count;
      } else if (trackRef.current) {
        const total = trackRef.current.scrollWidth;
        setWidthRef.current = total / 3;
        cardWidthRef.current = total / (count * 3);
      }

      x.set(normalizeOffset(x.get(), setWidthRef.current));
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener("resize", measure);

    return () => {
      mq.removeEventListener("change", onMq);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [count, x]);

  // Continuous, buttery-smooth 60fps infinite horizontal auto-scroll
  useAnimationFrame((_, delta) => {
    if (reducedMotionRef.current || isNudgingRef.current) return;
    const setW = setWidthRef.current;
    if (setW <= 0) return;

    const dt = Math.min(delta, 50) / 1000;
    const baseSpeed =
      cardWidthRef.current > 0 && visibleCount === 1
        ? SPEED_MOBILE_PX_PER_SEC
        : SPEED_DESKTOP_PX_PER_SEC;
    // Gently slow down (never freeze) when hovering a card so clicks feel effortless
    const speed = hoveredCardRef.current ? baseSpeed * 0.25 : baseSpeed;

    const nextX = normalizeOffset(x.get() - speed * dt, setW);
    x.set(nextX);

    if (cardWidthRef.current > 0) {
      const idx = Math.floor(Math.abs(nextX) / cardWidthRef.current) % count;
      if (idx !== activeIndex) setActiveIndex(idx);
    }
  });

  const nudgeTo = (targetX: number, targetIdx: number) => {
    const setW = setWidthRef.current;
    if (setW <= 0) return;
    isNudgingRef.current = true;
    setActiveIndex(((targetIdx % count) + count) % count);
    animate(x, targetX, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        x.set(normalizeOffset(x.get(), setW));
        isNudgingRef.current = false;
      },
    });
  };

  const prev = () => {
    const cardW = cardWidthRef.current;
    const setW = setWidthRef.current;
    if (cardW <= 0 || setW <= 0) return;
    const nextIdx = (activeIndex - 1 + count) % count;
    const desired = x.get() + cardW;
    if (desired > 0) {
      x.set(x.get() - setW);
    }
    nudgeTo(x.get() + cardW, nextIdx);
  };

  const next = () => {
    const cardW = cardWidthRef.current;
    const setW = setWidthRef.current;
    if (cardW <= 0 || setW <= 0) return;
    const nextIdx = (activeIndex + 1) % count;
    const desired = x.get() - cardW;
    if (desired <= -setW * 2) {
      x.set(x.get() + setW);
    }
    nudgeTo(x.get() - cardW, nextIdx);
  };

  const goTo = (idx: number) => {
    const cardW = cardWidthRef.current;
    if (cardW <= 0) return;
    nudgeTo(-(idx * cardW), idx);
  };

  return (
    <section
      id="event-solutions"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      <AnimatedBackground variant="aurora" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal direction="left" className="max-w-2xl">
            <SectionEyebrow index="02" label="Solutions Suite" />
            <WordReveal
              as="h2"
              from="top"
              text="Deliver the Best Hybrid, In-Person & Virtual Event Experiences"
              className="mt-6 text-[clamp(2rem,4vw,3.3rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-[#F7FAFF]"
            />
          </Reveal>

          <Reveal
            direction="right"
            delay={0.1}
            className="flex flex-col items-start gap-4 lg:items-end"
          >
            <p className="max-w-md text-sm leading-relaxed text-[#A9B8CC] sm:text-base lg:text-right">
              Build the event you want with our comprehensive range of features.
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

        {/* Continuous Auto-Scrolling Infinite Marquee Viewport */}
        <div
          ref={viewportRef}
          className="mt-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_2.5%,black_97.5%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
          role="region"
          aria-roledescription="carousel"
          aria-label="Event solutions auto-scrolling showcase"
        >
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex will-change-transform"
          >
            {slides.map((solution, idx) => (
              <div
                key={`${solution.slug}-${idx}`}
                style={{ flex: `0 0 ${100 / visibleCount}%` }}
                className="flex px-3"
                onMouseEnter={() => {
                  hoveredCardRef.current = true;
                }}
                onMouseLeave={() => {
                  hoveredCardRef.current = false;
                }}
              >
                <article
                  className="glass-panel glass-panel-hover card-sheen spotlight-surface group flex w-full flex-col overflow-hidden rounded-3xl"
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                  }}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06122c]">
                    <img
                      src={solution.image}
                      alt={solution.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/85 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-75" />
                    <div className="absolute top-4 right-4 rounded-full border border-[#48D8FF]/30 bg-[#071426]/80 px-3 py-1 backdrop-blur-md transition duration-300 group-hover:border-[#48D8FF] group-hover:shadow-[0_0_16px_rgba(72,216,255,0.45)]">
                      <span className="font-mono text-[11px] font-medium text-[#48D8FF]">
                        {solution.metricValue}
                      </span>
                    </div>
                  </div>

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

                    <div className="mt-auto pt-6">
                      <Link
                        href={solution.href}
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

        {/* Live Position Dots */}
        <div
          className="mt-8 flex items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Solution slides"
        >
          {HOME_SLIDER_SOLUTIONS.map((s, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={s.slug}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to ${s.title} slide`}
                onClick={() => goTo(i)}
                className={cn(
                  "relative h-2 overflow-hidden rounded-full transition-all duration-300",
                  active
                    ? "w-10 bg-gradient-to-r from-[#287BFF] to-[#48D8FF] shadow-[0_0_14px_rgba(72,216,255,0.6)]"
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
