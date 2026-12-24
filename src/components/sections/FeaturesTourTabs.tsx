"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

const TABS = [
  {
    id: "3d-environment",
    label: "3D Environment",
    image: "/official/tillu-banner-01.png",
    alt: "3D Environment — find qualified leads and showcase your products virtually",
    backdrop: "from-[#c9ddff] via-[#d9ccff] to-[#c4d8ff]",
    blendMultiply: true,
  },
  {
    id: "chat-poll-qa",
    label: "Chat, Poll and Q&A",
    image: "/official/tillu-banner-02.png",
    alt: "Chat, Poll and Q&A — interactive event conversations, polls and Q&As",
    backdrop: "from-[#d4e2ff] via-[#e0d4ff] to-[#d2e0ff]",
    blendMultiply: false,
  },
  {
    id: "dynamic-agenda",
    label: "Dynamic Agenda",
    image: "/official/tillu-banner-03.png",
    alt: "Dynamic Agenda — publish structured multi-track session schedules",
    backdrop: "from-[#c9dcff] via-[#dad0ff] to-[#ccd8ff]",
    blendMultiply: true,
  },
  {
    id: "networking-zone",
    label: "Networking Zone",
    image: "/official/tillu-banner-04.png",
    alt: "Networking Zone — connect attendees with group chats and lounges",
    backdrop: "from-[#d4e2ff] via-[#e0d4ff] to-[#d2e0ff]",
    blendMultiply: false,
  },
  {
    id: "private-meetings-rooms",
    label: "Private Meetings Rooms",
    image: "/official/tillu-banner-05.png",
    alt: "Private Meetings Rooms — dedicated spaces for 1-on-1 conversations",
    backdrop: "from-[#d2defd] via-[#dfd2ff] to-[#ccd8ff]",
    blendMultiply: false,
  },
  {
    id: "voice-video-call",
    label: "Voice & Video Call",
    image: "/official/tillu-banner-06.png",
    alt: "Voice & Video Call — built-in audio and video calls across booths",
    backdrop: "from-[#d4e2ff] via-[#e0d4ff] to-[#d2e0ff]",
    blendMultiply: false,
  },
  {
    id: "easy-navigation",
    label: "Easy Navigation",
    image: "/official/tillu-banner-07.png",
    alt: "Easy Navigation — intuitive venue navigation for every delegate",
    backdrop: "from-[#c9dcff] via-[#dad0ff] to-[#ccd8ff]",
    blendMultiply: true,
  },
] as const;

export function FeaturesTourTabs() {
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>(TABS[0].id);
  const currentIdx = Math.max(0, TABS.findIndex((t) => t.id === activeId));
  const current = TABS[currentIdx] ?? TABS[0];

  // Alternate left/right slide direction on each tab
  const imgFromX = currentIdx % 2 === 0 ? -70 : 70;

  return (
    <div id="feature-tour" className="scroll-mt-28">
      {/* Deep royal purple 7-tab strip with alternating left/right staggered buttons */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          role="tablist"
          aria-label="Tillu platform feature tour"
          className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-[#48D8FF]/28 bg-[#120b38]/90 px-2 py-1.5 shadow-[0_18px_46px_-18px_rgba(40,123,255,0.55)] backdrop-blur-xl [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {TABS.map((tab, idx) => {
            const selected = tab.id === activeId;
            return (
              <motion.button
                key={tab.id}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => setActiveId(tab.id)}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -18 : 18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.4, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -1 }}
                className={cn(
                  "relative shrink-0 px-3.5 py-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors duration-250 sm:px-4 sm:text-[13px]",
                  selected
                    ? "text-[#FFC400]"
                    : "text-white hover:text-[#FFC400]/85"
                )}
              >
                <span>{tab.label}</span>
                {selected && (
                  <motion.span
                    layoutId="featuresTabUnderline"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute right-3 bottom-1 left-3 h-[2.5px] rounded-full bg-[#FFC400] shadow-[0_0_10px_rgba(255,196,0,0.65)]"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Full-width official Tillu banner graphic framed in dark glass card with soft blue-purple tint */}
      <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
        <div className="glass-panel relative overflow-hidden rounded-[1.75rem] border-[#7772FF]/40 bg-gradient-to-br from-[#0f1c45]/90 via-[#1b1448]/85 to-[#0b1730]/95 p-2 shadow-[0_28px_80px_-24px_rgba(119,114,255,0.52)] sm:rounded-[2rem] sm:p-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 z-10 h-px overflow-hidden"
          >
            <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: imgFromX, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -imgFromX * 0.7, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "relative overflow-hidden rounded-[1.25rem] bg-gradient-to-br sm:rounded-[1.5rem]",
                current.backdrop
              )}
            >
              {/* Soft inner blue-violet ambient sheen so no stark white blocks appear */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_30%,rgba(119,114,255,0.22),transparent_62%),radial-gradient(ellipse_at_15%_80%,rgba(72,216,255,0.22),transparent_58%)]"
              />
              <img
                src={current.image}
                alt={current.alt}
                className={cn(
                  "relative z-10 block h-auto w-full object-contain transition-transform duration-700 hover:scale-[1.015]",
                  current.blendMultiply && "contrast-[1.04] mix-blend-multiply"
                )}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
