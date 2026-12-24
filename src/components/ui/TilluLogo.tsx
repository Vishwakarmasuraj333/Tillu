"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface TilluLogoProps {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
}

export function TilluLogo({
  className,
  showWordmark = true,
  tone = "dark",
}: TilluLogoProps) {
  const isLight = tone === "light";
  const uid = useId().replace(/:/g, "");
  const frameGradId = `tilluFrame-${uid}`;
  const glassFillId = `tilluGlass-${uid}`;
  const sheenGradId = `tilluSheen-${uid}`;
  const uGradId = `tilluU-${uid}`;
  const frameClipId = `tilluClip-${uid}`;
  const goldGlowId = `tilluGoldGlow-${uid}`;

  return (
    <span
      className={cn(
        "group relative inline-flex items-center gap-2.5 select-none",
        className
      )}
    >
      {/* Luminous 3D perspective stage-frame emblem */}
      <span className="relative inline-flex shrink-0 items-center justify-center">
        {/* Soft volumetric halo behind the emblem */}
        <span
          aria-hidden="true"
          className="animate-logo-aura pointer-events-none absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(72,216,255,0.42)_0%,rgba(139,92,246,0.28)_48%,transparent_76%)] blur-[7px] transition-opacity duration-300 group-hover:opacity-100"
        />

        <svg
          width="42"
          height="32"
          viewBox="0 0 42 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative h-7.5 w-auto shrink-0 drop-shadow-[0_0_14px_rgba(72,216,255,0.58)] transition-transform duration-300 ease-out group-hover:scale-105 group-hover:drop-shadow-[0_0_20px_rgba(72,216,255,0.85)] sm:h-8.5"
        >
          <defs>
            <linearGradient
              id={frameGradId}
              x1="2"
              y1="3"
              x2="40"
              y2="29"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#6CE5FF" />
              <stop offset="38%" stopColor="#287BFF" />
              <stop offset="72%" stopColor="#9B6CFF" />
              <stop offset="100%" stopColor="#48D8FF" />
            </linearGradient>

            <linearGradient
              id={glassFillId}
              x1="4"
              y1="6"
              x2="38"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#48D8FF" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#287BFF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.34" />
            </linearGradient>

            <linearGradient
              id={sheenGradId}
              x1="0"
              y1="0"
              x2="14"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <radialGradient id={goldGlowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF6B8" stopOpacity="1" />
              <stop offset="45%" stopColor="#FFC400" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFC400" stopOpacity="0" />
            </radialGradient>

            <clipPath id={frameClipId}>
              <path d="M4.2 9.3L37.4 3.6V28.4L4.2 22.7V9.3Z" />
            </clipPath>
          </defs>

          {/* Frosted luminous glass interior */}
          <path
            d="M4.2 9.3L37.4 3.6V28.4L4.2 22.7V9.3Z"
            fill={`url(#${glassFillId})`}
          />

          {/* Subtle clipped diagonal gloss sheen sweep */}
          <g clipPath={`url(#${frameClipId})`}>
            <rect
              x="0"
              y="0"
              width="14"
              height="34"
              fill={`url(#${sheenGradId})`}
              className="animate-logo-sheen"
            />
            {/* Top specular rim reflection */}
            <path
              d="M4.2 9.3L37.4 3.6L37.4 8.2L4.2 12.6V9.3Z"
              fill="#FFFFFF"
              fillOpacity="0.14"
            />
          </g>

          {/* Outer luminous gradient stage frame */}
          <path
            d="M4.2 9.3L37.4 3.6V28.4L4.2 22.7V9.3Z"
            stroke={`url(#${frameGradId})`}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Crisp ultra-thin inner glass edge highlight */}
          <path
            d="M5.8 10.6L35.8 5.4V26.6L5.8 21.4V10.6Z"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="0.65"
            strokeLinejoin="round"
          />

          {/* Inner corner viewfinder brackets */}
          <path
            d="M10.5 14V11.2L15.4 10.3"
            stroke={isLight ? "#190134" : "#FFFFFF"}
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M31.2 18.2V21.5L26 20.6"
            stroke="#FFC400"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Radiant golden live-stage spark inside the frame */}
          <g className="animate-logo-spark">
            <circle cx="32.2" cy="9.4" r="4.6" fill={`url(#${goldGlowId})`} />
            <circle cx="32.2" cy="9.4" r="2" fill="#FFF3B0" />
            <circle cx="32.2" cy="9.4" r="1.2" fill="#FFC400" />
          </g>
        </svg>
      </span>

      {showWordmark && (
        <span className="inline-flex items-baseline text-[23px] leading-none font-extrabold tracking-[-0.03em] sm:text-[26px]">
          <span
            className={cn(
              "bg-clip-text text-transparent transition-all duration-300",
              isLight
                ? "bg-gradient-to-b from-[#071426] via-[#190134] to-[#287BFF]"
                : "bg-gradient-to-b from-white via-[#F7FAFF] to-[#BFDFFF] drop-shadow-[0_2px_10px_rgba(72,216,255,0.35)] group-hover:drop-shadow-[0_2px_14px_rgba(72,216,255,0.65)]"
            )}
          >
            Till
          </span>
          <svg
            viewBox="0 0 22 24"
            className="ml-[0.5px] inline-block h-[0.76em] w-auto overflow-visible align-baseline drop-shadow-[0_0_12px_rgba(119,114,255,0.65)] transition-all duration-300 group-hover:drop-shadow-[0_0_16px_rgba(255,196,0,0.65)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={uGradId}
                x1="2"
                y1="1"
                x2="20"
                y2="23"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#6CE5FF" />
                <stop offset="40%" stopColor="#489BFF" />
                <stop offset="72%" stopColor="#9B6CFF" />
                <stop offset="100%" stopColor="#FFC400" />
              </linearGradient>
            </defs>
            {/* Rich glowing U stroke */}
            <path
              d="M3.2 2.2V13.8C3.2 18.6 6.5 21.8 11 21.8C15.5 21.8 18.8 18.6 18.8 13.8V2.2"
              stroke={`url(#${uGradId})`}
              strokeWidth="4.8"
              strokeLinecap="round"
              fill="none"
            />
            {/* Glossy specular core highlight */}
            <path
              d="M3.2 2.6V13.6C3.2 18.1 6.2 21.2 10.6 21.4"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.25"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span className="sr-only">U</span>
        </span>
      )}
    </span>
  );
}
