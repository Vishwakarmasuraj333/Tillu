import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { BLOG_POSTS } from "@/lib/content";
import { SITE_URL, formatDate } from "@/lib/utils";
import { CtaAndNewsletterSection } from "@/components/sections/CtaAndNewsletterSection";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `${SITE_URL}/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      images: [{ url: post.coverImage, alt: post.title }],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <article className="relative pt-32 pb-20 sm:pt-40 sm:pb-24">
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-blue-600/18 blur-[130px]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 font-mono uppercase tracking-[0.14em] text-cyan-200">
              {post.category}
            </span>
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-cyan-300" />
              {post.readTime}
            </span>
          </div>

          <h1 className="mt-6 text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-white">
            {post.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-slate-300">
            {post.excerpt}
          </p>

          <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5 text-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-300/30 bg-blue-600/25 font-semibold text-cyan-200">
              T
            </div>
            <div>
              <p className="font-semibold text-white">{post.author.name}</p>
              <p className="text-xs text-slate-400">{post.author.role}</p>
            </div>
          </div>

          {/* Cover image */}
          <div className="glass-panel card-sheen group mt-10 overflow-hidden rounded-[2rem] border-cyan-400/24 p-2">
            <div className="aspect-[16/9] overflow-hidden rounded-[1.5rem]">
              <img
                src={post.coverImage}
                alt={post.title}
                className="img-cinematic h-full w-full object-cover group-hover:scale-105"
              />
            </div>
          </div>

          {/* Body sections */}
          <div className="mt-12 space-y-10">
            {post.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p) => (
                  <p
                    key={p}
                    className="text-base leading-[1.8] text-slate-300"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.025] p-6">
                    {section.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-200"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Tags */}
          <div className="mt-12 flex flex-wrap gap-2 border-t border-white/10 pt-8">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 text-xs text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Related reading */}
          <div className="mt-16 border-t border-white/10 pt-12">
            <h2 className="text-xl font-semibold text-white">Continue Reading</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="glass-panel glass-panel-hover group flex flex-col rounded-2xl p-6"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-300">
                    {item.category}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-white group-hover:text-cyan-200">
                    {item.title}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                    Read article
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>

      <CtaAndNewsletterSection />
    </>
  );
}
