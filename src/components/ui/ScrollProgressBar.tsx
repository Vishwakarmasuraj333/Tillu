"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-[70] h-[3px] bg-gradient-to-r from-[#3456D1] via-[#287BFF] to-[#48D8FF] shadow-[0_0_16px_rgba(72,216,255,0.95)]"
    />
  );
}
