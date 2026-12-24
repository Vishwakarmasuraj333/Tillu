import type { Metadata } from "next";
import { FeaturesTourTabs } from "@/components/sections/FeaturesTourTabs";
import { FeaturesHeroAndMore } from "@/components/sections/FeaturesHeroAndMore";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { TilluVideoPlayer } from "@/components/ui/TilluVideoPlayer";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { ImageReveal, WordReveal } from "@/components/animations/Reveal";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Features & Event Solutions",
  description:
    "Get. Set. Go! Take a tour of Tillu's 3D Environment, Chat, Poll and Q&A, Dynamic Agenda, Networking Zone, Private Meetings Rooms, Voice & Video Call and Easy Navigation.",
  alternates: { canonical: `${SITE_URL}/features` },
};

export default function FeaturesPage() {
  return (
    <div className="bg-[#04091b] text-[#F7FAFF]">
      {/* Exact purple hero banner "Get. Set. Go!" + overlapping "Take A Tour" pill */}
      <FeaturesHeroAndMore part="hero" />

      {/* 7-Tab Official Interactive Banner Tour on unified dark navy/aurora canvas */}
      <section className="relative overflow-hidden bg-[#04091b] pt-12 pb-16 sm:pt-16 sm:pb-20">
        <AnimatedBackground variant="aurora" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_at_center,black_22%,transparent_80%)]"
        />
        <div className="relative z-10">
          <FeaturesTourTabs />
        </div>
      </section>

      {/* "Create a Virtual Event in just a few clicks!" + Official YouTube Embed */}
      <section className="relative overflow-hidden border-t border-white/8 bg-[#050819] py-16 sm:py-24">
        <AnimatedBackground variant="beam" />
        <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
          <WordReveal
            as="h2"
            from="top"
            text="Create a Virtual Event in just a few clicks!"
            className="text-[clamp(1.75rem,3.6vw,2.85rem)] leading-[1.16] font-bold tracking-[-0.02em] text-[#F7FAFF]"
          />
          <ImageReveal
            direction="left-to-right"
            delay={0.14}
            className="mt-8 rounded-2xl sm:mt-10 sm:rounded-3xl"
          >
            <TilluVideoPlayer />
          </ImageReveal>
        </div>
      </section>

      {/* "Want To Know More?!" glowing royal-violet band with streaming lines & 3D orbital icons */}
      <FeaturesHeroAndMore part="cta" />

      {/* Host Game-Changing Events + Subscribe To The Tillu Newsletter — unified dark theme */}
      <CtaAndNewsletterSection theme="dark" />
    </div>
  );
}
