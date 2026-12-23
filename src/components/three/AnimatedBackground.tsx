import { InteractiveAmbientLayer } from "./InteractiveAmbientLayer";

interface AnimatedBackgroundProps {
  variant?:
    | "grid"
    | "beam"
    | "wave"
    | "halo"
    | "aurora"
    | "particles"
    | "spotlight"
    | "interactive";
  className?: string;
}

const AMBIENT_DOTS = [
  { left: "6%", top: "22%", size: 4, delay: "0s", dur: "5.8s" },
  { left: "14%", top: "74%", size: 3, delay: "1.1s", dur: "6.8s" },
  { left: "23%", top: "34%", size: 5, delay: "2.1s", dur: "7.2s" },
  { left: "35%", top: "64%", size: 3, delay: "0.7s", dur: "6.0s" },
  { left: "46%", top: "24%", size: 4.5, delay: "2.8s", dur: "6.4s" },
  { left: "58%", top: "76%", size: 3, delay: "1.7s", dur: "7.4s" },
  { left: "68%", top: "30%", size: 4.5, delay: "1.9s", dur: "6.2s" },
  { left: "78%", top: "58%", size: 3.5, delay: "3.1s", dur: "6.5s" },
  { left: "87%", top: "26%", size: 4, delay: "0.4s", dur: "7.0s" },
  { left: "93%", top: "70%", size: 3, delay: "1.5s", dur: "6.6s" },
  { left: "29%", top: "82%", size: 3.5, delay: "2.4s", dur: "5.9s" },
  { left: "51%", top: "46%", size: 3, delay: "3.4s", dur: "7.1s" },
];

export function AnimatedBackground({
  variant = "grid",
  className = "",
}: AnimatedBackgroundProps) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {variant === "grid" && (
        <>
          <div className="bg-energy-grid-animated absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_at_center,black_28%,transparent_80%)]" />
          <div className="animate-aurora absolute -top-44 left-1/4 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-[#287BFF]/30 blur-[120px]" />
          <div className="animate-aurora-alt absolute right-0 -bottom-36 h-[380px] w-[560px] rounded-full bg-[#48D8FF]/20 blur-[115px]" />
          {AMBIENT_DOTS.slice(0, 8).map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#48D8FF] shadow-[0_0_16px_2px_rgba(72,216,255,0.9)]"
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                animation: `particleRise ${d.dur} ease-in-out ${d.delay} infinite`,
              }}
            />
          ))}
        </>
      )}

      {variant === "beam" && (
        <>
          <div className="vertical-energy-beam absolute -top-12 left-1/2 h-[420px] w-52 opacity-90" />
          <div className="absolute top-0 left-1/2 h-[2px] w-[820px] max-w-[92vw] -translate-x-1/2 overflow-hidden bg-white/10">
            <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent shadow-[0_0_14px_#48D8FF]" />
          </div>
          <div className="animate-aurora absolute -top-20 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-[#287BFF]/32 blur-[115px]" />
          <div className="animate-aurora-alt absolute right-10 bottom-10 h-72 w-72 rounded-full bg-[#7772FF]/24 blur-[105px]" />
        </>
      )}

      {variant === "wave" && (
        <>
          <img
            src="/images/energy-ribbon-bg.jpg"
            alt=""
            className="animate-ken-burns h-full w-full object-cover opacity-52 mix-blend-screen"
          />
          <div className="animate-aurora absolute top-1/4 -left-24 h-[440px] w-[520px] rounded-full bg-[#287BFF]/26 blur-[120px]" />
          <div className="animate-aurora-alt absolute right-0 bottom-0 h-[400px] w-[500px] rounded-full bg-[#48D8FF]/18 blur-[120px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030916] via-[#030916]/38 to-[#030916]" />
        </>
      )}

      {variant === "halo" && (
        <>
          <div className="animate-halo-breath absolute top-1/2 left-1/2 h-[540px] w-[540px] rounded-full border-2 border-[#48D8FF]/40 shadow-[0_0_140px_rgba(40,123,255,0.42),inset_0_0_95px_rgba(72,216,255,0.22)]" />
          <div className="animate-orbital-spin absolute top-1/2 left-1/2 h-[670px] w-[670px] rounded-full border border-dashed border-[#48D8FF]/35" />
          <div className="animate-orbital-spin-reverse absolute top-1/2 left-1/2 h-[800px] w-[800px] rounded-full border border-[#287BFF]/28" />
          <div className="animate-aurora absolute top-1/2 left-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#287BFF]/28 blur-[110px]" />
        </>
      )}

      {variant === "aurora" && (
        <>
          <div className="bg-energy-grid-animated absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_78%)]" />
          <div className="animate-aurora absolute top-1/4 -left-20 h-[460px] w-[580px] rounded-full bg-[#287BFF]/26 blur-[125px]" />
          <div className="animate-aurora-alt absolute -right-16 bottom-10 h-[440px] w-[560px] rounded-full bg-[#7772FF]/24 blur-[125px]" />
          <div className="animate-aurora absolute top-1/2 left-1/2 h-[300px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#48D8FF]/18 blur-[110px]" />
          {AMBIENT_DOTS.slice(0, 10).map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#48D8FF] shadow-[0_0_14px_2px_rgba(72,216,255,0.85)]"
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                animation: `particleRise ${d.dur} ease-in-out ${d.delay} infinite`,
              }}
            />
          ))}
        </>
      )}

      {variant === "particles" && (
        <>
          <div className="animate-aurora absolute -top-24 right-1/4 h-[420px] w-[560px] rounded-full bg-[#287BFF]/26 blur-[120px]" />
          <div className="animate-aurora-alt absolute bottom-0 left-1/4 h-[360px] w-[480px] rounded-full bg-[#48D8FF]/18 blur-[115px]" />
          {AMBIENT_DOTS.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#48D8FF] shadow-[0_0_16px_2px_rgba(72,216,255,0.9)]"
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                animation: `particleRise ${d.dur} ease-in-out ${d.delay} infinite`,
              }}
            />
          ))}
        </>
      )}

      {variant === "spotlight" && (
        <>
          <div className="bg-energy-grid-animated absolute inset-0 opacity-38 [mask-image:radial-gradient(ellipse_at_center,black_22%,transparent_78%)]" />
          <InteractiveAmbientLayer mode="spotlight" />
        </>
      )}

      {variant === "interactive" && (
        <>
          <div className="bg-energy-grid-animated absolute inset-0 opacity-32 [mask-image:radial-gradient(ellipse_at_center,black_22%,transparent_78%)]" />
          <div className="animate-aurora-alt absolute -top-24 right-1/3 h-[400px] w-[520px] rounded-full bg-[#7772FF]/22 blur-[120px]" />
          <InteractiveAmbientLayer mode="interactive" />
        </>
      )}
    </div>
  );
}
