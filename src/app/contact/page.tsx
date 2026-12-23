import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { ImageReveal, Reveal } from "@/components/animations/Reveal";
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
    <>
      <PageHeader
        index="CONTACT"
        eyebrow="Get In Touch"
        title="Event Technology To Elevate Any"
        accentWord="Experience"
        description="Whether you're hosting events online, onsite or both, Tillu offers a customizable event platform and solutions to make your events awesome."
      />

      {/* Event Format Highlight Strip matching verified Contact page */}
      <section className="relative overflow-hidden pt-20 pb-10">
        <AnimatedBackground variant="particles" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="glass-panel glass-panel-hover card-sheen group overflow-hidden rounded-[2rem] border-[#48D8FF]/25 p-2">
              <ImageReveal
                direction="left-to-right"
                className="aspect-[16/10] rounded-[1.5rem]"
              >
                <img
                  src="/images/solution-virtual.jpg"
                  alt="Tillu virtual and hybrid event platform"
                  className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                />
              </ImageReveal>
            </div>
          </div>
          <div className="grid gap-5 lg:col-span-6">
            <Reveal direction="right" className="glass-panel glass-panel-hover card-sheen rounded-3xl p-7">
              <h2 className="text-xl font-semibold text-[#F7FAFF]">
                Virtual Events
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A9B8CC]">
                Immerse your global audience in highly interactive Tillu virtual
                events featuring best-in-class networking, engagement and
                dedicated customer support.
              </p>
            </Reveal>
            <Reveal
              direction="right"
              delay={0.1}
              className="glass-panel glass-panel-hover card-sheen rounded-3xl p-7"
            >
              <h2 className="text-xl font-semibold text-[#F7FAFF]">
                Hybrid Events
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A9B8CC]">
                Create seamless cross-channel experiences for onsite and online
                attendees through Tillu&apos;s mobile event app and hybrid event
                platform.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Contact Form & Direct Channels */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <AnimatedBackground variant="interactive" />
        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="glass-panel card-sheen rounded-[2rem] border-[#48D8FF]/24 p-7 sm:p-10">
              <h2 className="text-2xl font-semibold text-[#F7FAFF]">
                Contact Us
              </h2>
              <p className="mt-2 text-sm text-[#A9B8CC]">
                Submit your enquiry below. All fields are validated and stored
                securely server-side with anti-spam protection.
              </p>
              <div className="mt-7">
                <ContactForm source="contact_page" />
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="glass-panel rounded-3xl border-[#48D8FF]/20 p-7 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A9B8CC]">
                    Give us a call
                  </p>
                  <a
                    href={TILLU_CONTACT.phoneHref}
                    className="mt-1 block text-base font-semibold text-[#F7FAFF] transition hover:text-[#48D8FF]"
                  >
                    {TILLU_CONTACT.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A9B8CC]">
                    Send us an email
                  </p>
                  <a
                    href={`mailto:${TILLU_CONTACT.email}`}
                    className="mt-1 block text-base font-semibold text-[#F7FAFF] transition hover:text-[#48D8FF]"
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
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#48D8FF]">
                        {office.region} — {office.city}
                      </p>
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block space-y-0.5 text-sm leading-relaxed text-[#A9B8CC] transition hover:text-[#48D8FF]"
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
          </div>
        </div>

        {/* Embedded Location Map from verified Tillu Contact page */}
        <div className="mx-auto mt-14 max-w-7xl px-5 sm:px-8">
          <div className="glass-panel overflow-hidden rounded-[2rem] border-[#48D8FF]/22 p-2">
            <div className="relative h-[320px] w-full overflow-hidden rounded-[1.5rem] bg-[#071426]">
              <iframe
                title="Tillu UK Offices — Basingstoke & Southampton"
                aria-label="Slington House, Basingstoke, RG24 8PH and Cumberland House, Southampton, SO15 2BG"
                src="https://maps.google.com/maps?q=Cumberland%20House%2C%20Southampton%2C%20SO15%202BG&t=m&z=11&output=embed&iwloc=near"
                className="h-full w-full border-0 opacity-85 [filter:invert(92%)_hue-rotate(185deg)_contrast(0.95)_brightness(0.88)]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      <TestimonialSection />
      <CtaAndNewsletterSection />
    </>
  );
}
