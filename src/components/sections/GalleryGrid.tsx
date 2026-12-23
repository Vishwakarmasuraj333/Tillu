"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { GALLERY_ITEMS } from "@/lib/content";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Virtual Venues",
  "Hybrid",
  "Exhibition",
  "Networking",
  "Broadcast",
] as const;

export function GalleryGrid() {
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const items =
    activeCategory === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((i) => i.category === activeCategory);

  const closeLightbox = () => setLightboxIndex(null);
  const goPrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + items.length) % items.length);
  };
  const goNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % items.length);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft")
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + items.length) % items.length
        );
      if (e.key === "ArrowRight")
        setLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % items.length
        );
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, items.length]);

  return (
    <div>
      {/* Category Filters */}
      <div
        role="tablist"
        aria-label="Filter gallery by category"
        className="flex flex-wrap justify-center gap-2.5"
      >
        {CATEGORIES.map((category) => {
          const selected = category === activeCategory;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setActiveCategory(category);
                setLightboxIndex(null);
              }}
              className={cn(
                "rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition sm:text-[13px]",
                selected
                  ? "border-cyan-300/60 bg-blue-600/30 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.65)]"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-400/30 hover:text-white"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <motion.button
            layout
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel glass-panel-hover card-sheen group relative overflow-hidden rounded-3xl text-left"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                className="img-cinematic h-full w-full object-cover group-hover:scale-108"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/25 to-transparent" />
              <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#020617]/65 text-white opacity-80 backdrop-blur-md transition group-hover:border-cyan-300/60 group-hover:text-cyan-300 group-hover:opacity-100">
                <Expand className="h-4 w-4" />
              </div>
              <span className="absolute top-4 left-4 rounded-full border border-cyan-300/25 bg-[#020617]/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200 backdrop-blur-md">
                {item.category}
              </span>
            </div>

            <div className="p-5">
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                {item.caption}
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Accessible Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && items[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={items[lightboxIndex].title}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#020617]/95 p-4 backdrop-blur-xl sm:p-8"
            onClick={closeLightbox}
          >
            <div
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close image preview"
                className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-cyan-300/60 hover:text-cyan-300"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="glass-panel overflow-hidden rounded-3xl border-cyan-400/25">
                <div className="relative aspect-[16/9] w-full bg-[#01040e]">
                  <img
                    src={items[lightboxIndex].image}
                    alt={items[lightboxIndex].title}
                    className="h-full w-full object-cover"
                  />
                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous image"
                        className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#020617]/75 text-white backdrop-blur-md transition hover:border-cyan-300/60 hover:text-cyan-300"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next image"
                        className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#020617]/75 text-white backdrop-blur-md transition hover:border-cyan-300/60 hover:text-cyan-300"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-300">
                      {items[lightboxIndex].category} · {lightboxIndex + 1} / {items.length}
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-white">
                      {items[lightboxIndex].title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      {items[lightboxIndex].caption}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
