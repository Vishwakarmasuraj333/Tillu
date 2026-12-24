"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealDirection = "up" | "down" | "left" | "right" | "none";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  y?: number;
  direction?: RevealDirection;
  once?: boolean;
}

export function Reveal({
  children,
  className,
  delay = 0,
  distance,
  y = 22,
  direction = "up",
  once = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, amount: "some" });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (inView) setRevealed(true);
  }, [inView]);

  // Safety guarantee: content never stays invisible even on fast scrolls/slow devices
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const d = distance ?? y;
  const offset =
    direction === "up"
      ? { x: 0, y: d }
      : direction === "down"
        ? { x: 0, y: -d }
        : direction === "left"
          ? { x: -d, y: 0 }
          : direction === "right"
            ? { x: d, y: 0 }
            : { x: 0, y: 0 };

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={
        revealed
          ? { opacity: 1, x: 0, y: 0 }
          : { opacity: 0.92, x: offset.x * 0.45, y: offset.y * 0.45 }
      }
      transition={{
        duration: 0.55,
        delay: revealed ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

type ImageRevealDirection =
  | "left-to-right"
  | "right-to-left"
  | "bottom-to-top"
  | "top-to-bottom";

interface ImageRevealProps {
  children: ReactNode;
  className?: string;
  direction?: ImageRevealDirection;
  delay?: number;
  once?: boolean;
}

const SLIDE_OFFSET: Record<ImageRevealDirection, { x: number; y: number }> = {
  "left-to-right": { x: -24, y: 0 },
  "right-to-left": { x: 24, y: 0 },
  "bottom-to-top": { x: 0, y: 24 },
  "top-to-bottom": { x: 0, y: -24 },
};

export function ImageReveal({
  children,
  className,
  direction = "bottom-to-top",
  delay = 0,
  once = true,
}: ImageRevealProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { once, amount: "some" });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (inView) setRevealed(true);
  }, [inView]);

  // Safety fallback: image is ALWAYS visible — never stuck clipped/blank
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 900);
    return () => clearTimeout(t);
  }, []);

  const off = SLIDE_OFFSET[direction];

  return (
    <div ref={wrapperRef} className={cn("overflow-hidden", className)}>
      <motion.div
        initial={false}
        animate={
          revealed
            ? { opacity: 1, x: 0, y: 0, scale: 1 }
            : { opacity: 0.9, x: off.x, y: off.y, scale: 1.07 }
        }
        transition={{
          duration: 0.72,
          delay: revealed ? delay : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
}

export function WordReveal({
  text,
  className,
  delay = 0,
  as = "h2",
  from = "top",
}: TextRevealProps & { from?: "top" | "bottom" }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (inView) setRevealed(true);
  }, [inView]);

  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 1000);
    return () => clearTimeout(t);
  }, []);

  const words = text.split(" ").filter(Boolean);
  const Tag = as;
  const startY = from === "top" ? -34 : 34;

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden align-top pb-[0.12em] -mb-[0.12em]">
            <motion.span
              className="inline-block will-change-transform"
              initial={false}
              animate={
                revealed
                  ? { y: 0, opacity: 1, filter: "blur(0px)" }
                  : { y: startY, opacity: 0.25, filter: "blur(5px)" }
              }
              transition={{
                duration: 0.56,
                delay: revealed ? delay + index * 0.05 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

/**
 * Mount-triggered top-down word-by-word cascade for PageHeader & Hero titles.
 * Always settles to fully visible crisp text cleanly.
 */
export function HeroWordDrop({
  text,
  accentWord,
  className,
  delay = 0.06,
  stagger = 0.055,
  as = "h1",
}: {
  text: string;
  accentWord?: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}) {
  const words = text.split(" ").filter(Boolean);
  const Tag = as;

  return (
    <Tag className={cn(className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden align-top py-[0.04em] pb-[0.12em] -mb-[0.12em]">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "-120%", opacity: 0, filter: "blur(6px)" }}
              animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
              transition={{
                duration: 0.62,
                delay: delay + index * stagger,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 || accentWord ? " " : null}
        </span>
      ))}
      {accentWord && (
        <span className="inline-block overflow-hidden align-top py-[0.04em] pb-[0.12em] -mb-[0.12em]">
          <motion.span
            className="font-serif inline-block pr-[0.08em] text-[1.12em] font-normal italic text-gradient-electric will-change-transform"
            initial={{ y: "-120%", opacity: 0, filter: "blur(6px)" }}
            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            transition={{
              duration: 0.68,
              delay: delay + words.length * stagger + 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {accentWord}
          </motion.span>
        </span>
      )}
    </Tag>
  );
}

/**
 * Character-by-character drop reveal reserved for short high-impact headings.
 */
export function CharReveal({
  text,
  className,
  delay = 0,
  as = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "h2" | "h3" | "p" | "span";
}) {
  const Tag = as;
  const chars = Array.from(text);

  return (
    <Tag className={cn("inline-block", className)} aria-label={text}>
      {chars.map((char, idx) => (
        <motion.span
          key={`${char}-${idx}`}
          aria-hidden="true"
          className="inline-block will-change-transform"
          initial={{ y: -14, opacity: 0.2 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 0.4,
            delay: delay + idx * 0.022,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </Tag>
  );
}

/**
 * Editorial line-by-line paragraph reveal for crisp storytelling rhythm.
 */
export function LineReveal({
  lines,
  className,
  delay = 0,
}: {
  lines: string[];
  className?: string;
  delay?: number;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      {lines.map((line, idx) => (
        <div key={line} className="overflow-hidden">
          <motion.p
            initial={{ y: "85%", opacity: 0.2 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.52,
              delay: delay + idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {line}
          </motion.p>
        </div>
      ))}
    </div>
  );
}

export function SectionEyebrow({
  index,
  label,
  className,
}: {
  index?: string;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 rounded-full border border-[#48D8FF]/25 bg-[#0B1730]/65 px-3.5 py-1.5 backdrop-blur-md",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#48D8FF] shadow-[0_0_10px_#48D8FF]" />
      {index && (
        <span className="font-mono text-[11px] tracking-[0.2em] text-[#48D8FF]">
          {index}
        </span>
      )}
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F7FAFF]/90">
        {label}
      </span>
    </div>
  );
}
