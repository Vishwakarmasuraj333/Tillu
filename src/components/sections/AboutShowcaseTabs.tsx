"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ABOUT_VISUAL_HIGHLIGHTS } from "@/lib/content";
import { cn } from "@/lib/utils";

export function AboutShowcaseTabs() {
  const [activeId, setActiveId] = useState(ABOUT_VISUAL_HIGHLIGHTS[0].id);
  const current =
    ABOUT_VISUAL_HIGHLIGHTS.find((i) => i.id === activeId) ??
    ABOUT_VISUAL_HIGHLIGHTS[0];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5" role="tablist" aria-label="3D visual showcases">
        {ABOUT_VISUAL_HIGHLIGHTS.map((item) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "w-full rounded-2xl border p-6 text-left transition-all duration-300",
                selected
                  ? "border-[#48D8FF]/50 bg-gradient-to-r from-[#287BFF]/25 to-[#0B1730]/80 shadow-[0_18px_46px_-20px_rgba(40,123,255,0.55)]"
                  : "border-white/10 bg-white/[0.025] hover:border-[#48D8FF]/30 hover:bg-white/[0.04]"
              )}
            >
              <h3
                className={cn(
                  "text-lg font-semibold transition-colors",
                  selected ? "text-[#F7FAFF]" : "text-slate-300"
                )}
              >
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A9B8CC]">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-7">
        <div className="glass-panel overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="group relative aspect-[16/10] overflow-hidden rounded-[1.5rem]"
            >
              <img
                src={current.image}
                alt={current.title}
                className="img-cinematic animate-ken-burns h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#48D8FF]">
                  {current.title}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
