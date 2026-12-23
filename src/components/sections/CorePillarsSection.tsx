"use client";

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { ImageReveal, Reveal, SectionEyebrow } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { CORE_PILLARS } from "@/lib/content";
import { cn } from "@/lib/utils";

export function CorePillarsSection() {
  return (
    <section
      id="solutions-overview"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      <AnimatedBackground variant="grid" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="01" label="Core Event Formats" />
          <h2 className="mt-6 text-[clamp(2rem,4vw,3.35rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-white">
            The Only Event Management Solution You Need for{" "}
            <span className="font-serif text-[1.1em] font-normal italic text-gradient-electric">
              All Your Events
            </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
            Reach your audience wherever they choose to participate on a
            customizable platform built across hybrid, in-person and virtual
            formats.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-7 lg:grid-cols-3 lg:items-stretch">
          {CORE_PILLARS.map((pillar, index) => {
            const isMiddle = index === 1;
            const revealDir =
              index === 0
                ? "left"
                : index === 2
                  ? "right"
                  : "up";
            const imgDir =
              index === 0
                ? "left-to-right"
                : index === 2
                  ? "right-to-left"
                  : "bottom-to-top";
            return (
              <Reveal
                key={pillar.slug}
                direction={revealDir}
                delay={index * 0.1}
                className="flex"
              >
                  <article
                    className={cn(
                      "glass-panel glass-panel-hover card-sheen spotlight-surface group relative flex w-full flex-col overflow-hidden rounded-3xl",
                      isMiddle &&
                        "border-[#48D8FF]/35 shadow-[0_30px_90px_-30px_rgba(40,123,255,0.5)] lg:-translate-y-4"
                    )}
                    onPointerMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                      e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                    }}
                  >
                  {/* Directional clip-path image reveal */}
                  <ImageReveal
                    direction={imgDir}
                    delay={index * 0.12}
                    className="relative aspect-[16/10] w-full"
                  >
                    <img
                      src={pillar.image}
                      alt={`${pillar.title} showcase`}
                      className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071426] via-[#071426]/22 to-transparent transition-opacity duration-500 group-hover:opacity-80" />
                    <span className="absolute top-4 left-4 rounded-full border border-[#48D8FF]/35 bg-[#071426]/80 px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-[#48D8FF] backdrop-blur-md transition duration-300 group-hover:border-[#48D8FF] group-hover:shadow-[0_0_16px_rgba(72,216,255,0.45)]">
                      0{index + 1}
                    </span>
                  </ImageReveal>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-7">
                    <h3 className="text-2xl font-semibold tracking-[-0.02em] text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {pillar.description}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                      {pillar.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm text-slate-300"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-7">
                      <Link
                        href={`/features#${pillar.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 transition hover:text-white"
                      >
                        Explore {pillar.title}
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
