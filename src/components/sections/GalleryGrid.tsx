"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BentoItem {
  id: string;
  title: string;
  category: "Virtual Venues" | "Hybrid" | "Exhibition" | "Broadcast";
  image: string;
  caption: string;
}

// Exact 8-photo bento collage matching official tillu.co.uk/gallery/ screenshot
const BENTO_GALLERY: BentoItem[] = [
  {
    id: "auditorium-tillu",
    title: "TillU Main Auditorium",
    category: "Virtual Venues",
    image: "/official/gallery-banner.png",
    caption: "Branded keynote stage with wide-format LED screens and live audience seating.",
  },
  {
    id: "grand-lobby",
    title: "Grand Ballroom Lobby",
    category: "Virtual Venues",
    image: "/official/venue-lobby.png",
    caption: "Architectural virtual atrium connecting Exhibition Hall, Business Centre and Lounge.",
  },
  {
    id: "single-stand",
    title: "Interactive Exhibitor Stand",
    category: "Exhibition",
    image: "/official/venue-single-stand.png",
    caption: "Branded booth featuring brochures, video spots and live representative chat.",
  },
  {
    id: "reboot-rebound",
    title: "REBOOT & REBOUND Atrium",
    category: "Hybrid",
    image: "/official/gallery-lobby.jpg",
    caption: "Custom flagship virtual environment featuring Social Wall, Photobooth and Product Galleries.",
  },
  {
    id: "exhibit-hall",
    title: "Multi-Booth Exhibit Hall",
    category: "Exhibition",
    image: "/official/venue-exhibit-hall.png",
    caption: "High-capacity exhibition aisle engineered for product discovery and lead capture.",
  },
  {
    id: "streamy-future",
    title: "The Future Virtual Lobby",
    category: "Virtual Venues",
    image: "/official/gallery-streamy-lobby.jpg",
    caption: "Bold dark-mode conference atrium with directional access to Auditorium and Lounge.",
  },
  {
    id: "sponsor-room",
    title: "Digital Day Sponsor Room",
    category: "Broadcast",
    image: "/official/gallery-sponsor-room.png",
    caption: "Dedicated partner stage highlighting branded campaigns and interactive calls to action.",
  },
  {
    id: "digital-day-stage",
    title: "Digital Day Live Keynote",
    category: "Broadcast",
    image: "/official/gallery-auditorium.png",
    caption: "High-impact live stream stage built for remote speaker broadcasts and Q&A.",
  },
];

const CATEGORIES = ["All", "Virtual Venues", "Exhibition", "Hybrid", "Broadcast"] as const;

export function GalleryGrid() {
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const items =
    activeCategory === "All"
      ? BENTO_GALLERY
      : BENTO_GALLERY.filter((i) => i.category === activeCategory);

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

  const renderCard = (
    item: BentoItem,
    idx: number,
    className?: string,
    aspectClass = "aspect-[16/10]"
  ) => (
    <motion.button
      key={item.id}
      type="button"
      onClick={() => setLightboxIndex(idx)}
      initial={{
        opacity: 0,
        x: idx % 3 === 0 ? -24 : idx % 3 === 2 ? 24 : 0,
        y: idx % 3 === 1 ? 22 : 10,
      }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.48, delay: Math.min(idx * 0.05, 0.24), ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={cn(
        "glass-panel glass-panel-hover card-sheen group relative flex flex-col overflow-hidden rounded-3xl border-[#48D8FF]/22 text-left transition-[border-color,box-shadow] duration-300 hover:border-[#FFC400]/55 hover:shadow-[0_24px_60px_-20px_rgba(119,114,255,0.55)]",
        className
      )}
    >
      <div className={cn("relative w-full flex-1 overflow-hidden bg-[#06122c]", aspectClass)}>
        <img
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04091b]/90 via-[#04091b]/18 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />

        <div className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#04091b]/70 text-white backdrop-blur-md transition duration-300 group-hover:border-[#FFC400] group-hover:bg-[#FFC400] group-hover:text-[#2A0557]">
          <Expand className="h-4 w-4" />
        </div>

        <span className="absolute top-3.5 left-3.5 rounded-full border border-[#48D8FF]/35 bg-[#04091b]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#48D8FF] backdrop-blur-md">
          {item.category}
        </span>

        <div className="absolute right-4 bottom-4 left-4">
          <h3 className="text-base font-semibold text-white sm:text-lg">
            {item.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-white/80 sm:text-[13px]">
            {item.caption}
          </p>
        </div>
      </div>
    </motion.button>
  );

  return (
    <div>
      {/* Unified Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter gallery by category"
        className="mb-10 flex flex-wrap justify-center gap-2.5"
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
                "relative rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition sm:text-[12.5px]",
                selected
                  ? "border-[#FFC400]/65 bg-[#FFC400] text-[#2A0557] shadow-[0_0_24px_-6px_rgba(255,196,0,0.75)]"
                  : "border-white/14 bg-[#0b1533]/70 text-slate-200 hover:border-[#48D8FF]/45 hover:text-white"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Exact Official Bento Collage when "All" selected; responsive grid when filtered */}
      {activeCategory === "All" ? (
        <div className="space-y-5">
          {/* Row 1: 3 Equal Columns */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {renderCard(BENTO_GALLERY[0], 0)}
            {renderCard(BENTO_GALLERY[1], 1)}
            {renderCard(BENTO_GALLERY[2], 2, "sm:col-span-2 lg:col-span-1")}
          </div>

          {/* Row 2: Large 2x2 Featured Atrium Left + 2 Stacked Right */}
          <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
            {renderCard(
              BENTO_GALLERY[3],
              3,
              "lg:col-span-2 lg:row-span-2",
              "aspect-[4/3] lg:aspect-auto lg:min-h-[430px]"
            )}
            {renderCard(BENTO_GALLERY[4], 4, "", "aspect-[16/10] lg:h-full")}
            {renderCard(BENTO_GALLERY[5], 5, "", "aspect-[16/10] lg:h-full")}
          </div>

          {/* Row 3: 2 Balanced Showcase Broadcast Cards */}
          <div className="grid gap-5 sm:grid-cols-2">
            {renderCard(BENTO_GALLERY[6], 6)}
            {renderCard(BENTO_GALLERY[7], 7)}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => renderCard(item, idx))}
        </div>
      )}

      {/* Accessible Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && items[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={items[lightboxIndex].title}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#04091b]/95 p-4 backdrop-blur-xl sm:p-8"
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
                className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-[#FFC400] hover:text-[#FFC400]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="glass-panel overflow-hidden rounded-3xl border-[#7772FF]/35">
                <div className="relative aspect-[16/9] w-full bg-[#020617]">
                  <img
                    src={items[lightboxIndex].image}
                    alt={items[lightboxIndex].title}
                    className="h-full w-full object-contain"
                  />
                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous image"
                        className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#04091b]/80 text-white backdrop-blur-md transition hover:border-[#FFC400] hover:text-[#FFC400]"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next image"
                        className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#04091b]/80 text-white backdrop-blur-md transition hover:border-[#FFC400] hover:text-[#FFC400]"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFC400]">
                      {items[lightboxIndex].category} · {lightboxIndex + 1} / {items.length}
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-white">
                      {items[lightboxIndex].title}
                    </h3>
                    <p className="mt-1 text-sm text-[#A9B8CC]">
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
