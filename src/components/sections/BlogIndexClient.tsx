"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Clock, Search } from "lucide-react";
import { BLOG_POSTS } from "@/lib/content";
import { cn, formatDate } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Engagement",
  "Virtual Exhibitions",
  "Hybrid Strategy",
] as const;

const PAGE_SIZE = 3;

export function BlogIndexClient() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      const catMatch = category === "All" || post.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div>
      {/* Search & Category Bar */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Blog categories"
        >
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition",
                  active
                    ? "border-[#FFC400]/65 bg-[#FFC400] text-[#2A0557] shadow-[0_0_22px_-6px_rgba(255,196,0,0.75)]"
                    : "border-white/14 bg-[#0b1533]/75 text-slate-200 hover:border-[#48D8FF]/45 hover:text-white"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#48D8FF]" />
          <label htmlFor="blog-search" className="sr-only">
            Search articles
          </label>
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search articles..."
            className="w-full rounded-full border border-[#48D8FF]/25 bg-[#071426]/85 py-2.5 pr-4 pl-11 text-sm text-white placeholder:text-slate-400 transition focus:border-[#FFC400]/70 focus:outline-none"
          />
        </div>
      </div>

      {/* Results */}
      {paginated.length === 0 ? (
        <div className="glass-panel mt-12 rounded-3xl border-[#7772FF]/30 p-12 text-center">
          <p className="text-lg font-semibold text-white">No articles found</p>
          <p className="mt-2 text-sm text-[#A9B8CC]">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setPage(1);
            }}
            className="mt-6 rounded-full bg-[#FFC400] px-6 py-2.5 text-sm font-bold text-[#2A0557] transition hover:bg-[#ffd033]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {paginated.map((post, idx) => (
            <motion.article
              key={post.slug}
              initial={{
                opacity: 0,
                x: idx === 0 ? -28 : idx === 2 ? 28 : 0,
                y: idx === 1 ? 24 : 12,
              }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.52,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -6 }}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
              }}
              className="glass-panel glass-panel-hover card-sheen spotlight-surface group relative flex flex-col overflow-hidden rounded-3xl border-[#7772FF]/35 transition-[border-color,box-shadow] duration-300 hover:border-[#FFC400]/55 hover:shadow-[0_28px_72px_-24px_rgba(119,114,255,0.58)]"
            >
              {/* Crisp animated top accent bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 z-20 h-[2px] overflow-hidden"
              >
                <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#FFC400] to-transparent" />
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#06122c]"
              >
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/85 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 rounded-full border border-[#48D8FF]/35 bg-[#071426]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#48D8FF] backdrop-blur-md">
                  {post.category}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-3 text-xs text-[#A9B8CC]">
                  <time dateTime={post.publishedAt}>
                    {formatDate(post.publishedAt)}
                  </time>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#FFC400]" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold leading-snug tracking-[-0.015em] text-[#F7FAFF] transition group-hover:text-[#FFC400]">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#A9B8CC]">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-6">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFC400] transition hover:text-white"
                  >
                    Read article
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Blog pagination"
          className="mt-12 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-ghost-glass rounded-full px-5 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              aria-current={safePage === num ? "page" : undefined}
              className={cn(
                "h-9 w-9 rounded-full text-xs font-semibold transition",
                safePage === num
                  ? "bg-[#FFC400] text-[#2A0557] shadow-[0_0_20px_-6px_rgba(255,196,0,0.85)]"
                  : "border border-white/14 bg-white/[0.04] text-slate-200 hover:border-[#48D8FF]/45"
              )}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-ghost-glass rounded-full px-5 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
