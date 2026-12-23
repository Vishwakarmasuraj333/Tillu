"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight mouse-tracking electric-cyan radial spotlight surface.
 * Updates CSS custom properties directly on the DOM node (zero React re-renders).
 */
export function SpotlightCard({ children, className }: SpotlightCardProps) {
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onPointerMove={handleMove}
      className={cn(
        "glass-panel glass-panel-hover card-sheen spotlight-surface",
        className
      )}
    >
      {children}
    </div>
  );
}
