"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { HeroWordDrop } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";

const InteractiveScene = dynamic(
  () =>
    import("@/components/three/InteractiveScene").then(
      (mod) => mod.InteractiveScene
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(37,99,235,0.28),transparent_60%)]"
        aria-hidden="true"
      />
    ),
  }
);

const HERO_BULLETS = [
  "Immersive and life-like virtual venues",
  "Webinars, matchmaking and chat tools",
  "Powerful mobile event app",
  "Top-rated customer support",
];

const BADGE_WORDS = ["Hybrid,", "In-Person", "&", "Virtual", "Events"];

const HERO_PARTICLES = [
  { left: "8%", top: "78%", size: 4, delay: 0, duration: 7.5, color: "#48D8FF" },
  { left: "16%", top: "62%", size: 3, delay: 1.2, duration: 9, color: "#7772FF" },
  { left: "26%", top: "86%", size: 5, delay: 0.5, duration: 8, color: "#48D8FF" },
  { left: "41%", top: "72%", size: 3, delay: 2.1, duration: 10, color: "#FFC400" },
  { left: "54%", top: "84%", size: 4, delay: 1.6, duration: 8.5, color: "#287BFF" },
  { left: "66%", top: "68%", size: 3.5, delay: 0.8, duration: 7.8, color: "#48D8FF" },
  { left: "78%", top: "88%", size: 4.5, delay: 2.4, duration: 9.2, color: "#7772FF" },
  { left: "88%", top: "74%", size: 3, delay: 1.0, duration: 8.2, color: "#48D8FF" },
  { left: "93%", top: "60%", size: 4, delay: 0.3, duration: 9.5, color: "#FFC400" },
  { left: "33%", top: "30%", size: 2.5, delay: 1.8, duration: 7.2, color: "#48D8FF" },
  { left: "72%", top: "24%", size: 3, delay: 0.6, duration: 8.8, color: "#7772FF" },
  { left: "12%", top: "26%", size: 3, delay: 2.6, duration: 9.4, color: "#287BFF" },
];

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section
      aria-label="Hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#020617] pt-32 pb-16 sm:pt-36 lg:pt-32 lg:pb-20"
    >
      {/* Subtle cinematic energy ribbon texture drifting softly */}
      <motion.img
        src="/images/energy-ribbon-bg.jpg"
        alt=""
        aria-hidden="true"
        animate={{ scale: [1.02, 1.1, 1.02], x: [-12, 12, -12], y: [-6, 6, -6] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-24 mix-blend-screen"
      />

      {/* Multi-layer animated aurora & glowing energy orbs */}
      <AnimatedBackground variant="aurora" />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 52, -30, 0], y: [0, -34, 24, 0], scale: [1, 1.14, 0.94, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-36 -left-24 h-[520px] w-[620px] rounded-full bg-[#287BFF]/26 blur-[140px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -48, 30, 0], y: [0, 26, -24, 0], scale: [1, 0.92, 1.12, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute right-0 -bottom-28 h-[460px] w-[580px] rounded-full bg-[#7772FF]/26 blur-[140px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [-30, 30, -30], opacity: [0.16, 0.34, 0.16] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-1/3 left-1/2 h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-[#48D8FF]/20 blur-[130px]"
      />

      {/* Slowly drifting futuristic blueprint grid */}
      <div
        className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_at_center,black_24%,transparent_78%)]"
        aria-hidden="true"
      />

      {/* Designer diagonal volumetric light beams */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [-80, 120, -80], opacity: [0.12, 0.28, 0.12] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-40 left-1/4 h-[140%] w-40 rotate-[24deg] bg-gradient-to-b from-transparent via-[#48D8FF]/22 to-transparent blur-2xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [80, -100, 80], opacity: [0.08, 0.22, 0.08] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-40 right-1/5 h-[140%] w-32 rotate-[-22deg] bg-gradient-to-b from-transparent via-[#7772FF]/24 to-transparent blur-2xl"
      />

      {/* Designer geometric SVG orbital constellation behind hero video */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[-6%] hidden h-[680px] w-[680px] -translate-y-1/2 opacity-50 lg:block"
      >
        <motion.svg
          viewBox="0 0 400 400"
          className="h-full w-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="200" cy="200" r="185" fill="none" stroke="#48D8FF" strokeWidth="1" strokeDasharray="8 12" />
          <circle cx="200" cy="200" r="142" fill="none" stroke="#7772FF" strokeWidth="1" strokeDasharray="4 10" />
          <polygon points="200,48 332,124 332,276 200,352 68,276 68,124" fill="none" stroke="#287BFF" strokeWidth="0.9" strokeDasharray="10 8" opacity="0.7" />
          <circle cx="385" cy="200" r="4.5" fill="#48D8FF" />
          <circle cx="200" cy="15" r="4" fill="#FFC400" />
          <circle cx="58" cy="200" r="3.5" fill="#7772FF" />
        </motion.svg>
      </div>

      {/* Subtle corner rotating geometric graphic on top-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[340px] w-[340px] opacity-25 sm:h-[400px] sm:w-[400px]"
      >
        <motion.svg
          viewBox="0 0 300 300"
          className="h-full w-full"
          animate={{ rotate: -360 }}
          transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="150" cy="150" r="120" fill="none" stroke="#48D8FF" strokeWidth="1" strokeDasharray="5 12" />
          <circle cx="150" cy="150" r="82" fill="none" stroke="#FFC400" strokeWidth="0.9" strokeDasharray="3 10" opacity="0.7" />
          <circle cx="270" cy="150" r="3.5" fill="#48D8FF" />
        </motion.svg>
      </div>

      {/* Rising glowing floating energy particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {HERO_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
            }}
            animate={{ y: [0, -110, -190], opacity: [0, 0.9, 0], scale: [0.8, 1.2, 0.6] }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="absolute rounded-full"
          />
        ))}
      </div>

      {/* 3D Interactive Ambient Cube & Particle Scene */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-65">
        <InteractiveScene variant="hero" />
      </div>

      {/* Subtle vignette so typography stays ultra crisp */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#020617]/65 via-[#020617]/28 to-[#020617]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_35%_48%,rgba(2,6,23,0.42)_0%,rgba(2,6,23,0.74)_84%)]"
        aria-hidden="true"
      />

      {/* Foreground 2-Column Split matching official Tillu homepage */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Copy, Checkmarks, CTAs */}
        <div className="text-left lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: -26, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-cyan-400/35 bg-[#06122c]/82 px-4 py-2 shadow-[0_0_28px_-8px_rgba(72,216,255,0.55)] backdrop-blur-xl sm:gap-2.5 sm:px-5"
          >
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
            <span className="inline-flex flex-wrap items-center gap-x-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cyan-100 sm:text-xs sm:tracking-[0.18em]">
              {BADGE_WORDS.map((word, idx) => (
                <span key={word}>
                  <span className="inline-block overflow-hidden align-top">
                    <motion.span
                      className="inline-block"
                      initial={{ y: "-120%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.08 + idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                </span>
              ))}
            </span>
          </motion.div>

          <h1 className="mt-7 text-[clamp(2rem,3.85vw,3.35rem)] leading-[1.12] font-semibold tracking-[-0.02em] text-white">
            <HeroWordDrop
              as="span"
              text="The Hybrid, In-Person &"
              accentWord="Virtual"
              delay={0.22}
              stagger={0.07}
              className="inline"
            />{" "}
            <HeroWordDrop
              as="span"
              text="Event Platform All Event"
              accentWord="Organizers"
              delay={0.5}
              stagger={0.065}
              className="inline"
            />{" "}
            <HeroWordDrop
              as="span"
              text="Love"
              delay={0.82}
              stagger={0.06}
              className="inline"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: -22, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.72, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Tillu is an all-in-one hybrid, in-person and virtual events platform
            that helps you host amazing events that delight audiences.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.68, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 space-y-2.5"
          >
            {HERO_BULLETS.map((bullet, idx) => (
              <motion.li
                key={bullet}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.48,
                  delay: 0.55 + idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex items-center gap-2.5 text-sm font-medium text-slate-100/95 sm:text-[15px]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>{bullet}</span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.68, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center"
          >
            <Link
              href="/request-demo"
              className="btn-primary-glow inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold text-white"
            >
              Request Demo
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/features"
              className="btn-ghost-glass inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-semibold text-white"
            >
              Explore Features
              <ArrowRight className="h-4 w-4 text-cyan-300" />
            </Link>
          </motion.div>
        </div>

        {/* Right column: Official Tillu Intro Video with luminous glowing animated border */}
        <motion.div
          initial={{ opacity: 0, x: 46, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative lg:col-span-6"
        >
          {/* Soft pulsing aura behind video frame */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.35, 0.68, 0.35], scale: [0.97, 1.04, 0.97] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -inset-4 rounded-[2.6rem] bg-gradient-to-tr from-[#287BFF]/35 via-[#48D8FF]/20 to-[#7772FF]/35 blur-2xl"
          />

          <div className="glass-panel card-sheen relative overflow-hidden rounded-[2rem] border-[#48D8FF]/45 p-2 shadow-[0_32px_90px_-28px_rgba(40,123,255,0.7)] sm:p-2.5">
            {/* Animated top edge cyan laser sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 z-20 h-px overflow-hidden"
            >
              <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-[#06122c]">
              <video
                ref={videoRef}
                src="/official/intro-video.mp4"
                poster="/official/venue-lobby.png"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                controlsList="nodownload"
                aria-label="Tillu virtual and hybrid event platform introduction video"
                className="h-full w-full object-cover"
              />
              {/* Subtle edge vignette */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020617]/55 via-transparent to-transparent"
                aria-hidden="true"
              />

              {/* Interactive Playback Controls */}
              <div className="absolute right-3 bottom-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause intro video" : "Play intro video"}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#071426]/75 text-white backdrop-blur-md transition hover:border-[#48D8FF] hover:text-[#48D8FF]"
                >
                  {playing ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute intro video" : "Mute intro video"}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#071426]/75 text-white backdrop-blur-md transition hover:border-[#48D8FF] hover:text-[#48D8FF]"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#48D8FF]" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#solutions-overview"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.8 }}
        aria-label="Scroll to event solutions"
        className="absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-[0.22em] text-slate-400 transition hover:text-cyan-300 sm:flex [@media(max-height:760px)]:hidden"
      >
        <span>Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-cyan-300" />
      </motion.a>
    </section>
  );
}
