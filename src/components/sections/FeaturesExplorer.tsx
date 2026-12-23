"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  Award,
  BarChart3,
  Box,
  CalendarClock,
  Check,
  Handshake,
  MessageSquare,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { PLATFORM_FEATURES } from "@/lib/content";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  Box,
  Sparkles,
  MessageSquare,
  Users,
  Handshake,
  Sliders,
  Award,
  BarChart3,
  Smartphone,
  Video,
  ShieldCheck,
  CalendarClock,
};

const CATEGORIES = [
  "All",
  "Venues",
  "Engagement",
  "Networking",
  "Management",
  "Monetization",
  "Reporting",
] as const;

export function FeaturesExplorer() {
  const [selected, setSelected] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered =
    selected === "All"
      ? PLATFORM_FEATURES
      : PLATFORM_FEATURES.filter((f) => f.category === selected);

  return (
    <div>
      {/* Filter tabs */}
      <div
        role="tablist"
        aria-label="Filter platform features"
        className="flex flex-wrap justify-center gap-2.5"
      >
        {CATEGORIES.map((category) => {
          const isActive = category === selected;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelected(category)}
              className={cn(
                "rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition sm:text-[13px]",
                isActive
                  ? "border-cyan-300/60 bg-blue-600/30 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.6)]"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-400/30 hover:text-white"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Cards grid */}
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((feature) => {
          const Icon = ICON_MAP[feature.iconName];
          return (
            <motion.article
              layout
              key={feature.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
              }}
              className="glass-panel glass-panel-hover card-sheen spotlight-surface group flex flex-col rounded-3xl p-7"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/25 bg-blue-600/20 text-cyan-300 transition duration-300 group-hover:scale-110 group-hover:border-cyan-300/60 group-hover:shadow-[0_0_24px_rgba(72,216,255,0.45)]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-200/85">
                  {feature.category}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-white">
                {feature.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {feature.description}
              </p>

              <ul className="mt-5 space-y-2 border-t border-white/8 pt-4">
                {feature.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-xs text-slate-300"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
