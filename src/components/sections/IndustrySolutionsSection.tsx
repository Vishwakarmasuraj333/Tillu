"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Car,
  GraduationCap,
  LayoutGrid,
  Presentation,
  Rocket,
  Store,
  Users,
  Utensils,
} from "lucide-react";
import { Reveal, SectionEyebrow } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { INDUSTRY_CATEGORIES } from "@/lib/content";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  Store,
  Presentation,
  LayoutGrid,
  Rocket,
  Utensils,
  Car,
  GraduationCap,
  Building2,
  Briefcase,
  Users,
};

export function IndustrySolutionsSection() {
  const [activeId, setActiveId] = useState(INDUSTRY_CATEGORIES[0].id);
  const current =
    INDUSTRY_CATEGORIES.find((c) => c.id === activeId) ?? INDUSTRY_CATEGORIES[0];

  return (
    <section
      id="industry-solutions"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      <AnimatedBackground variant="aurora" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="05" label="Industry Solutions" />
          <h2 className="mt-6 text-[clamp(2rem,4vw,3.3rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-white">
            Industry-Specific{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-gradient-electric">
              Event Solutions
            </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            Tailor your virtual, hybrid or in-person event experience to meet
            your organization&apos;s exact objectives.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          {/* Left selector column */}
          <div className="flex flex-col gap-3 lg:col-span-4" role="tablist" aria-label="Industry categories">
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
                    "group relative rounded-2xl border p-5 text-left transition-all duration-300",
                    selected
                      ? "border-cyan-400/45 bg-gradient-to-r from-blue-600/24 via-blue-900/25 to-transparent shadow-[0_14px_40px_-20px_rgba(37,99,235,0.65)]"
                      : "border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-4 bottom-4 left-0 w-1 rounded-r-full transition-opacity",
                      selected
                        ? "bg-gradient-to-b from-cyan-300 to-blue-600 opacity-100"
                        : "opacity-0"
                    )}
                  />
                  <h3
                    className={cn(
                      "text-base font-semibold transition-colors sm:text-lg",
                      selected ? "text-white" : "text-slate-300 group-hover:text-white"
                    )}
                  >
                    {category.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {category.summary}
                  </p>
                </button>
              );
            })}

            <Link
              href="/features"
              className="btn-ghost-glass mt-2 inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
            >
              Explore All Solutions
              <ArrowRight className="h-4 w-4 text-cyan-300" />
            </Link>
          </div>

          {/* Right cards grid */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {current.solutions.map((item) => {
                  const Icon = ICON_MAP[item.iconName];
                  return (
                    <div
                      key={item.title}
                      onPointerMove={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                      }}
                      className="glass-panel glass-panel-hover card-sheen spotlight-surface group flex flex-col rounded-2xl p-6"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-blue-600/20 text-cyan-300 transition duration-300 group-hover:scale-110 group-hover:border-cyan-300/60 group-hover:bg-blue-600/35 group-hover:shadow-[0_0_24px_rgba(72,216,255,0.45)]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h4 className="mt-5 text-base font-semibold leading-snug text-white">
                        {item.title}
                      </h4>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
