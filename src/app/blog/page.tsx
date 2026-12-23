import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/PageHeader";
import { BlogIndexClient } from "@/components/sections/BlogIndexClient";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog & Event Insights",
  description:
    "Read guides and insights on hosting engaging online events, virtual exhibitions in London, hybrid trade show strategy and B2B matchmaking.",
  alternates: { canonical: `${SITE_URL}/blog` },
};

export default function BlogPage() {
  return (
    <>
      <PageHeader
        index="BLOG"
        eyebrow="Insights & Guides"
        title="Ideas Shaping Modern"
        accentWord="Events"
        description="Practical playbooks, industry observations and execution tips from the Tillu team covering virtual exhibitions, hybrid trade shows and audience engagement."
      />

      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <BlogIndexClient />
        </div>
      </section>

      <CtaAndNewsletterSection />
    </>
  );
}
