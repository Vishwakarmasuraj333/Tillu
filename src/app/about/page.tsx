import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, HeartHandshake, MapPin, Sparkles } from "lucide-react";
import { AboutShowcaseTabs } from "@/components/sections/AboutShowcaseTabs";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import {
  HeroWordDrop,
  ImageReveal,
  Reveal,
  SectionEyebrow,
  WordReveal,
} from "@/components/animations/Reveal";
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
    <div className="bg-[#04091b] text-[#F7FAFF]">
      {/* Section 1: About Hero Split matching official Tillu layout */}
      <section className="relative overflow-hidden bg-[#04091b] pt-32 pb-20 sm:pt-36 sm:pb-28 lg:pt-40">
        <AnimatedBackground variant="aurora" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_45%,black_25%,transparent_88%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[440px] rounded-full bg-[#7772FF]/24 blur-[130px]"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionEyebrow index="ABOUT US" label="Who We Are" />
            <HeroWordDrop
              as="h1"
              text="We Build The Modern Virtual"
              accentWord="Events"
              className="mt-6 text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] font-bold tracking-[-0.025em] text-[#F7FAFF]"
              delay={0.08}
            />
            <Reveal direction="up" delay={0.28}>
              <p className="mt-6 text-base font-medium leading-relaxed text-white/90 sm:text-[17px]">
                Tillu is a one-stop-shop for running an online event that delivers
                big on results.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
                Tillu is a virtual &amp; hybrid events platform that helps
                organizations reach global audiences. Using Tillu, you can start
                hosting online conferences, trade shows, Virtual Museum, job fairs
                &amp; more.
              </p>
            </Reveal>
            <Reveal direction="up" delay={0.38} className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/request-demo"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#FFC400] px-7 py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_30px_-8px_rgba(255,196,0,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffd033]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <span className="relative z-10">Request Demo</span>
                <ArrowUpRight className="relative z-10 h-4 w-4" />
              </Link>
              <Link
                href="/features"
                className="btn-ghost-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white"
              >
                Explore Features
              </Link>
            </Reveal>
          </div>

          <div className="relative lg:col-span-7">
            {/* Soft luminous royal-violet & cyan halo behind official browser frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#287BFF]/25 via-[#7772FF]/28 to-[#48D8FF]/22 blur-2xl"
            />
            <ImageReveal
              direction="right-to-left"
              className="relative flex items-center justify-center rounded-[2rem] p-1"
            >
              <img
                src="/official/about-hero.png"
                alt="Tillu Modern Virtual Event Lobby & Exhibition Platform"
                className="w-full max-w-[680px] object-contain drop-shadow-[0_32px_68px_rgba(2,6,23,0.75)] transition-transform duration-700 hover:scale-[1.02]"
              />
            </ImageReveal>
          </div>
        </div>
      </section>

      {/* Section 2: "Visually Stunning, Memorably Epic" */}
      <section className="relative overflow-hidden border-y border-white/8 bg-[#050819] py-20 sm:py-28">
        <AnimatedBackground variant="beam" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10"
        >
          <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <SectionEyebrow label="3D Visual Craft" />
            <WordReveal
              as="h2"
              from="top"
              text="Visually Stunning, Memorably Epic"
              className="mt-5 text-[clamp(2rem,4vw,3rem)] leading-[1.15] font-bold tracking-[-0.02em] text-[#F7FAFF]"
            />
            <Reveal direction="up" delay={0.14}>
              <p className="mt-4 text-sm leading-relaxed text-[#A9B8CC] sm:text-base">
                Stop Boring Audiences With Events That Look The Same. We Offer 3D
                Visual Designs &amp; Animations That Make You Stand Out &amp; Make
                Your Sponsors Dazzle.
              </p>
            </Reveal>
          </div>

          <AboutShowcaseTabs />
        </div>
      </section>

      {/* Section 3 & 4: "You're In Professional's Hands" + "Worlds Best Customer Support" */}
      <section className="relative overflow-hidden bg-[#04091b] py-20 sm:py-28">
        <AnimatedBackground variant="spotlight" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_50%,black_25%,transparent_88%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl space-y-24 px-5 sm:px-8 lg:space-y-28">
          {/* Professional's Hands — 2-photo hall/auditorium cutout floating cleanly */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-[#7772FF]/28 via-[#287BFF]/20 to-[#48D8FF]/22 blur-2xl"
              />
              <ImageReveal
                direction="left-to-right"
                className="relative flex items-center justify-center rounded-[2rem]"
              >
                <img
                  src="/official/about-support.png"
                  alt="Tillu virtual exhibition hall and keynote auditorium"
                  className="w-full max-w-[560px] object-contain drop-shadow-[0_28px_56px_rgba(2,6,23,0.75)] transition-transform duration-700 hover:scale-[1.025]"
                />
              </ImageReveal>
            </div>

            <Reveal direction="right" className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#48D8FF]/30 bg-[#0B1730]/80 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#48D8FF]">
                <Sparkles className="h-3.5 w-3.5 text-[#FFC400]" />
                Proven Experience
              </span>
              <WordReveal
                as="h2"
                from="top"
                text="You're In Professional's Hands"
                className="mt-5 text-[clamp(1.9rem,3.6vw,2.85rem)] leading-[1.15] font-bold tracking-[-0.02em] text-[#F7FAFF]"
              />
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#A9B8CC]">
                We&apos;ve hosted thousands of online events across several
                industries.
              </p>
              <div className="mt-8">
                <Link
                  href="/request-demo"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#FFC400] px-7 py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_30px_-8px_rgba(255,196,0,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffd033]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <span className="relative z-10">Request Demo</span>
                  <ArrowUpRight className="relative z-10 h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Worlds Best Customer Support — soft pastel sky-blue/lavender backdrop keeps black curved arrows crisp */}
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal direction="left" className="order-2 lg:order-1 lg:col-span-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFC400]/45 bg-[#FFC400]/15 text-[#FFC400] shadow-[0_0_24px_-6px_rgba(255,196,0,0.45)]">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <WordReveal
                as="h2"
                from="top"
                text="Worlds Best Customer Support"
                className="mt-6 text-[clamp(1.9rem,3.6vw,2.85rem)] leading-[1.15] font-bold tracking-[-0.02em] text-[#F7FAFF]"
              />
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#A9B8CC]">
                We don&apos;t just hand you a rock solid technology. Our team of
                passionate event experts guide you through the process from
                concept to curtain call. We win only if you win.
              </p>
            </Reveal>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="glass-panel relative overflow-hidden rounded-[2rem] border-[#7772FF]/35 bg-gradient-to-br from-[#0f1c45]/90 via-[#1b1448]/85 to-[#0b1730]/95 p-2.5 shadow-[0_28px_80px_-24px_rgba(119,114,255,0.52)] sm:p-3">
                <ImageReveal
                  direction="right-to-left"
                  className="relative flex aspect-[16/12] items-center justify-center overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#c9ddff] via-[#dcd0ff] to-[#c4d8ff] p-4 sm:p-6"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_25%,rgba(119,114,255,0.22),transparent_62%),radial-gradient(ellipse_at_18%_82%,rgba(72,216,255,0.24),transparent_58%)]"
                  />
                  <img
                    src="/official/about-hands.png"
                    alt="Dedicated Tillu customer support team"
                    className="relative z-10 h-full w-full object-contain drop-shadow-[0_18px_36px_rgba(42,5,87,0.22)] transition-transform duration-700 hover:scale-[1.03]"
                  />
                </ImageReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: International Offices */}
      <section className="relative overflow-hidden border-t border-white/8 bg-[#050819] py-20 sm:py-24">
        <AnimatedBackground variant="halo" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <SectionEyebrow label="Global Presence" />
              <WordReveal
                as="h2"
                from="top"
                text="Our Offices"
                className="mt-4 text-3xl font-bold text-[#F7FAFF] sm:text-4xl"
              />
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
            {OFFICE_LOCATIONS.map((office, idx) => (
              <Reveal
                key={office.id}
                direction={idx === 0 ? "left" : idx === 2 ? "right" : "up"}
                delay={idx * 0.08}
              >
                <article className="glass-panel glass-panel-hover card-sheen spotlight-surface group h-full rounded-3xl border-[#48D8FF]/20 p-7">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFC400]/40 bg-[#FFC400]/15 text-[#FFC400] transition duration-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,196,0,0.45)]">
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
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection theme="dark" />
    </div>
  );
}
