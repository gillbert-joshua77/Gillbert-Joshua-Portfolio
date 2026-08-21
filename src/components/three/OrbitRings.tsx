import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { buildRingGeometry, createPointsMaterial } from "./pointClouds";

interface OrbitRingsProps {
  counts: [number, number];
  reducedMotion: boolean;
}

interface RingConfig {
  count: number;
  radius: number;
  thickness: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  size: number;
  colorA: string;
  colorB: string;
}

const RING_CONFIGS: RingConfig[] = [
  {
    count: 0,
    radius: 2.55,
    thickness: 0.22,
    tiltX: 1.12,
    tiltZ: -0.18,
    speed: 0.1,
    size: 2.6,
    colorA: "#d7d0e8",
    colorB: "#7c3aed",
  },
  {
    count: 0,
    radius: 3.35,
    thickness: 0.34,
    tiltX: 1.95,
    tiltZ: 0.42,
    speed: -0.065,
    size: 2.1,
    colorA: "#9a8fb8",
    colorB: "#a78bfa",
  },
];

export function OrbitRings({ counts, reducedMotion }: OrbitRingsProps) {
  const ringRefs = useRef<(THREE.Object3D | null)[]>([]);

  const rings = useMemo(
    () =>
      RING_CONFIGS.map((config, index) => {
        const geometry = buildRingGeometry(counts[index], config.radius, config.thickness);
        const material = createPointsMaterial(config.colorA, config.colorB, config.size);
        return { geometry, material, config };
      }),
    [counts],
  );

  useEffect(() => {
    return () => {
      rings.forEach((ring) => {
        ring.geometry.dispose();
        ring.material.dispose();
      });
    };
  }, [rings]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const elapsed = state.clock.getElapsedTime();
    rings.forEach((ring, index) => {
      ring.material.uniforms.uTime.value = elapsed;
      const points = ringRefs.current[index];
      if (points) {
        points.rotation.y += delta * ring.config.speed;
      }
    });
  });

  return (
    <group>
      {rings.map((ring, index) => (
        <group
          key={index}
          rotation={[ring.config.tiltX, 0, ring.config.tiltZ]}
        >
          <points
            ref={(node) => {
              ringRefs.current[index] = node;
            }}
            geometry={ring.geometry}
            material={ring.material}
            frustumCulled={false}
          />
        </group>
      ))}
    </group>
  );
}
