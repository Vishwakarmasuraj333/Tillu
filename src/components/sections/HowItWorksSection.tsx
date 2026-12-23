"use client";

import { motion } from "motion/react";
import { Reveal, SectionEyebrow } from "@/components/animations/Reveal";
import { HOW_IT_WORKS_STEPS } from "@/lib/content";

const VOXELS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  delay: `${(i * 0.27) % 4.5}s`,
  duration: `${3.2 + (i % 5) * 0.8}s`,
  bright: i % 7 === 0 || i % 11 === 0,
}));

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-y border-white/8 bg-[#071426] py-24 sm:py-32"
    >
      {/* Subtle animated voxel field in backdrop */}
      <div
        className="pointer-events-none absolute inset-0 grid grid-cols-8 gap-2 p-6 opacity-20 sm:grid-cols-12"
        aria-hidden="true"
      >
        {VOXELS.map((v) => (
          <span
            key={v.id}
            className="aspect-square rounded-[4px]"
            style={{
              background: v.bright
                ? "linear-gradient(135deg, rgba(72,216,255,0.72), rgba(40,123,255,0.6))"
                : "rgba(52, 86, 209, 0.28)",
              animation: `voxelPulse ${v.duration} ease-in-out ${v.delay} infinite`,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,20,38,0.45)_0%,#071426_78%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionEyebrow index="06" label="How It Works" />
          <h2 className="mt-6 text-[clamp(2rem,4vw,3.3rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-[#F7FAFF]">
            From Concept to{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-gradient-electric">
              Measurable Impact
            </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#A9B8CC]">
            A clear, guided four-stage delivery flow that helps your team launch
            reliably without operational complexity.
          </p>
        </Reveal>

        <div className="relative mt-16">
          {/* Animated connecting line on desktop */}
          <div
            className="pointer-events-none absolute top-11 right-8 left-8 hidden h-[2px] overflow-hidden bg-white/10 lg:block"
            aria-hidden="true"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "0% 50%" }}
              className="h-full w-full bg-gradient-to-r from-[#3456D1] via-[#287BFF] to-[#48D8FF] shadow-[0_0_14px_rgba(72,216,255,0.75)]"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <Reveal
                key={item.step}
                direction={idx % 2 === 0 ? "up" : "down"}
                delay={idx * 0.1}
                className="flex"
              >
                <div
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                  }}
                  className="glass-panel glass-panel-hover card-sheen spotlight-surface group relative flex w-full flex-col rounded-3xl p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-3xl font-semibold tracking-tight text-gradient-electric transition-transform duration-300 group-hover:scale-105">
                      {item.step}
                    </span>
                    <span className="relative z-10 h-3 w-3 rounded-full border-2 border-[#071426] bg-[#48D8FF] shadow-[0_0_14px_#48D8FF] transition-transform duration-300 group-hover:scale-125" />
                  </div>
                  <div className="mt-6 h-px w-full bg-gradient-to-r from-[#48D8FF]/55 via-[#287BFF]/25 to-transparent" />
                  <h3 className="mt-6 text-xl font-semibold text-[#F7FAFF]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
