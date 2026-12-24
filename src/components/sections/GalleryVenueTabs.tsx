"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Building2, LayoutGrid, Presentation, Smartphone, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  {
    id: "lobby",
    label: "Lobby",
    image: "/official/venue-lobby.png",
    alt: "Tillu 3D Virtual Lobby welcome space",
    icon: Building2,
    caption: "Welcome global delegates into a branded architectural 3D lobby.",
  },
  {
    id: "exhibit-hall",
    label: "Exhibit Hall",
    image: "/official/venue-exhibit-hall.png",
    alt: "Tillu Virtual Exhibition Hall with interactive sponsor booths",
    icon: LayoutGrid,
    caption: "Showcase sponsors and exhibitors inside customizable multi-booth halls.",
  },
  {
    id: "auditorium",
    label: "Auditorium",
    image: "/official/venue-auditorium.png",
    alt: "Tillu Virtual Auditorium live keynote stage",
    icon: Presentation,
    caption: "Host keynotes, panels and live webinars with interactive Q&A and polls.",
  },
  {
    id: "mobile-app",
    label: "Mobile App",
    image: "/official/venue-single-stand.png",
    alt: "Tillu interactive single stand and hybrid mobile experience",
    icon: Smartphone,
    caption: "Keep in-person and remote attendees synchronized across devices.",
  },
  {
    id: "networking",
    label: "Networking",
    image: "/official/venue-networking.png",
    alt: "Tillu Virtual Networking Lounge and group chat",
    icon: Users,
    caption: "Foster 1:1 and group conversations inside dedicated networking lounges.",
  },
] as const;

const AUTO_INTERVAL_MS = 4800;

export function GalleryVenueTabs() {
  // Default active tab matches official HTML ("Exhibit Hall")
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>("exhibit-hall");
  const [paused, setPaused] = useState(false);

  const currentIdx = Math.max(0, TABS.findIndex((t) => t.id === activeId));
  const current = TABS[currentIdx] ?? TABS[1];

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setActiveId((prev) => {
        const idx = TABS.findIndex((t) => t.id === prev);
        return TABS[(idx + 1) % TABS.length].id;
      });
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused]);

  const imgFromX = currentIdx % 2 === 0 ? -50 : 50;

  return (
    <div
      className="glass-panel relative overflow-hidden rounded-[2rem] border-[#7772FF]/35 bg-gradient-to-br from-[#0d1840]/88 via-[#191142]/85 to-[#071426]/92 p-5 shadow-[0_32px_90px_-28px_rgba(119,114,255,0.55)] sm:p-8 lg:p-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Top cyan shimmer laser border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-[2px] overflow-hidden"
      >
        <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
      </div>

      {/* Centered 5-Tab Bar matching official Tillu Gallery HTML */}
      <div
        role="tablist"
        aria-label="Elevate audience engagement venue tabs"
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
      >
        {TABS.map((tab) => {
          const active = tab.id === activeId;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-250 sm:px-6 sm:py-3 sm:text-sm",
                active
                  ? "border-[#FFC400]/60 text-[#2A0557]"
                  : "border-white/14 bg-[#0b1533]/75 text-slate-200 hover:border-[#48D8FF]/45 hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId="galleryVenueTabPill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-0 rounded-full bg-gradient-to-r from-[#FFC400] via-[#ffd448] to-[#FFC400] shadow-[0_0_24px_-4px_rgba(255,196,0,0.75)]"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Large Smoothly Animated Venue Showcase Frame */}
      <div className="mx-auto mt-8 max-w-5xl">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-[#48D8FF]/25 bg-[#06122c]/90 p-2 shadow-[0_24px_64px_-22px_rgba(2,6,23,0.85)] sm:rounded-[1.75rem] sm:p-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: imgFromX * 0.6, scale: 0.99 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -imgFromX * 0.4, scale: 0.99 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="group overflow-hidden rounded-[1.1rem] bg-[#04091b] sm:rounded-[1.25rem]"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#04091b]">
                <img
                  src={current.image}
                  alt={current.alt}
                  className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.02] sm:object-cover"
                />
                <div className="pointer-events-none hidden sm:block absolute inset-0 bg-gradient-to-t from-[#04091b]/82 via-transparent to-transparent" />
                <div className="hidden sm:flex absolute right-4 bottom-4 left-4 items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC400]/45 bg-[#071426]/85 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFC400] backdrop-blur-md">
                      {current.label}
                    </span>
                    <span className="text-xs font-medium text-white/90 sm:text-sm">
                      {current.caption}
                    </span>
                  </div>
                  <span className="w-fit rounded-full border border-white/15 bg-[#071426]/80 px-2.5 py-0.5 font-mono text-[11px] text-[#48D8FF] backdrop-blur-md">
                    0{currentIdx + 1} / 0{TABS.length}
                  </span>
                </div>
              </div>

              {/* Mobile-only clean footer strip so image stays 100% unobstructed */}
              <div className="flex flex-col gap-1.5 border-t border-white/10 bg-[#071426]/95 p-3.5 sm:hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FFC400]">
                    {current.label}
                  </span>
                  <span className="font-mono text-[10.5px] text-[#48D8FF]">
                    0{currentIdx + 1} / 0{TABS.length}
                  </span>
                </div>
                <p className="text-xs leading-snug text-white/85">
                  {current.caption}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
