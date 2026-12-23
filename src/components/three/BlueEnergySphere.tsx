"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BlueEnergySphereProps {
  radius?: number;
  position?: [number, number, number];
  reducedMotion?: boolean;
}

export function BlueEnergySphere({
  radius = 1.65,
  position = [0, 0, -2.6],
  reducedMotion = false,
}: BlueEnergySphereProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const sphereRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z += Math.min(delta, 0.05) * 0.16;
    }
    if (sphereRef.current) {
      const pulse = 1 + Math.sin(t * 0.9) * 0.055;
      sphereRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={position}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshBasicMaterial
          color="#1d4ed8"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI * 0.45, 0.2, 0]}>
        <torusGeometry args={[radius * 1.45, 0.012, 12, 96]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
