"use client";

import { motion } from "motion/react";
import { AnimatedBackground } from "@/components/three/AnimatedBackground";
import { HeroWordDrop, SectionEyebrow } from "@/components/animations/Reveal";

interface PageHeaderProps {
  index?: string;
  eyebrow: string;
  title: string;
  accentWord?: string;
  description: string;
}

export function PageHeader({
  index,
  eyebrow,
  title,
  accentWord,
  description,
}: PageHeaderProps) {
  const totalTitleWords =
    title.split(" ").filter(Boolean).length + (accentWord ? 1 : 0);
  const descDelay = Math.min(0.68, 0.16 + totalTitleWords * 0.065);

  return (
    <section className="relative overflow-hidden border-b border-white/8 bg-[#020617] pt-36 pb-20 sm:pt-44 sm:pb-24">
      <AnimatedBackground variant="grid" />
      <div
        className="animate-aurora pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[780px] -translate-x-1/2 rounded-full bg-blue-600/24 blur-[130px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden bg-white/8"
        aria-hidden="true"
      >
        <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF]/70 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
        <motion.div
          initial={{ y: -28, opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          <SectionEyebrow index={index} label={eyebrow} />
        </motion.div>

        <HeroWordDrop
          text={title}
          accentWord={accentWord}
          delay={0.14}
          stagger={0.07}
          className="mt-7 text-[clamp(2.25rem,5vw,4.15rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-white"
        />

        <motion.p
          initial={{ y: -22, opacity: 0, filter: "blur(5px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          transition={{
            duration: 0.72,
            delay: descDelay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
        >
          {description}
        </motion.p>
      </div>
    </section>
  );
}
