"use client";

import { motion } from "motion/react";
import { Reveal, WordReveal } from "@/components/animations/Reveal";
import { TILLU_CONTACT } from "@/lib/content";

const HERO_SPARKS = [
  { left: "10%", top: "30%", size: 3.5, delay: "0s", dur: "6s", gold: false },
  { left: "22%", top: "68%", size: 4, delay: "1.2s", dur: "7.2s", gold: true },
  { left: "36%", top: "24%", size: 3, delay: "2.1s", dur: "6.4s", gold: false },
  { left: "64%", top: "26%", size: 3.5, delay: "0.8s", dur: "6.8s", gold: true },
  { left: "78%", top: "62%", size: 3, delay: "1.7s", dur: "7.5s", gold: false },
  { left: "89%", top: "34%", size: 4, delay: "2.6s", dur: "6.2s", gold: false },
];

export function FeaturesHeroAndMore({ part }: { part: "hero" | "cta" }) {
  if (part === "hero") {
    return (
      <section className="relative bg-[#04091b] pb-6">
        <div className="relative overflow-hidden rounded-br-[56px] border-b-2 border-[#48D8FF]/55 bg-gradient-to-br from-[#2A0557] via-[#1b0b4d] to-[#0a193f] pt-36 pb-24 text-center shadow-[0_24px_64px_-20px_rgba(72,216,255,0.42)] sm:rounded-br-[88px] sm:pt-40 sm:pb-28">
          {/* Drifting futuristic blueprint grid */}
          <div
            aria-hidden="true"
            className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_78%_75%_at_50%_48%,black_25%,transparent_86%)]"
          />
          {/* Restored signature royal-purple Tillu geometric hexagon backdrop */}
          <motion.img
            src="/official/host-bg.png"
            alt=""
            aria-hidden="true"
            animate={{ scale: [1, 1.06, 1], x: [0, -10, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-48 mix-blend-lighten"
          />
          {/* Rich soft royal-violet & electric-blue ambient glow */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.32, 0.56, 0.32], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c3aed]/38 blur-[110px]"
          />
          {/* Sleek top hairline accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#48D8FF]/55 to-transparent"
          />
          {/* Minimal floating ambient light sparks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {HERO_SPARKS.map((sp, i) => (
              <span
                key={i}
                className={
                  sp.gold
                    ? "absolute rounded-full bg-[#FFC400] shadow-[0_0_14px_rgba(255,196,0,0.85)]"
                    : "absolute rounded-full bg-[#48D8FF] shadow-[0_0_14px_rgba(72,216,255,0.9)]"
                }
                style={{
                  left: sp.left,
                  top: sp.top,
                  width: sp.size,
                  height: sp.size,
                  animation: `particleRise ${sp.dur} ease-in-out ${sp.delay} infinite`,
                }}
              />
            ))}
          </div>

          <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
            <h1 className="text-[clamp(2.6rem,5.8vw,4.5rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#FFC400]">
              {[
                { word: "Get.", delay: 0.08, tilt: -7, y: -130 },
                { word: "Set.", delay: 0.34, tilt: 6, y: -155 },
                { word: "Go!", delay: 0.6, tilt: -4, y: -175 },
              ].map((item, idx) => (
                <span key={item.word}>
                  <motion.span
                    className="inline-block will-change-transform drop-shadow-[0_10px_28px_rgba(255,196,0,0.38)]"
                    initial={{
                      y: item.y,
                      opacity: 0,
                      rotate: item.tilt,
                      scale: idx === 2 ? 1.16 : 0.96,
                      filter: "blur(6px)",
                    }}
                    animate={{
                      y: 0,
                      opacity: 1,
                      rotate: 0,
                      scale: 1,
                      filter: "blur(0px)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 14,
                      mass: 0.95,
                      delay: item.delay,
                    }}
                  >
                    {item.word}
                  </motion.span>
                  {idx < 2 ? " " : null}
                </span>
              ))}
            </h1>
          </div>
        </div>

        {/* Overlapping centered white "Take A Tour" pill popping smoothly right after "Go!" lands */}
        <div className="relative z-20 -mt-6 flex justify-center px-5">
          <motion.a
            href="#feature-tour"
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.9 }}
            whileHover={{ y: -3, scale: 1.03 }}
            className="inline-flex min-w-[240px] items-center justify-center rounded-full border border-[#48D8FF]/45 bg-[#0b1730]/95 px-10 py-3.5 text-sm font-bold text-[#F7FAFF] shadow-[0_14px_34px_-10px_rgba(72,216,255,0.45)] backdrop-blur-xl transition hover:border-[#FFC400] hover:text-[#FFC400] hover:shadow-[0_18px_40px_-10px_rgba(255,196,0,0.45)] sm:min-w-[300px]"
          >
            Take A Tour
          </motion.a>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-[#050819] py-6 sm:py-10">
      <div className="relative overflow-hidden rounded-bl-[56px] border-y border-[#7772FF]/35 bg-gradient-to-r from-[#3a1275] via-[#2a0e61] to-[#111c48] py-14 shadow-[0_28px_72px_-24px_rgba(119,114,255,0.5)] sm:rounded-bl-[88px] sm:py-16">
        {/* Fine subtle static grid overlay (no horizontal sweeping lines) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.2)_1px,transparent_1px)] [background-size:56px_56px]"
        />

        {/* Soft breathing ambient glow */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.22, 0.42, 0.22], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute top-1/2 left-1/4 h-72 w-72 -translate-y-1/2 rounded-full bg-[#7772FF]/35 blur-3xl"
        />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal direction="left" delay={0.08} className="text-left lg:col-span-6">
            <WordReveal
              as="h2"
              from="top"
              text="Want To Know More?!"
              className="text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.15] font-bold tracking-[-0.02em] text-white"
            />
            <Reveal direction="left" delay={0.16}>
              <p className="mt-3 text-lg font-bold text-white sm:text-xl">
                Reach Out To Us On{" "}
                <a
                  href={`mailto:${TILLU_CONTACT.email}`}
                  className="underline decoration-white/40 underline-offset-4 transition hover:text-[#FFC400]"
                >
                  Hello@Tillu.Co.Uk
                </a>
              </p>
            </Reveal>
            <Reveal direction="up" delay={0.24} className="mt-7">
              <a
                href="https://www.youtube.com/watch?v=-qXNG-DwYjI"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-[#FFC400] px-7 py-3 text-sm font-bold text-[#2A0557] shadow-[0_12px_28px_-8px_rgba(255,196,0,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffd033]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <span className="relative z-10">Experience Tillu</span>
              </a>
            </Reveal>
          </Reveal>

          <Reveal
            direction="right"
            delay={0.12}
            className="flex items-center justify-center lg:col-span-6 lg:justify-end"
          >
            <div className="relative flex h-[320px] w-[320px] items-center justify-center [perspective:1000px] sm:h-[380px] sm:w-[380px]">
              {/* Soft breathing 3D backdrop halo */}
              <motion.div
                aria-hidden="true"
                animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.35, 0.65, 0.35] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute h-56 w-56 rounded-full bg-gradient-to-tr from-[#FFC400]/35 via-white/30 to-[#c4b5fd]/40 blur-3xl sm:h-64 sm:w-64"
              />

              {/* Outer tilted 3D orbital ring rotating continuously (gol gol) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute [transform:rotateX(64deg)] [transform-style:preserve-3d]"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                  className="relative h-[290px] w-[290px] rounded-full border border-dashed border-white/45 sm:h-[350px] sm:w-[350px]"
                >
                  <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[#FFC400] shadow-[0_0_16px_rgba(255,196,0,0.95)]" />
                  <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_rgba(255,255,255,0.9)]" />
                </motion.div>
              </div>

              {/* Inner counter-rotating 3D orbital ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute [transform:rotateY(54deg)_rotateX(34deg)] [transform-style:preserve-3d]"
              >
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="relative h-[230px] w-[230px] rounded-full border border-[#FFC400]/55 sm:h-[275px] sm:w-[275px]"
                >
                  <span className="absolute top-1/2 -left-1.5 h-3 w-3 -translate-y-1/2 rounded-full bg-[#FFC400] shadow-[0_0_16px_rgba(255,196,0,0.9)]" />
                  <span className="absolute top-1/2 -right-1.5 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#e9d5ff] shadow-[0_0_14px_rgba(233,213,255,0.95)]" />
                </motion.div>
              </div>

              {/* Flat slow 360° orbit ring framing the floating 3D artwork */}
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute h-[265px] w-[265px] rounded-full border border-white/25 sm:h-[315px] sm:w-[315px]"
              >
                <span className="absolute top-6 right-8 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
                <span className="absolute bottom-8 left-7 h-3 w-3 rounded-full bg-[#FFC400] shadow-[0_0_14px_#FFC400]" />
              </motion.div>

              {/* Official Features 3D icon cluster orbiting gently in true 3D perspective */}
              <motion.div
                style={{ transformStyle: "preserve-3d" }}
                animate={{
                  rotateY: [-18, 18, -18],
                  rotateX: [10, -8, 10],
                  y: [-10, 10, -10],
                  x: [-6, 6, -6],
                }}
                transition={{
                  duration: 6.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{ scale: 1.07 }}
                className="relative z-10 cursor-pointer will-change-transform"
              >
                <img
                  src="/official/features-icons.png"
                  alt="Tillu 3D venues, live video, agenda, notifications and interactive tools"
                  className="w-[260px] max-w-full object-contain drop-shadow-[0_24px_40px_rgba(42,5,87,0.4)] sm:w-[325px]"
                />
              </motion.div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
