"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface GlassObjectProps {
  reducedMotion?: boolean;
}

const CLUSTER_POSITIONS: [number, number, number, boolean][] = [
  [0, 0, 0, true],
  [-1.25, 0, 0, false],
  [1.25, 0, 0, false],
  [0, 0, -1.25, false],
  [0, 0, 1.25, false],
  [-1.25, 0, -1.25, true],
  [1.25, 0, 1.25, false],
  [-1.25, 0, 1.25, false],
  [1.25, 0, -1.25, true],
];

export function GlassObject({ reducedMotion = false }: GlassObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cubeRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.18;
    }
    cubeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = Math.sin(t * 1.1 + idx * 0.6) * 0.22;
    });
  });

  return (
    <group ref={groupRef} rotation={[0.58, 0.78, 0]}>
      {CLUSTER_POSITIONS.map(([x, y, z, glowing], idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            cubeRefs.current[idx] = el;
          }}
          position={[x, y, z]}
        >
          <boxGeometry args={[0.92, 0.92, 0.92]} />
          {glowing ? (
            <meshStandardMaterial
              color="#93c5fd"
              emissive="#38bdf8"
              emissiveIntensity={1.25}
              roughness={0.14}
              metalness={0.3}
            />
          ) : (
            <meshPhysicalMaterial
              color="#0f255c"
              emissive="#1d4ed8"
              emissiveIntensity={0.22}
              roughness={0.1}
              metalness={0.35}
              clearcoat={1}
              transparent
              opacity={0.72}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}
