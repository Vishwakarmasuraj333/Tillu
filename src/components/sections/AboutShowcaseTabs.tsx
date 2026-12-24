"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LayoutDashboard, MonitorPlay, Store } from "lucide-react";
import { ABOUT_VISUAL_HIGHLIGHTS } from "@/lib/content";
import { cn } from "@/lib/utils";

const TAB_ICONS = {
  lobbies: LayoutDashboard,
  auditoriums: MonitorPlay,
  booths: Store,
} as const;

const AUTO_INTERVAL_MS = 4500;

export function AboutShowcaseTabs() {
  const [activeId, setActiveId] = useState(ABOUT_VISUAL_HIGHLIGHTS[0].id);
  const [paused, setPaused] = useState(false);

  const currentIdx = Math.max(
    0,
    ABOUT_VISUAL_HIGHLIGHTS.findIndex((i) => i.id === activeId)
  );
  const current = ABOUT_VISUAL_HIGHLIGHTS[currentIdx] ?? ABOUT_VISUAL_HIGHLIGHTS[0];

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setActiveId((prev) => {
        const idx = ABOUT_VISUAL_HIGHLIGHTS.findIndex((i) => i.id === prev);
        return ABOUT_VISUAL_HIGHLIGHTS[(idx + 1) % ABOUT_VISUAL_HIGHLIGHTS.length].id;
      });
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused]);

  const imgFromX = currentIdx % 2 === 0 ? 50 : -50;

  return (
    <div
      className="grid items-center gap-10 lg:grid-cols-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Left vertical 3-tab showcase list matching official Tillu layout */}
      <div
        className="space-y-4 lg:col-span-5"
        role="tablist"
        aria-label="3D visual showcases"
      >
        {ABOUT_VISUAL_HIGHLIGHTS.map((item, idx) => {
          const selected = item.id === activeId;
          const Icon = TAB_ICONS[item.id as keyof typeof TAB_ICONS] ?? LayoutDashboard;
          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(item.id)}
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ x: 4 }}
              className={cn(
                "relative w-full overflow-hidden rounded-2xl border p-6 text-left transition-colors duration-300",
                selected
                  ? "border-[#FFC400]/50 shadow-[0_20px_50px_-20px_rgba(119,114,255,0.6)]"
                  : "border-white/10 bg-[#0b1533]/60 hover:border-[#48D8FF]/35 hover:bg-[#101e47]/70"
              )}
            >
              {selected && (
                <>
                  <motion.span
                    layoutId="aboutShowcaseActiveBg"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-0 bg-gradient-to-r from-[#2A0557] via-[#2b1068] to-[#112554]"
                  />
                  <motion.span
                    layoutId="aboutShowcaseActiveBar"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 bottom-4 left-0 z-10 w-1 rounded-r-full bg-gradient-to-b from-[#FFC400] via-[#48D8FF] to-[#7772FF] shadow-[0_0_12px_#FFC400]"
                  />
                </>
              )}

              <div className="relative z-10 flex items-start gap-4">
                <span
                  className={cn(
                    "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-300",
                    selected
                      ? "border-[#FFC400]/60 bg-[#FFC400]/15 text-[#FFC400] shadow-[0_0_18px_-4px_rgba(255,196,0,0.55)]"
                      : "border-white/15 bg-white/[0.05] text-[#48D8FF]"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    className={cn(
                      "text-lg font-semibold tracking-[-0.015em] transition-colors",
                      selected ? "text-white" : "text-slate-200"
                    )}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-1.5 text-sm leading-relaxed transition-colors",
                      selected ? "text-white/85" : "text-[#A9B8CC]"
                    )}
                  >
                    {item.description}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Right large glowing dark-glass preview card with smooth sliding image */}
      <div className="lg:col-span-7">
        <div className="glass-panel relative overflow-hidden rounded-[2rem] border-[#7772FF]/35 bg-gradient-to-br from-[#0d1840]/90 via-[#1b1246]/85 to-[#071426]/95 p-2.5 shadow-[0_30px_84px_-26px_rgba(119,114,255,0.55)] sm:p-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 z-10 h-[2px] overflow-hidden"
          >
            <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: imgFromX, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -imgFromX * 0.65, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="group relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-[#06122c]"
            >
              <img
                src={current.image}
                alt={current.title}
                className="h-full w-full object-contain p-1 transition-transform duration-700 group-hover:scale-[1.03] sm:object-cover sm:p-0"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071426]/75 via-transparent to-transparent" />
              <div className="absolute right-5 bottom-4 left-5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#48D8FF]/35 bg-[#071426]/80 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#48D8FF] backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFC400]" />
                  {current.title}
                </span>
                <span className="font-mono text-[11px] text-white/70">
                  0{currentIdx + 1} / 0{ABOUT_VISUAL_HIGHLIGHTS.length}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
