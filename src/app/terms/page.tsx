import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { TILLU_CONTACT } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use governing the Tillu website and event platform.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        index="LEGAL"
        eyebrow="Platform Terms"
        title="Terms of"
        accentWord="Use"
        description="General conditions governing access to the Tillu website and platform information."
      />
      <section className="mx-auto max-w-4xl space-y-8 px-5 py-20 text-sm leading-[1.85] text-slate-300 sm:px-8">
        <div className="glass-panel rounded-3xl p-8 space-y-5">
          <h2 className="text-xl font-semibold text-white">1. Website Content</h2>
          <p>
            All copy, visual concepts and platform descriptions on this website
            are provided for general informational purposes. Commercial event
            agreements, SLAs and licensing terms are finalized directly between
            Tillu and the contracting organization.
          </p>
          <h2 className="text-xl font-semibold text-white">2. Pricing &amp; Configurations</h2>
          <p>
            Published tier figures reflect Hosted by Tillu plans (£99, £199 and
            £299 per stand per month) and Self Managed V1.0 one-time licensing
            (£10,000, £20,000 and £30,000) and remain subject to formal quotation
            based on event scale, customizations and support requirements.
          </p>
          <h2 className="text-xl font-semibold text-white">3. Acceptable Use</h2>
          <p>
            You agree not to submit unlawful, automated spam or misleading
            enquiries, nor attempt to disrupt the availability or security of
            this website or its API endpoints.
          </p>
          <h2 className="text-xl font-semibold text-white">4. Questions</h2>
          <p>
            Questions regarding these terms may be directed to{" "}
            <a href={`mailto:${TILLU_CONTACT.email}`} className="text-cyan-300 hover:underline">
              {TILLU_CONTACT.email}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
