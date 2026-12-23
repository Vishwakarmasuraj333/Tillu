"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Globe2, Layers, ShieldCheck } from "lucide-react";
import { Reveal, SectionEyebrow } from "@/components/animations/Reveal";
import { ParallaxFrame } from "@/components/animations/ParallaxFrame";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";

const InteractiveScene = dynamic(
  () =>
    import("@/components/three/InteractiveScene").then(
      (mod) => mod.InteractiveScene
    ),
  { ssr: false }
);

const HIGHLIGHTS = [
  {
    icon: Globe2,
    title: "Built for Global Audiences",
    text: "Host international conferences, trade shows, virtual museums and job fairs across time zones.",
  },
  {
    icon: Layers,
    title: "Modular 3-in-1 Architecture",
    text: "Configure lobbies, auditoriums, exhibit halls, mobile apps and live polling inside one ecosystem.",
  },
  {
    icon: ShieldCheck,
    title: "Supported from Concept to Live",
    text: "Backed by dedicated UK and India project specialists guiding onboarding and live execution.",
  },
];

export function CompanyIntroSection() {
  return (
    <section className="relative overflow-hidden border-y border-white/8 py-24 sm:py-32">
      <AnimatedBackground variant="wave" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Narrative side enters from left */}
          <Reveal direction="left" distance={34} className="lg:col-span-6">
            <SectionEyebrow index="02" label="Introducing Tillu" />
            <h2 className="mt-6 text-[clamp(1.95rem,3.6vw,3.1rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-white">
              Event Infrastructure Engineered for{" "}
              <span className="font-serif text-[1.12em] font-normal italic text-gradient-electric">
                Global Connection
              </span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-300">
              Tillu helps organizations move beyond flat video calls and
              disconnected event tools. Whether you are planning a physical
              summit amplified by a mobile app, a high-reach virtual exhibition
              or a synchronized hybrid conference, our platform delivers clarity,
              reliability and measurable business outcomes.
            </p>

            <div className="mt-9 space-y-5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-white/8 bg-white/[0.025] p-4 backdrop-blur-md"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-blue-600/18 text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="btn-ghost-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white"
              >
                About Tillu
                <ArrowRight className="h-4 w-4 text-cyan-300" />
              </Link>
              <Link
                href="/request-demo"
                className="inline-flex items-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold text-cyan-300 transition hover:text-white"
              >
                Talk to our specialists
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          {/* Visual 3D Cube Cluster side enters from right */}
          <Reveal direction="right" distance={34} delay={0.12} className="relative lg:col-span-6">
            <ParallaxFrame offset={24}>
              <div className="glass-panel card-sheen group relative aspect-[5/4] overflow-hidden rounded-[2rem] border-cyan-400/30 shadow-[0_30px_90px_-30px_rgba(40,123,255,0.45)]">
                <img
                  src="/images/crystal-cube-clean.jpg"
                  alt="Minimal glowing sapphire glass crystal cube representing Tillu's modular event architecture"
                  className="animate-ken-burns img-cinematic absolute inset-0 h-full w-full object-cover opacity-85"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(40,123,255,0.14),rgba(3,9,22,0.42)_78%)]" />
                <div className="absolute inset-0 z-10">
                  <InteractiveScene variant="cluster" />
                </div>
                <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#020617]/85 via-transparent to-[#020617]/30" />

                {/* Floating metadata caption cards */}
                <div className="absolute right-5 bottom-5 left-5 z-30 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-cyan-300/20 bg-[#040c21]/80 px-4 py-3 backdrop-blur-xl">
                    <p className="font-mono text-xs text-cyan-300">UK &amp; India</p>
                    <p className="mt-0.5 text-xs text-slate-300">Global Support</p>
                  </div>
                  <div className="rounded-xl border border-cyan-300/20 bg-[#040c21]/80 px-4 py-3 backdrop-blur-xl">
                    <p className="font-mono text-xs text-cyan-300">3 Formats</p>
                    <p className="mt-0.5 text-xs text-slate-300">Virtual · Hybrid · Live</p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-cyan-300/20 bg-[#040c21]/80 px-4 py-3 backdrop-blur-xl sm:col-span-1">
                    <p className="font-mono text-xs text-cyan-300">Up to 2,000</p>
                    <p className="mt-0.5 text-xs text-slate-300">Enterprise Tier Cap</p>
                  </div>
                </div>
              </div>
            </ParallaxFrame>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
