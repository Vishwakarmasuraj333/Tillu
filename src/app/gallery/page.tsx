import type { Metadata } from "next";
import { GalleryVenueTabs } from "@/components/sections/GalleryVenueTabs";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import {
  HeroWordDrop,
  Reveal,
  SectionEyebrow,
  WordReveal,
} from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Elevate Audience Engagement — Host a feature-packed event that delights and engages your audience. Explore Tillu virtual lobbies, exhibit halls, auditoriums, mobile app and networking spaces.",
  alternates: { canonical: `${SITE_URL}/gallery` },
};

export default function GalleryPage() {
  return (
    <div className="bg-[#04091b] text-[#F7FAFF]">
      {/* Section 1: "Elevate Audience Engagement" + 5-Tab Interactive Venue Showcase */}
      <section className="relative overflow-hidden bg-[#04091b] pt-32 pb-20 sm:pt-36 sm:pb-24 lg:pt-40">
        <AnimatedBackground variant="aurora" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_45%,black_25%,transparent_88%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <SectionEyebrow index="GALLERY" label="Visual Showcase" />
            <HeroWordDrop
              as="h1"
              text="Elevate Audience"
              accentWord="Engagement"
              className="mt-6 text-[clamp(2.25rem,4.6vw,3.9rem)] leading-[1.1] font-bold tracking-[-0.025em] text-[#F7FAFF]"
              delay={0.08}
            />
            <Reveal direction="up" delay={0.26}>
              <p className="mt-4 text-base font-medium text-[#A9B8CC] sm:text-lg">
                Host a feature-packed event that delights and engages your
                audience.
              </p>
            </Reveal>
          </div>

          <GalleryVenueTabs />
        </div>
      </section>

      {/* Section 2: Official Bento Gallery Collage with Filter Tabs & Lightbox */}
      <section className="relative overflow-hidden border-t border-white/8 bg-[#050819] py-20 sm:py-24">
        <AnimatedBackground variant="particles" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10"
        >
          <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <SectionEyebrow label="Event Highlights" />
            <WordReveal
              as="h2"
              from="top"
              text="Explore Live Virtual Spaces"
              className="mt-4 text-[clamp(1.85rem,3.5vw,2.75rem)] leading-[1.15] font-bold tracking-[-0.02em] text-[#F7FAFF]"
            />
          </div>

          <GalleryGrid />

          <p className="mt-10 text-center text-xs text-[#A9B8CC]">
            Click any venue above to inspect in full screen with keyboard navigation.
          </p>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection theme="dark" />
    </div>
  );
}
