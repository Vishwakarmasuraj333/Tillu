"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";

const OFFICIAL_YOUTUBE_ID = "FkZXOwwthsQ";
const OFFICIAL_YOUTUBE_URL = `https://www.youtube.com/watch?v=${OFFICIAL_YOUTUBE_ID}`;

export function TilluVideoPlayer() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="glass-panel glass-panel-hover card-sheen group relative overflow-hidden rounded-[2rem] border-[#48D8FF]/28 p-2">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] bg-[#071426]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${OFFICIAL_YOUTUBE_ID}?autoplay=1&rel=0`}
            title="Tillu — Virtual Exhibition & Trade Show Platform"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <>
            <img
              src="/images/solution-virtual.jpg"
              alt="Tillu Virtual Exhibition and Trade Show Platform Walkthrough"
              className="img-cinematic h-full w-full object-cover group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/80 via-[#071426]/38 to-[#071426]/45" />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label="Play Tillu Virtual Exhibition & Trade Show Platform video"
                className="btn-primary-glow flex h-20 w-20 items-center justify-center rounded-full text-white transition hover:scale-110"
              >
                <Play className="ml-1 h-8 w-8 fill-white" />
              </button>
              <p className="mt-5 font-mono text-xs uppercase tracking-[0.18em] text-[#F7FAFF] sm:text-sm">
                TILLU — Virtual Exhibition &amp; Trade Show Platform
              </p>
              <a
                href={OFFICIAL_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#48D8FF] underline decoration-[#48D8FF]/40 underline-offset-4 transition hover:text-white"
              >
                Watch on YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
