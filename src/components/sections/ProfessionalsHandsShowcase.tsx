"use client";

import { motion, useReducedMotion } from "motion/react";

const CARDS = [
  {
    id: "exhibit-hall",
    src: "/official/venue-exhibit-hall.png",
    alt: "Tillu 3D Virtual Exhibition Hall with interactive booths",
    label: "Exhibition Hall",
    labelPos: "top-2.5 left-2.5",
    wrapperClass:
      "relative z-10 w-[76%] sm:w-[70%] rounded-[1.45rem] border border-[#48D8FF]/40 bg-[#071426] p-1.5 shadow-[0_28px_60px_-18px_rgba(2,6,23,0.9)]",
    imgClass: "aspect-[16/10] w-full rounded-[1.1rem] object-cover",
    dropY: -120,
    startRotate: -5,
    endRotate: -1.5,
    delay: 0.05,
  },
  {
    id: "auditorium",
    src: "/official/venue-auditorium.png",
    alt: "Tillu 3D Keynote Auditorium with live audience seating",
    label: "Keynote Auditorium",
    labelPos: "top-2.5 right-2.5",
    wrapperClass:
      "relative z-20 -mt-12 ml-auto w-[72%] sm:-mt-20 sm:w-[66%] rounded-[1.45rem] border border-[#7772FF]/50 bg-[#071426] p-1.5 shadow-[0_32px_68px_-18px_rgba(40,123,255,0.52)]",
    imgClass: "aspect-[16/10] w-full rounded-[1.1rem] object-cover",
    dropY: -145,
    startRotate: 5,
    endRotate: 1.5,
    delay: 0.28,
  },
  {
    id: "lobby",
    src: "/official/venue-lobby.png",
    alt: "Tillu 3D Virtual Lobby and Welcome Reception",
    label: "3D Welcome Lobby",
    labelPos: "bottom-2.5 left-2.5",
    wrapperClass:
      "relative z-30 -mt-7 ml-2 w-[54%] sm:-mt-12 sm:ml-4 sm:w-[46%] rounded-[1.35rem] border border-[#FFC400]/50 bg-[#071426] p-1.5 shadow-[0_24px_54px_-16px_rgba(2,6,23,0.95)]",
    imgClass: "aspect-[16/10] w-full rounded-[1rem] object-cover scale-[1.06]",
    dropY: -165,
    startRotate: -4,
    endRotate: -1.5,
    delay: 0.5,
  },
] as const;

export function ProfessionalsHandsShowcase() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[600px] py-2">
      {/* Ambient soft electric-blue & violet backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-[#7772FF]/26 via-[#287BFF]/18 to-[#48D8FF]/22 blur-2xl"
      />

      <div className="relative flex flex-col">
        {CARDS.map((card) => (
          <motion.div
            key={card.id}
            initial={
              prefersReduced
                ? { opacity: 1, y: 0, rotate: card.endRotate, scale: 1 }
                : {
                    opacity: 0,
                    y: card.dropY,
                    rotate: card.startRotate,
                    scale: 0.94,
                  }
            }
            whileInView={{
              opacity: 1,
              y: 0,
              rotate: card.endRotate,
              scale: 1,
            }}
            viewport={{ once: true, amount: 0.12 }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 250,
                    damping: 19,
                    mass: 0.85,
                    delay: card.delay,
                  }
            }
            whileHover={{
              y: -6,
              rotate: 0,
              scale: 1.03,
              zIndex: 40,
              transition: { type: "spring", stiffness: 320, damping: 20 },
            }}
            className={`${card.wrapperClass} group cursor-pointer will-change-transform`}
          >
            <div className="relative overflow-hidden rounded-[1.1rem]">
              <img
                src={card.src}
                alt={card.alt}
                className={`${card.imgClass} transition-transform duration-500 group-hover:scale-[1.07]`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#04091b]/70 to-transparent"
              />
              <span
                className={`pointer-events-none absolute ${card.labelPos} inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#071426]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#F7FAFF] shadow-md backdrop-blur-md`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#48D8FF]" />
                {card.label}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
