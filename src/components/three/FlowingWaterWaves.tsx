"use client";

import { useId } from "react";

export function FlowingWaterWaves({
  subtle = false,
  withTopRipple = true,
  className = "",
}: {
  subtle?: boolean;
  withTopRipple?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const g1 = `wave1-${uid}`;
  const g2 = `wave2-${uid}`;
  const g3 = `wave3-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Back slow deep wave */}
      <div
        className={
          subtle
            ? "animate-wave-swell absolute inset-x-0 bottom-0 h-[55%] opacity-40"
            : "animate-wave-swell absolute inset-x-0 bottom-0 h-[72%] opacity-90"
        }
      >
        <svg
          className="animate-wave-slow absolute bottom-0 left-0 h-full w-[200%]"
          viewBox="0 0 2880 260"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id={g1} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#287BFF" stopOpacity={subtle ? "0.18" : "0.34"} />
              <stop offset="50%" stopColor="#7772FF" stopOpacity={subtle ? "0.22" : "0.42"} />
              <stop offset="100%" stopColor="#48D8FF" stopOpacity={subtle ? "0.16" : "0.3"} />
            </linearGradient>
          </defs>
          <path
            d="M0,120 C240,40 480,200 720,120 C960,40 1200,200 1440,120 C1680,40 1920,200 2160,120 C2400,40 2640,200 2880,120 L2880,260 L0,260 Z"
            fill={`url(#${g1})`}
          />
        </svg>
      </div>

      {/* Mid counter-flowing translucent liquid wave */}
      <div
        className={
          subtle
            ? "absolute inset-x-0 bottom-0 h-[44%] opacity-35"
            : "absolute inset-x-0 bottom-0 h-[58%] opacity-85"
        }
      >
        <svg
          className="animate-wave-mid absolute bottom-0 left-0 h-full w-[200%]"
          viewBox="0 0 2880 240"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id={g2} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#48D8FF" stopOpacity={subtle ? "0.18" : "0.32"} />
              <stop offset="55%" stopColor="#287BFF" stopOpacity={subtle ? "0.24" : "0.46"} />
              <stop offset="100%" stopColor="#5B21B6" stopOpacity={subtle ? "0.2" : "0.38"} />
            </linearGradient>
          </defs>
          <path
            d="M0,110 C220,190 500,30 720,110 C940,190 1220,30 1440,110 C1660,190 1940,30 2160,110 C2380,190 2660,30 2880,110 L2880,240 L0,240 Z"
            fill={`url(#${g2})`}
          />
        </svg>
      </div>

      {/* Front luminous cyan crest wave (C1-continuous seamless loop) */}
      <div
        className={
          subtle
            ? "absolute inset-x-0 bottom-0 h-[34%] opacity-35"
            : "absolute inset-x-0 bottom-0 h-[44%] opacity-90"
        }
      >
        <svg
          className="animate-wave-fast absolute bottom-0 left-0 h-full w-[200%]"
          viewBox="0 0 2880 200"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id={g3} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#48D8FF" stopOpacity={subtle ? "0.22" : "0.38"} />
              <stop offset="45%" stopColor="#287BFF" stopOpacity={subtle ? "0.16" : "0.32"} />
              <stop offset="100%" stopColor="#170838" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d="M0,90 C180,32 360,148 540,90 C720,32 900,148 1080,90 C1200,52 1320,52 1440,90 C1620,32 1800,148 1980,90 C2160,32 2340,148 2520,90 C2640,52 2760,52 2880,90 L2880,200 L0,200 Z"
            fill={`url(#${g3})`}
          />
          <path
            d="M0,90 C180,32 360,148 540,90 C720,32 900,148 1080,90 C1200,52 1320,52 1440,90 C1620,32 1800,148 1980,90 C2160,32 2340,148 2520,90 C2640,52 2760,52 2880,90"
            stroke="#48D8FF"
            strokeOpacity={subtle ? "0.28" : "0.55"}
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Subtle inverted top ripple for full aquatic depth */}
      {!subtle && withTopRipple && (
        <div className="absolute inset-x-0 top-0 h-[38%] rotate-180 opacity-45">
          <svg
            className="animate-wave-slow absolute bottom-0 left-0 h-full w-[200%]"
            viewBox="0 0 2880 180"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0,96 C240,36 480,156 720,96 C960,36 1200,156 1440,96 C1680,36 1920,156 2160,96 C2400,36 2640,156 2880,96 L2880,180 L0,180 Z"
              fill="#48D8FF"
              fillOpacity="0.14"
            />
            <path
              d="M0,96 C240,36 480,156 720,96 C960,36 1200,156 1440,96 C1680,36 1920,156 2160,96 C2400,36 2640,156 2880,96"
              stroke="#6CE5FF"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
