import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

import type { SceneQualityTier } from "./uniguide/config";
import { KnowledgeGraph } from "./uniguide/KnowledgeGraph";

interface UniGuideVizProps {
  reducedMotion: boolean;
  inView: boolean;
  quality: SceneQualityTier;
  parallax: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}

/**
 * Page-scroll signal written to a ref (no re-renders) — drives a very subtle
 * rotation/lift so the graph shifts with scroll like the rest of the page.
 */
function useScrollSignal(enabled: boolean): React.RefObject<number> {
  const progress = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const update = (): void => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      progress.current = Math.min(Math.max(window.scrollY / max, 0), 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [enabled]);

  return progress;
}

export function UniGuideViz({
  reducedMotion,
  inView,
  quality,
  parallax,
  mouseRef,
}: UniGuideVizProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef  = useRef(0);
  const scroll   = useScrollSignal(!reducedMotion);
  const camera   = useThree((s) => s.camera);

  useEffect(() => {
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useFrame((_state, rawDelta) => {
    if (reducedMotion || !inView) return;
    const delta = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    const mouse  = mouseRef.current ?? { x: 0, y: 0 };
    const scrollP = scroll.current;

    /* Extremely slow orbital drift — information space, not a spinning object */
    spinRef.current += delta * (quality === "high" ? 0.03 : 0.02);
    const targetTiltX = parallax ? -mouse.y * 0.07 : 0;
    const targetYaw   = parallax ? mouse.x * 0.12 : 0;

    group.rotation.y += ((spinRef.current + targetYaw + (scrollP - 0.5) * 0.22) - group.rotation.y) * delta * 2.2;
    group.rotation.x += (targetTiltX + 0.03 - group.rotation.x) * delta * 2.2;
    group.position.y = Math.sin(performance.now() / 1000 * 0.22) * 0.04 - scrollP * 0.08;

    /* Camera parallax — gentle depth reveal */
    if (parallax) {
      camera.position.x += (mouse.x * 0.24 - camera.position.x) * delta * 1.8;
      camera.position.y += (mouse.y * 0.17 - camera.position.y) * delta * 1.8;
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={groupRef}>
      <KnowledgeGraph quality={quality} reducedMotion={reducedMotion} inView={inView} />
    </group>
  );
}
