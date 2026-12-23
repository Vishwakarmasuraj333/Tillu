"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleBackgroundProps {
  count?: number;
  reducedMotion?: boolean;
}

export function ParticleBackground({
  count = 420,
  reducedMotion = false,
}: ParticleBackgroundProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color("#2563eb");
    const c2 = new THREE.Color("#22d3ee");
    const c3 = new THREE.Color("#818cf8");

    for (let i = 0; i < count; i++) {
      // Spread in an expansive curved field behind the hero cube
      const i3 = i * 3;
      const radius = 3.5 + ((i * 73) % 100) * 0.09;
      const angle = i * 0.38;
      pos[i3] = Math.cos(angle) * radius * 1.4;
      pos[i3 + 1] = Math.sin(angle * 0.7) * 3.8 + (((i * 29) % 100) - 50) * 0.04;
      pos[i3 + 2] = -2.2 - ((i * 19) % 100) * 0.075;

      const mix = i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : c3;
      col[i3] = mix.r;
      col[i3 + 1] = mix.g;
      col[i3 + 2] = mix.b;
    }

    return { positions: pos, colors: col };
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = state.clock.elapsedTime;
    pointsRef.current.rotation.y += Math.min(delta, 0.05) * 0.025;
    pointsRef.current.rotation.z = Math.sin(t * 0.12) * 0.06;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
