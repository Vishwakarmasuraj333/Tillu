import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { TILLU_CONTACT } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy overview for Tillu event technology platform.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        index="LEGAL"
        eyebrow="Data Protection"
        title="Privacy"
        accentWord="Policy"
        description="How Tillu collects, protects and handles enquiry and event registration data."
      />
      <section className="mx-auto max-w-4xl space-y-8 px-5 py-20 text-sm leading-[1.85] text-slate-300 sm:px-8">
        <div className="glass-panel rounded-3xl p-8 space-y-5">
          <h2 className="text-xl font-semibold text-white">1. Information We Collect</h2>
          <p>
            When you submit a contact enquiry, demo request or newsletter signup
            on this website, we collect the information you voluntarily provide
            (such as name, business email, company, phone number and event
            requirements) solely to respond to your request.
          </p>
          <h2 className="text-xl font-semibold text-white">2. How We Use Information</h2>
          <p>
            Submitted details are used to schedule product demonstrations, answer
            technical or pricing questions, and send requested updates. We do not
            sell personal information to third parties.
          </p>
          <h2 className="text-xl font-semibold text-white">3. Security &amp; Retention</h2>
          <p>
            We apply reasonable technical and organizational safeguards including
            server-side input validation, rate limiting, hashed IP metadata and
            controlled access to stored enquiries.
          </p>
          <h2 className="text-xl font-semibold text-white">4. Contact</h2>
          <p>
            For data protection questions or removal requests, please contact{" "}
            <a href={`mailto:${TILLU_CONTACT.email}`} className="text-cyan-300 hover:underline">
              {TILLU_CONTACT.email}
            </a>{" "}
            or write to {TILLU_CONTACT.primaryAddress}.
          </p>
        </div>
      </section>
    </>
  );
}
