import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createPointsMaterial } from "./pointClouds";

interface StarfieldProps {
  count: number;
  reducedMotion: boolean;
}

// Build layered depth cloud: 3 shells at different radii with different sizes/brightness
function buildDepthCloud(count: number): THREE.BufferGeometry {
  const total = count;
  const positions = new Float32Array(total * 3);
  const scales    = new Float32Array(total);
  const phases    = new Float32Array(total);
  const mixes     = new Float32Array(total);
  const depths    = new Float32Array(total); // extra per-particle depth layer

  for (let i = 0; i < total; i++) {
    // Distribute across 3 depth shells: near (5-9), mid (9-14), far (14-22)
    const shell = i % 3;
    const [rMin, rMax] = shell === 0 ? [5, 9] : shell === 1 ? [9, 14] : [14, 22];

    const dir = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
    ).normalize();
    const r = rMin + Math.random() * (rMax - rMin);

    positions[i * 3]     = dir.x * r;
    positions[i * 3 + 1] = dir.y * r * 0.65; // slight vertical compression
    positions[i * 3 + 2] = dir.z * r;

    // Near particles are larger, far ones micro-sized — creates optical depth
    const depthFactor = 1 - (r - 5) / 17;
    scales[i] = Math.pow(Math.random(), 2.4) * depthFactor * 1.6 + 0.15;
    phases[i] = Math.random() * 20;
    depths[i] = depthFactor;

    // Near: brighter violet tint; far: grey/mist
    mixes[i] = shell === 0
      ? 0.6 + Math.random() * 0.4   // near — more accent colour
      : shell === 1
        ? Math.random() * 0.4
        : Math.random() * 0.12;     // far — nearly grey
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aScale",   new THREE.BufferAttribute(scales, 1));
  geo.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aMix",     new THREE.BufferAttribute(mixes, 1));
  return geo;
}

export function Starfield({ count, reducedMotion }: StarfieldProps) {
  const groupRef  = useRef<THREE.Group>(null);

  const { geometry, material } = useMemo(() => ({
    geometry: buildDepthCloud(count),
    material: createPointsMaterial("#d4cfdf", "#8b5cf6", 2.1),
  }), [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    material.uniforms.uTime.value = state.clock.getElapsedTime();
    const group = groupRef.current;
    if (group) {
      // Very slow drift — feels like the camera is moving through space, not a spinning sphere
      group.rotation.y += delta * 0.006;
      group.rotation.x += delta * 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
