"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";

const OFFICIAL_YOUTUBE_ID = "-qXNG-DwYjI";
const OFFICIAL_YOUTUBE_URL = `https://www.youtube.com/watch?v=${OFFICIAL_YOUTUBE_ID}`;

export function TilluVideoPlayer() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="glass-panel group relative overflow-hidden rounded-2xl border-[#48D8FF]/35 p-2 shadow-[0_30px_90px_-28px_rgba(40,123,255,0.65)] sm:rounded-3xl sm:p-2.5">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#071426] sm:rounded-2xl">
        {playing ? (
          <iframe
            src={`https://www.youtube.com/embed/${OFFICIAL_YOUTUBE_ID}?autoplay=1&rel=0&controls=1&modestbranding=0&playsinline=1`}
            title="TILLU - VIRTUAL EXHIBITION & TRADE SHOW PLATFORM"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        ) : (
          <>
            <img
              src="/official/yt-sddefault.jpg"
              alt="TILLU - Virtual Exhibition & Trade Show Platform"
              className="h-full w-full scale-[1.06] object-cover transition-transform duration-700 group-hover:scale-[1.1]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/45" />

            {/* Top video title strip matching YouTube embed look */}
            <div className="absolute top-3 right-4 left-4 flex items-center gap-2.5 text-left sm:top-4 sm:left-5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/95 text-[11px] font-bold text-[#2A0557] shadow">
                T
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white drop-shadow sm:text-sm">
                  TILLU - VIRTUAL EXHIBITION &amp; TRADE SHOW PLATFORM
                </p>
                <p className="truncate text-[11px] text-white/85">
                  Geecon Global Limited
                </p>
              </div>
            </div>

            {/* Centered crisp YouTube-style play button */}
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label="Play TILLU - Virtual Exhibition & Trade Show Platform video"
                className="flex h-16 w-20 items-center justify-center rounded-2xl bg-[#FF0000] text-white shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition duration-300 hover:scale-110 hover:bg-[#e60000] sm:h-[68px] sm:w-[96px]"
              >
                <Play className="ml-1 h-8 w-8 fill-white sm:h-9 sm:w-9" />
              </button>
            </div>

            {/* Watch on YouTube badge */}
            <a
              href={OFFICIAL_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-black/75 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm transition hover:bg-black/90 sm:right-4 sm:bottom-4 sm:text-xs"
            >
              Watch on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </>
        )}
      </div>
    </div>
  );
}
