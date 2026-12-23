import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, HeartHandshake, MapPin } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { AboutShowcaseTabs } from "@/components/sections/AboutShowcaseTabs";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { ImageReveal, Reveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { OFFICE_LOCATIONS } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "We Build The Modern Virtual Events. Tillu is a one-stop-shop virtual & hybrid events platform helping organizations host online conferences, trade shows, Virtual Museums, job fairs & more.",
  alternates: { canonical: `${SITE_URL}/about` },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        index="ABOUT US"
        eyebrow="Who We Are"
        title="We Build The Modern Virtual"
        accentWord="Events"
        description="Tillu is a one-stop-shop for running online, hybrid and in-person events that deliver big on results — from conferences and trade shows to Virtual Museums and job fairs."
      />

      {/* Intro Split */}
      <section className="relative overflow-hidden py-20 sm:py-24">
        <AnimatedBackground variant="spotlight" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal direction="left" className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
              Global Event Platform
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl">
              Connecting Global Audiences Without Boundaries
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#A9B8CC]">
              Tillu is a virtual &amp; hybrid events platform that helps
              organizations reach global audiences. Using Tillu, you can start
              hosting online conferences, trade shows, Virtual Museum, job fairs
              &amp; more — backed by responsive guidance and dependable
              infrastructure.
            </p>
            <div className="mt-8">
              <Link
                href="/request-demo"
                className="btn-primary-glow inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
              >
                Request Demo
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-6">
            <div className="glass-panel glass-panel-hover card-sheen group overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-2">
              <ImageReveal
                direction="right-to-left"
                className="aspect-[16/10] rounded-[1.5rem]"
              >
                <img
                  src="/images/venue-virtual-museum.jpg"
                  alt="Tillu Immersive 3D Virtual Museum & Exhibition Atrium"
                  className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                />
              </ImageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* "Visually Stunning, Memorably Epic" */}
      <section className="relative overflow-hidden border-y border-white/8 bg-[#071426] py-20 sm:py-28">
        <AnimatedBackground variant="beam" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="mx-auto mb-14 max-w-3xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
              3D Visual Craft
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl">
              Visually Stunning, Memorably{" "}
              <span className="font-serif text-[1.12em] font-normal italic text-gradient-electric">
                Epic
              </span>
            </h2>
            <p className="mt-4 text-base text-[#A9B8CC]">
              Stop boring audiences with events that look the same. We offer 3D
              visual designs &amp; animations that make you stand out &amp; make
              your sponsors dazzle.
            </p>
          </Reveal>
          <AboutShowcaseTabs />
        </div>
      </section>

      {/* "You're In Professional's Hands" + "World's Best Customer Support" */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl space-y-24 px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="grid grid-cols-12 gap-4 lg:col-span-6">
              <div className="glass-panel col-span-7 overflow-hidden rounded-3xl p-1.5">
                <ImageReveal
                  direction="left-to-right"
                  className="aspect-[4/3] rounded-2xl"
                >
                  <img
                    src="/images/venue-exhibit-hall.jpg"
                    alt="Tillu virtual exhibition hall"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </ImageReveal>
              </div>
              <div className="glass-panel col-span-5 mt-8 overflow-hidden rounded-3xl p-1.5">
                <ImageReveal
                  direction="bottom-to-top"
                  delay={0.12}
                  className="aspect-[4/5] rounded-2xl"
                >
                  <img
                    src="/images/solution-hybrid.jpg"
                    alt="Tillu hybrid conference keynote"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </ImageReveal>
              </div>
            </div>

            <Reveal direction="right" className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
                Proven Experience
              </p>
              <h2 className="mt-4 text-3xl font-semibold text-[#F7FAFF] sm:text-4xl">
                You&apos;re In Professional&apos;s Hands
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A9B8CC]">
                We&apos;ve hosted thousands of online events across several
                industries — supporting organizers from initial venue planning
                through live day coordination and post-event reporting.
              </p>
              <div className="mt-8">
                <Link
                  href="/request-demo"
                  className="btn-primary-glow inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
                >
                  Request Demo
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal direction="left" className="lg:col-span-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <h2 className="mt-6 text-3xl font-semibold text-[#F7FAFF] sm:text-4xl">
                World&apos;s Best Customer Support
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A9B8CC]">
                We don&apos;t just hand you a rock solid technology. Our team of
                passionate event experts guide you through the process from
                concept to curtain call. We win only if you win.
              </p>
            </Reveal>

            <div className="lg:col-span-6">
              <div className="glass-panel overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-2">
                <ImageReveal
                  direction="right-to-left"
                  className="aspect-[16/10] rounded-[1.5rem]"
                >
                  <img
                    src="/images/solution-inperson.jpg"
                    alt="Dedicated Tillu event support team experience"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </ImageReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* International Offices */}
      <section className="relative border-t border-white/8 bg-[#071426] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
                Global Presence
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-[#F7FAFF] sm:text-4xl">
                Our Offices
              </h2>
            </div>
            <Link
              href="/contact"
              className="btn-ghost-glass inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
            >
              Get in Touch
              <ArrowUpRight className="h-4 w-4 text-[#48D8FF]" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {OFFICE_LOCATIONS.map((office) => (
              <article key={office.id} className="glass-panel glass-panel-hover card-sheen group rounded-3xl p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#48D8FF]/25 bg-[#287BFF]/20 text-[#48D8FF] transition duration-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(72,216,255,0.45)]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A9B8CC]">
                    {office.timezone}
                  </span>
                </div>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#48D8FF]">
                  {office.region}
                </p>
                <h3 className="mt-1 text-xl font-semibold text-[#F7FAFF]">
                  {office.city}
                </h3>
                <address className="mt-3 space-y-1 text-sm not-italic leading-relaxed text-[#A9B8CC]">
                  {office.address.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </address>
              </article>
            ))}
          </div>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection />
    </>
  );
}
