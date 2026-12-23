"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Blog categories">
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
                    ? "border-cyan-300/60 bg-blue-600/30 text-white"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-400/30 hover:text-white"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
            className="w-full rounded-full border border-white/14 bg-[#040c21]/85 py-2.5 pr-4 pl-11 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Results */}
      {paginated.length === 0 ? (
        <div className="glass-panel mt-12 rounded-3xl p-12 text-center">
          <p className="text-lg font-semibold text-white">No articles found</p>
          <p className="mt-2 text-sm text-slate-400">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setPage(1);
            }}
            className="btn-ghost-glass mt-6 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {paginated.map((post) => (
            <article
              key={post.slug}
              className="glass-panel glass-panel-hover group flex flex-col overflow-hidden rounded-3xl"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden"
              >
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040b1f] via-transparent to-transparent" />
                <span className="absolute top-4 left-4 rounded-full border border-cyan-300/25 bg-[#020617]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200 backdrop-blur-md">
                  {post.category}
                </span>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <time dateTime={post.publishedAt}>
                    {formatDate(post.publishedAt)}
                  </time>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-cyan-300" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-semibold leading-snug text-white transition group-hover:text-cyan-200">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-6">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition hover:text-white"
                  >
                    Read article
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </article>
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
                  ? "bg-blue-600 text-white shadow-[0_0_20px_-6px_rgba(37,99,235,0.85)]"
                  : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/40"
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
