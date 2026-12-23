"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FloatingGeometryProps {
  reducedMotion?: boolean;
}

const ITEMS: {
  position: [number, number, number];
  scale: number;
  speed: number;
  kind: "octa" | "box" | "ring";
  color: string;
}[] = [
  { position: [-4.2, 1.5, -2.5], scale: 0.42, speed: 0.4, kind: "box", color: "#38bdf8" },
  { position: [4.5, -1.3, -2.8], scale: 0.46, speed: 0.35, kind: "octa", color: "#2563eb" },
  { position: [-3.4, -2.0, -1.6], scale: 0.3, speed: 0.52, kind: "octa", color: "#6366f1" },
  { position: [3.6, 2.1, -3.2], scale: 0.34, speed: 0.3, kind: "box", color: "#22d3ee" },
  { position: [0.0, 0.0, -1.5], scale: 3.1, speed: 0.14, kind: "ring", color: "#1d4ed8" },
];

export function FloatingGeometry({ reducedMotion = false }: FloatingGeometryProps) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const baseY = useMemo(() => ITEMS.map((i) => i.position[1]), []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    refs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const item = ITEMS[idx];
      if (item.kind === "ring") {
        mesh.rotation.z += dt * 0.08;
        mesh.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.25) * 0.08;
      } else {
        mesh.rotation.x += dt * item.speed * 0.6;
        mesh.rotation.y += dt * item.speed;
        mesh.position.y = baseY[idx] + Math.sin(t * item.speed * 1.4 + idx) * 0.28;
      }
    });
  });

  return (
    <group>
      {ITEMS.map((item, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          position={item.position}
          scale={item.scale}
        >
          {item.kind === "box" && <boxGeometry args={[1, 1, 1]} />}
          {item.kind === "octa" && <octahedronGeometry args={[0.9, 0]} />}
          {item.kind === "ring" && <torusGeometry args={[1, 0.008, 12, 96]} />}
          <meshStandardMaterial
            color={item.color}
            emissive={item.color}
            emissiveIntensity={item.kind === "ring" ? 0.85 : 0.45}
            transparent
            opacity={item.kind === "ring" ? 0.34 : 0.38}
            roughness={0.18}
            metalness={0.6}
            wireframe={item.kind !== "ring"}
          />
        </mesh>
      ))}
    </group>
  );
}
