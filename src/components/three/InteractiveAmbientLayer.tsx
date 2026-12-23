"use client";

import { useEffect, useRef } from "react";

/**
 * Subtle pointer-reactive ambient spotlight / gradient parallax layer.
 * Uses CSS custom properties directly on the DOM node (zero React re-renders)
 * and automatically stays static on coarse/touch pointers or reduced motion.
 */
export function InteractiveAmbientLayer({
  mode = "spotlight",
}: {
  mode?: "spotlight" | "interactive";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const parent = el.parentElement;
    if (!parent) return;

    let rafId = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = parent.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        el.style.setProperty("--bg-x", `${x.toFixed(1)}%`);
        el.style.setProperty("--bg-y", `${y.toFixed(1)}%`);
      });
    };

    parent.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      parent.removeEventListener("pointermove", onMove);
    };
  }, []);

  if (mode === "spotlight") {
    return (
      <div
        ref={ref}
        className="pointer-events-none absolute inset-0 opacity-85 transition-opacity duration-500"
        style={{
          ["--bg-x" as string]: "50%",
          ["--bg-y" as string]: "35%",
          background:
            "radial-gradient(520px circle at var(--bg-x) var(--bg-y), rgba(72,216,255,0.12), rgba(40,123,255,0.06) 42%, transparent 72%)",
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0"
      style={{
        ["--bg-x" as string]: "50%",
        ["--bg-y" as string]: "40%",
        background:
          "radial-gradient(640px circle at var(--bg-x) var(--bg-y), rgba(40,123,255,0.16), rgba(119,114,255,0.08) 38%, transparent 72%)",
      }}
      aria-hidden="true"
    />
  );
}
