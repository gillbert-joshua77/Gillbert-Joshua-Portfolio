import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNormalizedMouse } from "@/hooks/useNormalizedMouse";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { POINTS_VERTEX, POINTS_FRAGMENT } from "./shaders/points";

import { CoreObject } from "./CoreObject";
import type { CoreGroupProps, CoreSceneProps, SceneQuality } from "./types";

const QUALITY_PRESETS: Record<
  SceneQuality,
  { dust: number; dpr: [number, number]; shadowRes: number }
> = {
  high: { dust: 150, dpr: [1, 1.75], shadowRes: 512 },
  low:  { dust:  60, dpr: [1, 1.25], shadowRes: 256 },
};

// ─── Faint studio dust inside the hero canvas ───────────────────────────────
function StudioDust({ count, reducedMotion }: { count: number; reducedMotion: boolean }) {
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
      scales[i] = Math.pow(Math.random(), 3) * 1.0 + 0.08;
      phases[i] = Math.random() * 30;
      mixes[i]  = Math.random() < 0.18 ? 0.85 : Math.random() * 0.22;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale",   new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aMix",     new THREE.BufferAttribute(mixes, 1));

    // Normal blending with graphite/violet motes — reads on a light ground
    const mat = new THREE.ShaderMaterial({
      vertexShader:   POINTS_VERTEX,
      fragmentShader: POINTS_FRAGMENT,
      uniforms: {
        uTime:   { value: 0 },
        uSize:   { value: 1.15 },
        uColorA: { value: new THREE.Color("#b3aec2") },
        uColorB: { value: new THREE.Color("#722F37") },
      },
      transparent: true,
      blending:    THREE.NormalBlending,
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
      g.rotation.y += delta * 0.01;
      g.rotation.x += delta * 0.003;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

// ─── Camera / scene rig — soft mouse parallax + scroll drift ────────────────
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

    const damp = 1 - Math.exp(-delta * 2.0);
    const scrollProgress = Math.min(window.scrollY / window.innerHeight, 1.4);
    const mouse = mouseRef.current;

    // Scroll: rotate gently into depth + rise + recede
    const targetRotX = mouse.y * 0.1 + scrollProgress * 0.05;
    const targetRotY = mouse.x * 0.16 + scrollProgress * 0.55;
    group.rotation.x += (targetRotX - group.rotation.x) * damp;
    group.rotation.y += (targetRotY - group.rotation.y) * damp;

    const targetY = scrollProgress * 1.5;
    const targetZ = -scrollProgress * 0.45;
    group.position.y += (targetY - group.position.y) * damp;
    group.position.z += (targetZ - group.position.z) * damp;

    const targetScale = Math.max(1 - scrollProgress * 0.16, 0.66);
    group.scale.addScalar((targetScale - group.scale.x) * damp);

    // Camera soft parallax
    const camera = state.camera;
    camera.position.x += (mouse.x * 0.22 - camera.position.x) * damp * 0.5;
    camera.position.y += (0.06 + mouse.y * 0.14 - camera.position.y) * damp * 0.5;
    camera.lookAt(0, 0, 0);
  });

  return <group ref={groupRef}>{children}</group>;
}

function SceneContents({ reducedMotion, quality }: CoreGroupProps) {
  const preset   = QUALITY_PRESETS[quality];
  const mouseRef = useNormalizedMouse(!reducedMotion);
  const high     = quality === "high";

  return (
    <>
      {/* Soft studio lighting */}
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 7, 4]} intensity={1.15} />
      <directionalLight position={[-6, -3, -5]} intensity={0.32} color="#d9cdf6" />

      {/* Local static studio environment for reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.1} position={[0, 4, 3]} scale={[7, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.0} position={[-5, 1, -2]} rotation-y={Math.PI / 2} scale={[6, 2.4, 1]} color="#efeaff" />
        <Lightformer form="circle" intensity={1.3} position={[4.5, -2, 2]} scale={3.2} color="#f5f2fc" />
      </Environment>

      <Rig mouseRef={mouseRef} reducedMotion={reducedMotion}>
        <CoreObject quality={quality} reducedMotion={reducedMotion} mouseRef={mouseRef} />
      </Rig>

      {/* Grounded soft shadow — outside the moving rig */}
      {high ? (
        <ContactShadows
          position={[0, -2.62, 0]}
          opacity={0.26}
          scale={11}
          blur={2.8}
          far={4.4}
          resolution={preset.shadowRes}
          color="#332c48"
        />
      ) : null}

      <StudioDust count={preset.dust} reducedMotion={reducedMotion} />
    </>
  );
}

export default function AICoreScene({ active }: CoreSceneProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop     = useMediaQuery("(min-width: 768px) and (pointer: fine)");
  const [degraded, setDegraded] = useState(false);

  const quality: SceneQuality = !isDesktop || degraded ? "low" : "high";
  const preset = QUALITY_PRESETS[quality];

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 1.05 }}
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.05 }}
      transition={{ duration: 2.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      <Canvas
        dpr={preset.dpr}
        camera={{ position: [0, 0.06, 7.4], fov: 38 }}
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
