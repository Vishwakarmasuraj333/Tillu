import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse Tillu's visual showcase of architectural virtual lobbies, exhibit halls, keynote auditoriums, single stands, networking lounges and hybrid summit spaces.",
  alternates: { canonical: `${SITE_URL}/gallery` },
};

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        index="GALLERY"
        eyebrow="Visual Showcase"
        title="Spaces Engineered to"
        accentWord="Inspire"
        description="Explore conceptual visual environments illustrating Tillu's virtual lobbies, exhibition halls, auditoriums, single stands, networking lounges and hybrid broadcasts."
      />

      <section className="relative overflow-hidden py-20 sm:py-28">
        <AnimatedBackground variant="particles" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <GalleryGrid />
          <p className="mt-10 text-center text-xs text-slate-500">
            Visual concepts shown above illustrate customizable environment styles
            available when configuring your branded Tillu event.
          </p>
        </div>
      </section>

      <CtaAndNewsletterSection />
    </>
  );
}
