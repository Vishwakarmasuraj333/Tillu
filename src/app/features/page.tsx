import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bell, Calendar, CheckCircle2, Mail, Scan, Video } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { FeaturesExplorer } from "@/components/sections/FeaturesExplorer";
import { FeaturesTourTabs } from "@/components/sections/FeaturesTourTabs";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { ImageReveal, Reveal, WordReveal } from "@/components/animations/Reveal";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { TilluVideoPlayer } from "@/components/ui/TilluVideoPlayer";
import { EVENT_SOLUTIONS, TILLU_CONTACT } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Features & Event Solutions",
  description:
    "Get. Set. Go! Take a tour of Tillu's 3D Environment, Chat/Poll/Q&A, Dynamic Agenda, Networking Zone, Private Meeting Rooms, Voice & Video Call and Easy Navigation.",
  alternates: { canonical: `${SITE_URL}/features` },
};

export default function FeaturesPage() {
  return (
    <>
      <PageHeader
        index="FEATURES"
        eyebrow="Get. Set. Go!"
        title="Take a Tour of Every"
        accentWord="Capability"
        description="Explore Tillu's 3D virtual environment, live polls, dynamic agendas, networking zones, private meeting rooms, voice & video calling and seamless navigation."
      />

      {/* Verified 7-Tab Interactive Tour */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <FeaturesTourTabs />
        </div>
      </section>

      {/* "Create a Virtual Event in just a few clicks!" walkthrough section */}
      <section className="relative overflow-hidden border-y border-white/8 bg-[#071426] py-20 sm:py-28">
        <AnimatedBackground variant="beam" />
        <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
          <Reveal direction="down">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
              Platform Walkthrough
            </p>
            <WordReveal
              as="h2"
              from="top"
              text="Create a Virtual Event in just a few clicks!"
              className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl"
            />
            <p className="mx-auto mt-4 max-w-2xl text-sm text-[#A9B8CC] sm:text-base">
              Preview the layout of Tillu&apos;s Virtual Exhibition &amp; Trade Show
              hall or request a live guided tour with our team.
            </p>
          </Reveal>

          <Reveal delay={0.12} className="mt-10">
            <TilluVideoPlayer />
          </Reveal>
        </div>
      </section>

      {/* "Want To Know More?!" Band from verified Tillu Features page */}
      <section className="relative overflow-hidden py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="glass-panel relative grid items-center gap-8 overflow-hidden rounded-[2rem] border-[#48D8FF]/28 bg-gradient-to-r from-[#0B1730] via-[#132a5c]/80 to-[#0B1730] p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
                Get Connected
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-[#F7FAFF] sm:text-4xl">
                Want To Know More?!
              </h2>
              <p className="mt-3 text-lg text-[#A9B8CC]">
                Reach Out To Us On{" "}
                <a
                  href={`mailto:${TILLU_CONTACT.email}`}
                  className="font-semibold text-[#48D8FF] hover:underline"
                >
                  {TILLU_CONTACT.email}
                </a>
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  href="/request-demo"
                  className="btn-primary-glow inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
                >
                  Experience Tillu
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href={`mailto:${TILLU_CONTACT.email}`}
                  className="btn-ghost-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white"
                >
                  <Mail className="h-4 w-4 text-[#48D8FF]" />
                  Email Us
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 lg:col-span-5">
              {[
                { label: "3D", icon: null },
                { label: "Video", icon: Video },
                { label: "Agenda", icon: Calendar },
                { label: "Alerts", icon: Bell },
                { label: "Booths", icon: Scan },
              ].map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.label}
                    className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border border-[#48D8FF]/30 bg-[#071426]/80 text-[#48D8FF] shadow-[0_0_24px_-10px_rgba(72,216,255,0.65)] transition duration-300 hover:-translate-y-1.5 hover:border-[#48D8FF] hover:shadow-[0_0_30px_-6px_rgba(72,216,255,0.9)]"
                  >
                    {Icon ? (
                      <Icon className="h-6 w-6" />
                    ) : (
                      <span className="font-mono text-lg font-bold text-[#F7FAFF]">
                        3D
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Solutions Walkthrough */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-20 px-5 sm:px-8">
          {EVENT_SOLUTIONS.map((solution, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <article
                key={solution.slug}
                id={solution.slug}
                className="scroll-mt-28 grid items-center gap-10 lg:grid-cols-12"
              >
                <div className={`lg:col-span-6 ${reverse ? "lg:order-2" : ""}`}>
                  <div className="glass-panel glass-panel-hover card-sheen group overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-2">
                    <ImageReveal
                      direction={reverse ? "right-to-left" : "left-to-right"}
                      className="relative aspect-[16/10] rounded-[1.5rem]"
                    >
                      <img
                        src={solution.image}
                        alt={solution.title}
                        className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/65 via-transparent to-transparent" />
                    </ImageReveal>
                  </div>
                </div>

                <Reveal
                  direction={reverse ? "left" : "right"}
                  distance={32}
                  className={`lg:col-span-6 ${reverse ? "lg:order-1" : ""}`}
                >
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
                    0{idx + 1} / {solution.metricLabel}: {solution.metricValue}
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl">
                    {solution.title}
                  </h2>
                  <p className="mt-2 font-serif text-xl italic text-cyan-200/90">
                    {solution.tagline}
                  </p>
                  <p className="mt-4 text-base leading-relaxed text-[#A9B8CC]">
                    {solution.description}
                  </p>
                  <ul className="mt-6 space-y-2.5">
                    {solution.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2.5 text-sm text-slate-200"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#48D8FF]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    <Link
                      href="/request-demo"
                      className="btn-primary-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
                    >
                      Request a Demo
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      {/* Filterable Directory */}
      <section className="relative border-t border-white/8 bg-[#071426] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#48D8FF]">
              Complete Feature Directory
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#F7FAFF] sm:text-4xl">
              Filter by Capability
            </h2>
          </div>
          <FeaturesExplorer />
        </div>
      </section>

      <CtaAndNewsletterSection />
    </>
  );
}
