import type { Metadata } from "next";
import { BlogIndexClient } from "@/components/sections/BlogIndexClient";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { HeroWordDrop, Reveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { SITE_URL } from "@/lib/utils";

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
        <div className="relative overflow-hidden rounded-br-[56px] border-b border-[#7772FF]/35 bg-gradient-to-br from-[#2A0557] via-[#17093e] to-[#06122c] pt-36 pb-20 text-center shadow-[0_28px_72px_-22px_rgba(40,123,255,0.48)] sm:rounded-br-[88px] sm:pt-40 sm:pb-24">
          <div
            aria-hidden="true"
            className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_82%)]"
          />
          <img
            src="/official/host-bg.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-lighten"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c3aed]/35 blur-3xl"
          />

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
