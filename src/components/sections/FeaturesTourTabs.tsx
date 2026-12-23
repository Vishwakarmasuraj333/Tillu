"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { FEATURE_TOUR_TABS } from "@/lib/content";
import { cn } from "@/lib/utils";

const SIDEBAR_ITEMS = [
  "Event Summary",
  "Configure Lobby",
  "Configure Child",
  "Configure Spots",
  "Configure Assets",
  "Configure Agenda",
  "Enter Show",
];

export function FeaturesTourTabs() {
  const [activeId, setActiveId] = useState(FEATURE_TOUR_TABS[0].id);
  const current =
    FEATURE_TOUR_TABS.find((t) => t.id === activeId) ?? FEATURE_TOUR_TABS[0];

  const activeIdx = FEATURE_TOUR_TABS.findIndex((t) => t.id === activeId);
  const goNext = () => {
    const next = FEATURE_TOUR_TABS[(activeIdx + 1) % FEATURE_TOUR_TABS.length];
    setActiveId(next.id);
  };

  return (
    <div id="feature-tour" className="scroll-mt-28">
      {/* 7-Tab Bar matching verified Tillu Features page */}
      <div
        role="tablist"
        aria-label="Tillu platform feature tour"
        className="glass-panel flex flex-wrap justify-center gap-1.5 rounded-2xl p-2"
      >
        {FEATURE_TOUR_TABS.map((tab) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={selected}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-[13px]",
                selected
                  ? "bg-gradient-to-r from-[#287BFF] to-[#3456D1] text-white shadow-[0_0_22px_-6px_rgba(72,216,255,0.65)]"
                  : "text-[#A9B8CC] hover:bg-white/[0.04] hover:text-white"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tour Card with verified Tillu Setup Sidebar Mockup */}
      <div className="glass-panel mt-8 overflow-hidden rounded-[2rem] border-[#48D8FF]/24 p-5 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid items-center gap-8 lg:grid-cols-12"
          >
            {/* Left: Sidebar + Visual Frame */}
            <div className="grid gap-4 sm:grid-cols-12 lg:col-span-7">
              <div
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                }}
                className="spotlight-surface hidden flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#071426]/85 p-3 sm:col-span-4 sm:flex"
              >
                <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#48D8FF]">
                  Event Builder
                </p>
                {SIDEBAR_ITEMS.map((step) => {
                  const active = step === current.sidebarStep;
                  return (
                    <div
                      key={step}
                      className={cn(
                        "rounded-lg px-2.5 py-2 text-xs transition",
                        active
                          ? "border border-[#48D8FF]/40 bg-[#287BFF]/25 font-semibold text-white"
                          : "text-[#A9B8CC]"
                      )}
                    >
                      {step}
                    </div>
                  );
                })}
              </div>

              <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#48D8FF]/25 sm:col-span-8">
                <img
                  src={current.image}
                  alt={current.title}
                  className="img-cinematic h-full w-full object-cover group-hover:scale-106"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/75 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next feature tour step"
                  className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#48D8FF]/50 bg-[#071426]/80 text-[#48D8FF] backdrop-blur-md transition hover:bg-[#287BFF] hover:text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Right: Copy */}
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#48D8FF]">
                Step 0{activeIdx + 1} / 0{FEATURE_TOUR_TABS.length}
              </p>
              <h3 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF]">
                {current.title}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-[#A9B8CC]">
                {current.description}
              </p>
              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                {current.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2.5 text-sm text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#48D8FF]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
