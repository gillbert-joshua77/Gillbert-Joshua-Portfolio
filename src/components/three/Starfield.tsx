import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { buildShellGeometry, createPointsMaterial } from "./pointClouds";

interface StarfieldProps {
  count: number;
  reducedMotion: boolean;
}

export function Starfield({ count, reducedMotion }: StarfieldProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { geometry, material } = useMemo(() => {
    return {
      geometry: buildShellGeometry(count, 6.5, 15),
      material: createPointsMaterial("#c9c4d4", "#7c3aed", 1.9),
    };
  }, [count]);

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
      group.rotation.y += delta * 0.008;
      group.rotation.x += delta * 0.003;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
