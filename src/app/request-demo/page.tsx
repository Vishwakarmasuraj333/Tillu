import type { Metadata } from "next";
import { CheckCircle2, Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/sections/PageHeader";
import { DemoRequestForm } from "@/components/forms/DemoRequestForm";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { TILLU_CONTACT } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Request a Demo",
  description:
    "Schedule a tailored walkthrough of Tillu's hybrid, in-person and virtual event platform with our event specialists.",
  alternates: { canonical: `${SITE_URL}/request-demo` },
};

const EXPECTATIONS = [
  "Live walkthrough of Lobby, Exhibit Hall, Auditorium & Single Stand environments",
  "Review of polls, Q&A, Flyzoo chat, Zoom links & Calendly matchmaking",
  "Guidance on Standard, Essential, Enterprise or custom event configurations",
  "Overview of visitor, brochure download, booth user & meeting reports",
];

export default function RequestDemoPage() {
  return (
    <>
      <PageHeader
        index="DEMO REQUEST"
        eyebrow="Guided Walkthrough"
        title="See Tillu in"
        accentWord="Action"
        description="Share your event format, audience capacity and goals so our team can tailor a live demonstration around your exact event blueprint."
      />

      <section className="relative overflow-hidden py-20 sm:py-28">
        <AnimatedBackground variant="interactive" />
        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left summary panel */}
          <div className="space-y-6 lg:col-span-4">
            <div className="glass-panel glass-panel-hover card-sheen rounded-3xl p-7">
              <h2 className="text-lg font-semibold text-white">
                What We&apos;ll Cover
              </h2>
              <ul className="mt-5 space-y-3.5">
                {EXPECTATIONS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-3xl p-7">
              <h2 className="text-lg font-semibold text-white">
                Prefer Direct Contact?
              </h2>
              <div className="mt-4 space-y-3 text-sm">
                <a
                  href={`mailto:${TILLU_CONTACT.email}`}
                  className="flex items-center gap-2.5 text-slate-300 transition hover:text-cyan-300"
                >
                  <Mail className="h-4 w-4 text-cyan-300" />
                  {TILLU_CONTACT.email}
                </a>
                <a
                  href={TILLU_CONTACT.phoneHref}
                  className="flex items-center gap-2.5 text-slate-300 transition hover:text-cyan-300"
                >
                  <Phone className="h-4 w-4 text-cyan-300" />
                  {TILLU_CONTACT.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Right demo form */}
          <div className="lg:col-span-8">
            <div className="glass-panel rounded-[2rem] border-cyan-400/24 p-7 sm:p-10">
              <h2 className="text-2xl font-semibold text-white">
                Request Your Tailored Demo
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                All required fields are validated server-side and persisted
                securely with a unique tracking reference ID.
              </p>
              <div className="mt-8">
                <DemoRequestForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
