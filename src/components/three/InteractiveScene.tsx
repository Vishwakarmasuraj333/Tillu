"use client";

import { Component, type ErrorInfo, type ReactNode, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { HeroCube } from "./HeroCube";
import { FloatingGeometry } from "./FloatingGeometry";
import { ParticleBackground } from "./ParticleBackground";
import { BlueEnergySphere } from "./BlueEnergySphere";
import { GlassObject } from "./GlassObject";

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Graceful fallback handled by state
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface InteractiveSceneProps {
  variant?: "hero" | "cluster";
  className?: string;
}

export function InteractiveScene({
  variant = "hero",
  className = "",
}: InteractiveSceneProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 768px)");
    setReducedMotion(mqMotion.matches);
    setIsMobile(mqMobile.matches);

    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mqMotion.addEventListener("change", onMotionChange);
    mqMobile.addEventListener("change", onMobileChange);
    return () => {
      mqMotion.removeEventListener("change", onMotionChange);
      mqMobile.removeEventListener("change", onMobileChange);
    };
  }, []);

  const fallback = (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <img
        src="/images/hero-cube-fallback.jpg"
        alt=""
        className="h-full w-full object-cover opacity-80 mix-blend-screen"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]/60" />
    </div>
  );

  if (webglReady === false) return fallback;
  if (webglReady === null) {
    return (
      <div className={`relative h-full w-full ${className}`} aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(37,99,235,0.28),transparent_62%)]" />
      </div>
    );
  }

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className={`relative h-full w-full ${className}`} aria-hidden="true">
        <Canvas
          camera={{
            position: variant === "hero" ? [0, 0.25, isMobile ? 7.6 : 6.1] : [0, 2.2, 5.4],
            fov: variant === "hero" ? 44 : 42,
            near: 0.1,
            far: 45,
          }}
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={0.45} color="#93c5fd" />
          <directionalLight position={[5, 6, 5]} intensity={1.8} color="#e0f2fe" />
          <pointLight position={[-4, -3, 3]} intensity={2.2} color="#2563eb" distance={14} />
          <pointLight position={[3, 2, 4]} intensity={2.0} color="#22d3ee" distance={12} />
          <pointLight position={[0, -4, -2]} intensity={1.1} color="#6366f1" distance={10} />

          {variant === "hero" ? (
            <>
              <HeroCube reducedMotion={reducedMotion} scale={isMobile ? 0.78 : 1.0} />
              <FloatingGeometry reducedMotion={reducedMotion} />
              <ParticleBackground
                count={isMobile ? 180 : 380}
                reducedMotion={reducedMotion}
              />
              <BlueEnergySphere reducedMotion={reducedMotion} />
            </>
          ) : (
            <>
              <GlassObject reducedMotion={reducedMotion} />
              <ParticleBackground count={160} reducedMotion={reducedMotion} />
            </>
          )}
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
