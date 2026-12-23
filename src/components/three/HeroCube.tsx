"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface HeroCubeProps {
  reducedMotion?: boolean;
  scale?: number;
}

const SHARD_OFFSETS: {
  pos: [number, number, number];
  rot: [number, number, number];
  size: [number, number, number];
  color: string;
}[] = [
  { pos: [1.58, 0.25, 0.12], rot: [0.08, 0.18, -0.05], size: [0.1, 1.18, 1.18], color: "#38bdf8" },
  { pos: [-1.58, -0.18, -0.08], rot: [-0.06, -0.14, 0.08], size: [0.1, 1.1, 1.1], color: "#6366f1" },
  { pos: [0.12, 1.54, 0.16], rot: [0.12, 0.04, 0.06], size: [1.22, 0.09, 1.22], color: "#22d3ee" },
  { pos: [-0.1, -1.56, -0.12], rot: [-0.1, 0.08, -0.04], size: [1.15, 0.09, 1.15], color: "#3b82f6" },
  { pos: [0.08, 0.08, 1.6], rot: [0.04, -0.08, 0.1], size: [1.08, 1.08, 0.08], color: "#60a5fa" },
  { pos: [-0.08, -0.08, -1.6], rot: [-0.05, 0.06, -0.08], size: [1.08, 1.08, 0.08], color: "#4f46e5" },
];

const MICRO_NODES: { pos: [number, number, number]; isCube: boolean; size: number }[] = [
  { pos: [2.25, 1.35, -0.4], isCube: true, size: 0.22 },
  { pos: [-2.15, -1.05, 0.6], isCube: true, size: 0.2 },
  { pos: [-1.65, 1.68, 0.3], isCube: false, size: 0.09 },
  { pos: [2.05, -1.25, 0.7], isCube: false, size: 0.08 },
  { pos: [0.45, 2.28, -0.65], isCube: true, size: 0.16 },
  { pos: [-0.35, -2.25, 0.45], isCube: false, size: 0.1 },
];

export function HeroCube({ reducedMotion = false, scale = 1 }: HeroCubeProps) {
  const rootRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<(THREE.Group | null)[]>([]);
  const { pointer } = useThree();

  // Properly memoized & disposed edge geometries (dispose temp box geometries too)
  const outerEdgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(2.15, 2.15, 2.15);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);
  const midEdgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(1.52, 1.52, 1.52);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);
  const nodeLineGeo = useMemo(() => {
    const pts: number[] = [];
    for (const node of MICRO_NODES) {
      pts.push(0, 0, 0, node.pos[0], node.pos[1], node.pos[2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      outerEdgesGeo.dispose();
      midEdgesGeo.dispose();
      nodeLineGeo.dispose();
    };
  }, [outerEdgesGeo, midEdgesGeo, nodeLineGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const root = rootRef.current;
    if (!root) return;

    const targetX = reducedMotion ? 0.35 : 0.36 + pointer.y * 0.22 + Math.sin(t * 0.35) * 0.06;
    const targetZ = reducedMotion ? 0.12 : pointer.x * -0.09;

    root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetX, dt * 2.5);
    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, targetZ, dt * 2.5);

    if (!reducedMotion) {
      root.rotation.y += dt * 0.24;
      root.position.y = Math.sin(t * 0.7) * 0.14;
    }

    if (innerRef.current && !reducedMotion) {
      innerRef.current.rotation.y -= dt * 0.42;
      innerRef.current.rotation.x += dt * 0.26;
      const pulse = 1 + Math.sin(t * 1.8) * 0.045;
      innerRef.current.scale.setScalar(pulse);
    }

    shardsRef.current.forEach((group, idx) => {
      if (!group || reducedMotion) return;
      const base = SHARD_OFFSETS[idx];
      const breathe = 1 + Math.sin(t * 0.9 + idx * 1.1) * 0.065;
      group.position.set(
        base.pos[0] * breathe,
        base.pos[1] * breathe,
        base.pos[2] * breathe
      );
    });
  });

  return (
    <group ref={rootRef} scale={scale}>
      {/* Core glowing inner cube */}
      <mesh ref={innerRef}>
        <boxGeometry args={[0.98, 0.98, 0.98]} />
        <meshStandardMaterial
          color="#1d4ed8"
          emissive="#22d3ee"
          emissiveIntensity={1.15}
          roughness={0.18}
          metalness={0.65}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Mid translucent crystal cube */}
      <mesh>
        <boxGeometry args={[1.52, 1.52, 1.52]} />
        <meshPhysicalMaterial
          color="#1e40af"
          emissive="#2563eb"
          emissiveIntensity={0.35}
          roughness={0.08}
          metalness={0.2}
          transmission={0.62}
          thickness={0.8}
          ior={1.45}
          transparent
          opacity={0.55}
        />
      </mesh>
      <lineSegments geometry={midEdgesGeo}>
        <lineBasicMaterial color="#38bdf8" transparent opacity={0.8} />
      </lineSegments>

      {/* Outer crisp refractive shell cube */}
      <mesh>
        <boxGeometry args={[2.15, 2.15, 2.15]} />
        <meshPhysicalMaterial
          color="#0b1f52"
          roughness={0.06}
          metalness={0.35}
          clearcoat={1}
          clearcoatRoughness={0.06}
          transparent
          opacity={0.26}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={outerEdgesGeo}>
        <lineBasicMaterial color="#60a5fa" transparent opacity={0.92} />
      </lineSegments>

      {/* Floating glass shard panes around cube */}
      {SHARD_OFFSETS.map((shard, idx) => (
        <group
          key={idx}
          ref={(el) => {
            shardsRef.current[idx] = el;
          }}
          position={shard.pos}
          rotation={shard.rot}
        >
          <mesh>
            <boxGeometry args={shard.size} />
            <meshPhysicalMaterial
              color="#0f2b6d"
              emissive={shard.color}
              emissiveIntensity={0.38}
              roughness={0.08}
              metalness={0.35}
              clearcoat={1}
              transparent
              opacity={0.44}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle radial connector lines to floating micro-nodes */}
      <lineSegments geometry={nodeLineGeo}>
        <lineBasicMaterial color="#38bdf8" transparent opacity={0.2} />
      </lineSegments>

      {/* Floating micro cube & sphere nodes */}
      {MICRO_NODES.map((node, idx) => (
        <mesh key={idx} position={node.pos} rotation={[0.4 * idx, 0.7 * idx, 0.2]}>
          {node.isCube ? (
            <boxGeometry args={[node.size, node.size, node.size]} />
          ) : (
            <sphereGeometry args={[node.size, 16, 16]} />
          )}
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#22d3ee"
            emissiveIntensity={1.4}
            roughness={0.15}
            metalness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}
