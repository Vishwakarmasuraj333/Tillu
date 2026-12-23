"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Download,
  LayoutDashboard,
  MessageSquare,
  Users,
} from "lucide-react";
import { Reveal, SectionEyebrow } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { VENUE_SPACES } from "@/lib/content";
import { cn } from "@/lib/utils";

type Mode = "venue" | "dashboard";

const DASHBOARD_MODULES = [
  {
    title: "Registration & OTP Access",
    status: "Configured",
    desc: "Custom forms with Email & SMS verification",
    icon: Users,
  },
  {
    title: "Dynamic Agenda & Polls",
    status: "Ready",
    desc: "Multi-track scheduling with real-time audience polling",
    icon: CalendarDays,
  },
  {
    title: "Exhibitor & Booth Console",
    status: "Active",
    desc: "Stall sizing, colors, assets and sales team roles",
    icon: LayoutDashboard,
  },
  {
    title: "Networking & Calendly",
    status: "Integrated",
    desc: "Flyzoo group chat, Zoom links & 1-on-1 scheduling",
    icon: MessageSquare,
  },
];

const SAMPLE_BARS = [42, 68, 54, 86, 74, 92, 64, 78, 88, 60, 82, 95];

export function InteractiveVenueShowcase() {
  const [mode, setMode] = useState<Mode>("venue");
  const [activeVenueId, setActiveVenueId] =
    useState<(typeof VENUE_SPACES)[number]["id"]>("lobby");

  const activeVenue =
    VENUE_SPACES.find((v) => v.id === activeVenueId) ?? VENUE_SPACES[0];

  return (
    <section
      id="platform-showcase"
      className="relative overflow-hidden border-y border-white/8 bg-[#03091a] py-24 sm:py-32"
    >
      {/* Dramatic vertical energy beam directly inspired by video frame 20.5s */}
      <AnimatedBackground variant="beam" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="04" label="Interactive Platform Preview" />
          <h2 className="mt-6 text-[clamp(2rem,4vw,3.35rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-white">
            Elevate Audience{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-gradient-electric">
              Engagement
            </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            Explore Tillu&apos;s interactive virtual environments and preview
            how organizers coordinate venues, exhibitors and event reporting in
            one cohesive console.
          </p>

          {/* Mode Toggle */}
          <div className="mt-8 inline-flex rounded-full border border-cyan-400/20 bg-[#050e24]/80 p-1 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setMode("venue")}
              className={cn(
                "rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition sm:text-sm",
                mode === "venue"
                  ? "bg-blue-600 text-white shadow-[0_0_24px_-4px_rgba(37,99,235,0.8)]"
                  : "text-slate-300 hover:text-white"
              )}
            >
              Virtual Venue Tour
            </button>
            <button
              type="button"
              onClick={() => setMode("dashboard")}
              className={cn(
                "rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition sm:text-sm",
                mode === "dashboard"
                  ? "bg-blue-600 text-white shadow-[0_0_24px_-4px_rgba(37,99,235,0.8)]"
                  : "text-slate-300 hover:text-white"
              )}
            >
              Organizer UI Preview
            </button>
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          {mode === "venue" ? (
            <motion.div
              key="venue-mode"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12"
            >
              {/* Venue Tabs matching Tillu's core 5 spaces */}
              <div
                role="tablist"
                aria-label="Virtual event venues"
                className="mx-auto flex flex-wrap justify-center gap-2 sm:gap-3"
              >
                {VENUE_SPACES.map((space) => {
                  const selected = space.id === activeVenueId;
                  return (
                    <button
                      key={space.id}
                      role="tab"
                      aria-selected={selected}
                      type="button"
                      onClick={() => setActiveVenueId(space.id)}
                      className={cn(
                        "relative rounded-full border px-5 py-2.5 text-sm font-medium transition-all",
                        selected
                          ? "border-cyan-300/60 bg-blue-600/28 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.65)]"
                          : "border-white/12 bg-white/[0.03] text-slate-300 hover:border-cyan-400/35 hover:text-white"
                      )}
                    >
                      {space.label}
                    </button>
                  );
                })}
              </div>

              {/* Showcase Frame */}
              <div className="glass-panel mt-8 overflow-hidden rounded-[2rem] border-cyan-400/22 p-2 sm:p-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeVenue.id}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="grid overflow-hidden rounded-[1.5rem] bg-[#020817] lg:grid-cols-12"
                  >
                    <div className="group relative aspect-[16/10] overflow-hidden lg:col-span-8 lg:aspect-auto lg:min-h-[430px]">
                      <img
                        src={activeVenue.image}
                        alt={activeVenue.title}
                        className="img-cinematic animate-ken-burns h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#020817]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#020817]/65" />
                      <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-[#020617]/75 px-3.5 py-1.5 backdrop-blur-md">
                        <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]" />
                        <span className="font-mono text-[11px] tracking-[0.16em] text-cyan-100 uppercase">
                          {activeVenue.label} View
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center p-7 sm:p-9 lg:col-span-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                        Illustrative Environment
                      </p>
                      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                        {activeVenue.title}
                      </h3>
                      <p className="mt-1.5 font-serif text-lg italic text-cyan-200/90">
                        {activeVenue.subtitle}
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-slate-300">
                        {activeVenue.description}
                      </p>

                      <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                        {activeVenue.capabilities.map((cap) => (
                          <li
                            key={cap}
                            className="flex items-start gap-2.5 text-sm text-slate-200"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard-mode"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12"
            >
              {/* Dark Glassmorphism Organizer Console Mockup — clearly marked illustrative */}
              <div className="glass-panel relative overflow-hidden rounded-[2rem] border-cyan-400/28 p-5 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/30 bg-blue-600/25 text-cyan-300">
                      <BarChart3 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Tillu Organizer Control Console
                      </p>
                      <p className="text-xs text-slate-400">
                        Illustrative UI mockup demonstrating verified reporting &amp; management modules
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-amber-200">
                    Conceptual Preview · Not Live Data
                  </span>
                </div>

                <div className="mt-6 grid gap-5 lg:grid-cols-12">
                  {/* Left: Modules */}
                  <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
                    {DASHBOARD_MODULES.map((mod) => {
                      const Icon = mod.icon;
                      return (
                        <div
                          key={mod.title}
                          className="rounded-2xl border border-white/10 bg-[#050f29]/75 p-5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 text-cyan-300">
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className="rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
                              {mod.status}
                            </span>
                          </div>
                          <h4 className="mt-4 text-sm font-semibold text-white">
                            {mod.title}
                          </h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                            {mod.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right: Engagement curve visual preview */}
                  <div className="flex flex-col justify-between rounded-2xl border border-cyan-400/18 bg-[#040c21]/85 p-5 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-300">
                          <Activity className="h-4 w-4" />
                          Available Reports
                        </span>
                        <Download className="h-4 w-4 text-slate-400" />
                      </div>
                      <p className="mt-2 text-sm text-slate-300">
                        Exportable visitor, polling, feedback, brochure download,
                        booth user and meeting request summaries.
                      </p>
                    </div>

                    <div
                      className="mt-6 flex h-32 items-end gap-2"
                      aria-hidden="true"
                    >
                      {SAMPLE_BARS.map((height, idx) => (
                        <div
                          key={idx}
                          className="flex-1 rounded-t-md bg-gradient-to-t from-blue-700/80 via-blue-500/80 to-cyan-300/90 transition-all duration-500"
                          style={{ height: `${height}%` }}
                        />
                      ))}
                    </div>
                    <p className="mt-3 font-mono text-[10px] text-slate-500">
                      Visual illustration only — actual metrics populate during your live event.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
