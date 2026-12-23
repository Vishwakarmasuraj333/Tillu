"use client";

import { cn } from "@/lib/utils";

interface TilluLogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function TilluLogo({ className, showWordmark = true }: TilluLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_14px_rgba(34,211,238,0.45)]"
      >
        <defs>
          <linearGradient id="tilluCubeTop" x1="6" y1="3" x2="30" y2="18" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="tilluCubeLeft" x1="5" y1="11" x2="18" y2="33" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1D4ED8" />
            <stop offset="1" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="tilluCubeRight" x1="18" y1="16" x2="31" y2="31" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22D3EE" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <path
          d="M18 3L31 10.5L18 18L5 10.5L18 3Z"
          fill="url(#tilluCubeTop)"
        />
        <path
          d="M5 10.5L18 18V33L5 25.5V10.5Z"
          fill="url(#tilluCubeLeft)"
          fillOpacity="0.92"
        />
        <path
          d="M31 10.5L18 18V33L31 25.5V10.5Z"
          fill="url(#tilluCubeRight)"
          fillOpacity="0.88"
        />
        {/* Crisp stylized 'T' emblem across cube faces */}
        <path
          d="M11.5 10.5H24.5L18 14.3L11.5 10.5Z"
          fill="#E0F2FE"
        />
        <path
          d="M16.4 17.1L19.6 17.1V26.8L16.4 25V17.1Z"
          fill="#F8FAFC"
        />
        <path
          d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
          stroke="#7DD3FC"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
      </svg>
      {showWordmark && (
        <span className="text-[22px] font-bold tracking-[-0.03em] text-white">
          Till<span className="text-cyan-300">u</span>
        </span>
      )}
    </span>
  );
}
