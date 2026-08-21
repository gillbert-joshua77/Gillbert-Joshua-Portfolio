import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNormalizedMouse } from "@/hooks/useNormalizedMouse";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { POINTS_VERTEX, POINTS_FRAGMENT } from "./shaders/points";

import { CoreObject } from "./CoreObject";
import { OrbitRings } from "./OrbitRings";
import { Starfield } from "./Starfield";
import type { CoreGroupProps, CoreSceneProps, SceneQuality } from "./types";

const QUALITY_PRESETS: Record<
  SceneQuality,
  { stars: number; rings: [number, number]; detail: number; amp: number; dpr: [number, number] }
> = {
  high: { stars: 1400, rings: [1200, 820], detail: 7,  amp: 0.28, dpr: [1, 1.75] },
  low:  { stars:  520, rings: [ 440, 320], detail: 4,  amp: 0.24, dpr: [1, 1.25] },
};

// ─── Ambient dust inside the hero canvas ────────────────────────────────────
function AmbientDustParticles({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales    = new Float32Array(count);
    const phases    = new Float32Array(count);
    const mixes     = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      scales[i] = Math.pow(Math.random(), 3) * 1.1 + 0.1;
      phases[i] = Math.random() * 30;
      mixes[i]  = Math.random() < 0.2 ? 0.9 : Math.random() * 0.2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale",   new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aMix",     new THREE.BufferAttribute(mixes, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader:   POINTS_VERTEX,
      fragmentShader: POINTS_FRAGMENT,
      uniforms: {
        uTime:   { value: 0 },
        uSize:   { value: 1.3 },
        uColorA: { value: new THREE.Color("#e8e4f0") },
        uColorB: { value: new THREE.Color("#7c3aed") },
      },
      transparent: true,
      blending:    THREE.AdditiveBlending,
      depthWrite:  false,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => { geometry.dispose(); material.dispose(); };
  }, [geometry, material]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    material.uniforms.uTime.value = state.clock.getElapsedTime();
    const g = groupRef.current;
    if (g) {
      g.rotation.y += delta * 0.012;
      g.rotation.x += delta * 0.004;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

// ─── Camera / scene rig ─────────────────────────────────────────────────────
function Rig({
  mouseRef,
  reducedMotion,
  children,
}: {
  mouseRef: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const group = groupRef.current;
    if (!group) return;

    const damp = 1 - Math.exp(-delta * 2.2);
    const scrollProgress = Math.min(window.scrollY / window.innerHeight, 1.4);
    const mouse = mouseRef.current;

    // Scroll: rotate object into depth + rise + shrink
    const targetRotX = mouse.y * 0.12 + scrollProgress * 0.06;
    const targetRotY = mouse.x * 0.18 + scrollProgress * 0.7;
    group.rotation.x += (targetRotX - group.rotation.x) * damp;
    group.rotation.y += (targetRotY - group.rotation.y) * damp;

    // Scroll: move up and back slightly — creates parallax depth
    const targetY = scrollProgress * 1.8;
    const targetZ = -scrollProgress * 0.5;
    group.position.y += (targetY - group.position.y) * damp;
    group.position.z += (targetZ - group.position.z) * damp;

    // Scroll: contract scale
    const targetScale = Math.max(1 - scrollProgress * 0.18, 0.6);
    group.scale.addScalar((targetScale - group.scale.x) * damp);

    // Camera soft parallax — mouse moves camera very slightly
    const camera = state.camera;
    camera.position.x += (mouse.x * 0.28 - camera.position.x) * damp * 0.5;
    camera.position.y += (0.08 + mouse.y * 0.18 - camera.position.y) * damp * 0.5;
    camera.lookAt(0, 0, 0);
  });

  return <group ref={groupRef}>{children}</group>;
}

function SceneContents({ reducedMotion, quality }: CoreGroupProps) {
  const preset   = QUALITY_PRESETS[quality];
  const mouseRef = useNormalizedMouse(!reducedMotion);
  const dustCount = quality === "high" ? 180 : 80;

  return (
    <>
      <Rig mouseRef={mouseRef} reducedMotion={reducedMotion}>
        <Starfield count={preset.stars} reducedMotion={reducedMotion} />
        <CoreObject
          detail={preset.detail}
          amp={preset.amp}
          reducedMotion={reducedMotion}
          mouseRef={mouseRef}
        />
        <OrbitRings counts={preset.rings} reducedMotion={reducedMotion} />
        <AmbientDustParticles count={dustCount} reducedMotion={reducedMotion} />
      </Rig>
    </>
  );
}

export default function AICoreScene({ active }: CoreSceneProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop     = useMediaQuery("(min-width: 768px) and (pointer: fine)");
  const [degraded, setDegraded] = useState(false);

  const quality: SceneQuality = !isDesktop || degraded ? "low" : "high";
  const preset  = QUALITY_PRESETS[quality];

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.06 }}
      transition={{ duration: 2.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      <Canvas
        dpr={preset.dpr}
        camera={{ position: [0, 0.08, 7.2], fov: 40 }}
        gl={{
          antialias:         isDesktop,
          alpha:             true,
          powerPreference:   "high-performance",
          stencil:           false,
          depth:             true,
        }}
        frameloop={reducedMotion ? "demand" : "always"}
        style={{ background: "transparent" }}
      >
        <PerformanceMonitor onDecline={() => setDegraded(true)} />
        <SceneContents reducedMotion={reducedMotion} quality={quality} />
      </Canvas>
    </motion.div>
  );
}
