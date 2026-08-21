import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { motion } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useNormalizedMouse } from "@/hooks/useNormalizedMouse";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { CoreObject } from "./CoreObject";
import { OrbitRings } from "./OrbitRings";
import { Starfield } from "./Starfield";
import type { CoreGroupProps, CoreSceneProps, SceneQuality } from "./types";

const QUALITY_PRESETS: Record<
  SceneQuality,
  { stars: number; rings: [number, number]; detail: number; amp: number; dpr: [number, number] }
> = {
  high: { stars: 1300, rings: [1100, 750], detail: 32, amp: 0.34, dpr: [1, 1.75] },
  low: { stars: 480, rings: [420, 300], detail: 14, amp: 0.3, dpr: [1, 1.25] },
};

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

    const damp = 1 - Math.exp(-delta * 2.4);
    const scrollProgress = Math.min(window.scrollY / window.innerHeight, 1.2);
    const mouse = mouseRef.current;

    const targetRotX = mouse.y * 0.14;
    const targetRotY = mouse.x * 0.22 + scrollProgress * 0.85;
    group.rotation.x += (targetRotX - group.rotation.x) * damp;
    group.rotation.y += (targetRotY - group.rotation.y) * damp;
    group.position.y += (scrollProgress * 1.5 - group.position.y) * damp;

    const targetScale = 1 - scrollProgress * 0.16;
    group.scale.addScalar((targetScale - group.scale.x) * damp);

    const camera = state.camera;
    camera.position.x += (mouse.x * 0.35 - camera.position.x) * damp * 0.6;
    camera.position.y += (0.1 + mouse.y * 0.22 - camera.position.y) * damp * 0.6;
    camera.lookAt(0, 0, 0);
  });

  return <group ref={groupRef}>{children}</group>;
}

function SceneContents({ reducedMotion, quality }: CoreGroupProps) {
  const preset = QUALITY_PRESETS[quality];
  const mouseRef = useNormalizedMouse(!reducedMotion);

  return (
    <>
      <Rig mouseRef={mouseRef} reducedMotion={reducedMotion}>
        <Starfield count={preset.stars} reducedMotion={reducedMotion} />
        <CoreObject detail={preset.detail} amp={preset.amp} reducedMotion={reducedMotion} />
        <OrbitRings counts={preset.rings} reducedMotion={reducedMotion} />
      </Rig>
    </>
  );
}

export default function AICoreScene({ active }: CoreSceneProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px) and (pointer: fine)");
  const [degraded, setDegraded] = useState(false);

  const quality: SceneQuality = !isDesktop || degraded ? "low" : "high";
  const preset = QUALITY_PRESETS[quality];

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 1.05 }}
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 1.05 }}
      transition={{ duration: 2.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <Canvas
        dpr={preset.dpr}
        camera={{ position: [0, 0.1, 7], fov: 42 }}
        gl={{
          antialias: isDesktop,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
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
