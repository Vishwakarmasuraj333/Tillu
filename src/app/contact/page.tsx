import type { Metadata } from "next";
import { Globe2, Mail, MapPin, Phone, Smartphone } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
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
import { OFFICE_LOCATIONS, TILLU_CONTACT } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Event Technology To Elevate Any Experience. Reach Tillu at +44 (0) 23 8097 0305, hello@tillu.co.uk, or visit our offices in Basingstoke, Southampton and Thane, India.",
  alternates: { canonical: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <div className="bg-[#04091b] text-[#F7FAFF]">
      {/* Section 1: Hero + Event Format Highlight Strip matching official Contact page */}
      <section className="relative overflow-hidden bg-[#04091b] pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40">
        <AnimatedBackground variant="aurora" />
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_45%,black_25%,transparent_88%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <SectionEyebrow index="CONTACT" label="Get In Touch" />
            <HeroWordDrop
              as="h1"
              text="Event Technology To Elevate Any"
              accentWord="Experience"
              className="mt-6 text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] font-bold tracking-[-0.025em] text-[#F7FAFF]"
              delay={0.08}
            />
            <Reveal direction="up" delay={0.26}>
              <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-relaxed text-[#A9B8CC] sm:text-lg">
                Whether you&apos;re hosting events online, onsite or both, Tillu
                offers a customizable event platform and solutions to make your
                events awesome.
              </p>
            </Reveal>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Official transparent cutout PNG floating cleanly over soft ambient glow */}
            <div className="relative lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#287BFF]/24 via-[#7772FF]/26 to-[#48D8FF]/20 blur-2xl"
              />
              <ImageReveal
                direction="left-to-right"
                className="relative flex items-center justify-center rounded-[2rem]"
              >
                <img
                  src="/official/contact-hero.png"
                  alt="Tillu virtual and hybrid event platform"
                  className="w-full max-w-[560px] object-contain drop-shadow-[0_28px_56px_rgba(2,6,23,0.7)] transition-transform duration-700 hover:scale-[1.02]"
                />
              </ImageReveal>
            </div>

            <div className="grid gap-5 lg:col-span-6">
              <Reveal
                direction="right"
                className="glass-panel glass-panel-hover card-sheen spotlight-surface rounded-3xl border-[#7772FF]/35 p-7"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#48D8FF]/35 bg-[#48D8FF]/12 text-[#48D8FF]">
                    <Globe2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-[#F7FAFF]">
                      Virtual Events
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#A9B8CC]">
                      Immerse your global audience in highly interactive Tillu
                      virtual events. Featuring best-in-class networking,
                      engagement and 5-star customer service!
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal
                direction="right"
                delay={0.1}
                className="glass-panel glass-panel-hover card-sheen spotlight-surface rounded-3xl border-[#FFC400]/30 p-7"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#FFC400]/45 bg-[#FFC400]/12 text-[#FFC400]">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-[#F7FAFF]">
                      Hybrid Events
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#A9B8CC]">
                      Create seamless cross-channel experiences for onsite and
                      online attendees through Tillu&apos;s mobile event app and
                      hybrid event platform.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Contact Us Form & Direct Channels + Location Map */}
      <section className="relative overflow-hidden border-t border-white/8 bg-[#050819] py-20 sm:py-24">
        <AnimatedBackground variant="interactive" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-white/10"
        >
          <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <WordReveal
              as="h2"
              from="top"
              text="Contact Us"
              className="text-[clamp(2rem,3.8vw,3rem)] font-bold tracking-[-0.02em] text-[#F7FAFF]"
            />
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Contact Form */}
            <Reveal direction="left" className="lg:col-span-7">
              <div className="glass-panel card-sheen relative overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-7 sm:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-[2px] overflow-hidden"
                >
                  <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#FFC400] to-transparent" />
                </div>
                <p className="mb-6 text-sm text-[#A9B8CC]">
                  Submit your enquiry below. All fields are validated and stored
                  securely server-side with anti-spam protection.
                </p>
                <ContactForm source="contact_page" />
              </div>
            </Reveal>

            {/* Royal Purple/Navy Contact Info Card matching screenshot right column */}
            <Reveal direction="right" className="lg:col-span-5">
              <div className="glass-panel h-full space-y-6 rounded-[2rem] border-[#7772FF]/35 bg-gradient-to-br from-[#2A0557]/75 via-[#181146]/88 to-[#0b1730]/95 p-7 shadow-[0_28px_72px_-26px_rgba(119,114,255,0.52)] sm:p-9">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FFC400]/45 bg-[#FFC400]/15 text-[#FFC400]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A9B8CC]">
                      Give us a call
                    </p>
                    <a
                      href={TILLU_CONTACT.phoneHref}
                      className="mt-1 block text-base font-bold text-[#F7FAFF] transition hover:text-[#FFC400]"
                    >
                      {TILLU_CONTACT.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 border-t border-white/10 pt-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FFC400]/45 bg-[#FFC400]/15 text-[#FFC400]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A9B8CC]">
                      Send us an email
                    </p>
                    <a
                      href={`mailto:${TILLU_CONTACT.email}`}
                      className="mt-1 block text-base font-bold text-[#F7FAFF] transition hover:text-[#FFC400]"
                    >
                      {TILLU_CONTACT.email}
                    </a>
                  </div>
                </div>

                {OFFICE_LOCATIONS.map((office) => {
                  const mapHref =
                    office.id === "india"
                      ? "https://goo.gl/maps/mffySKDxLnHp219M6"
                      : "https://goo.gl/maps/UYigXwhnWby8WeWf7";
                  return (
                    <div
                      key={office.id}
                      className="flex items-start gap-4 border-t border-white/10 pt-5"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#48D8FF]/35 bg-[#48D8FF]/12 text-[#48D8FF]">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#48D8FF]">
                          {office.region} — {office.city}
                        </p>
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 block space-y-0.5 text-sm leading-relaxed text-[#A9B8CC] transition hover:text-white"
                        >
                          {office.address.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>

          {/* Embedded Location Map */}
          <Reveal direction="up" className="mt-14">
            <div className="glass-panel overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-2">
              <div className="relative h-[320px] w-full overflow-hidden rounded-[1.5rem] bg-[#071426]">
                <iframe
                  title="Tillu UK Offices — Basingstoke & Southampton"
                  aria-label="Slington House, Basingstoke, RG24 8PH and Cumberland House, Southampton, SO15 2BG"
                  src="https://maps.google.com/maps?q=Cumberland%20House%2C%20Southampton%2C%20SO15%202BG&t=m&z=11&output=embed&iwloc=near"
                  className="h-full w-full border-0 opacity-90 [filter:invert(92%)_hue-rotate(185deg)_contrast(0.95)_brightness(0.88)]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection theme="dark" />
    </div>
  );
}
