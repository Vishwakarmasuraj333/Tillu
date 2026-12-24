import type { Metadata } from "next";
import { BlogIndexClient } from "@/components/sections/BlogIndexClient";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { HeroWordDrop, Reveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { SITE_URL } from "@/lib/utils";

const HERO_SPARKS = [
  { left: "10%", top: "30%", size: 3.5, delay: "0s", dur: "6s", gold: false },
  { left: "22%", top: "68%", size: 4, delay: "1.2s", dur: "7.2s", gold: true },
  { left: "36%", top: "24%", size: 3, delay: "2.1s", dur: "6.4s", gold: false },
  { left: "64%", top: "26%", size: 3.5, delay: "0.8s", dur: "6.8s", gold: true },
  { left: "78%", top: "62%", size: 3, delay: "1.7s", dur: "7.5s", gold: false },
  { left: "89%", top: "34%", size: 4, delay: "2.6s", dur: "6.2s", gold: false },
];

export const metadata: Metadata = {
  title: "Blog & Event Insights",
  description:
    "Read guides and insights on hosting engaging online events, virtual exhibitions in London, hybrid trade show strategy and B2B matchmaking.",
  alternates: { canonical: `${SITE_URL}/blog` },
};

export default function BlogPage() {
  return (
    <div className="bg-[#04091b] text-[#F7FAFF]">
      {/* Signature Royal Purple Curved Hero matching official Tillu Blogs page */}
      <section className="relative bg-[#04091b] pb-6">
        <div className="relative overflow-hidden rounded-br-[56px] border-b-2 border-[#48D8FF]/55 bg-gradient-to-br from-[#2A0557] via-[#1b0b4d] to-[#0a193f] pt-36 pb-20 text-center shadow-[0_24px_64px_-20px_rgba(72,216,255,0.42)] sm:rounded-br-[88px] sm:pt-40 sm:pb-24">
          {/* Drifting futuristic blueprint grid */}
          <div
            aria-hidden="true"
            className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_78%_75%_at_50%_48%,black_25%,transparent_86%)]"
          />
          {/* Exact matching royal-purple Tillu geometric hexagon backdrop */}
          <img
            src="/official/host-bg.png"
            alt=""
            aria-hidden="true"
            className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover opacity-48 mix-blend-lighten"
          />
          {/* Rich soft royal-violet ambient glow */}
          <div
            aria-hidden="true"
            className="animate-aurora pointer-events-none absolute top-1/2 left-1/2 h-80 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c3aed]/38 blur-[110px]"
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

          <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
            <HeroWordDrop
              as="h1"
              text="Blogs"
              className="text-[clamp(2.5rem,5.4vw,4.25rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#FFC400] drop-shadow-[0_10px_28px_rgba(255,196,0,0.3)]"
              delay={0.08}
            />
            <Reveal direction="up" delay={0.22}>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Practical playbooks, industry observations and execution tips
                covering virtual exhibitions, hybrid trade shows and audience
                engagement.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Search, Filter & Animated 3-Column Blog Cards */}
      <section className="relative overflow-hidden bg-[#04091b] py-16 sm:py-24">
        <AnimatedBackground variant="aurora" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_50%,black_25%,transparent_88%)]"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <BlogIndexClient />
        </div>
      </section>

      <CtaAndNewsletterSection theme="dark" />
    </div>
  );
}
