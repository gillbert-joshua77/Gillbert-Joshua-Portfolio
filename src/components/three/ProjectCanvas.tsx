import { Canvas } from "@react-three/fiber";
import { Suspense, lazy } from "react";

import { useNormalizedMouse } from "@/hooks/useNormalizedMouse";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import { SceneErrorBoundary } from "./SceneErrorBoundary";
import type { SceneQualityTier } from "./uniguide/config";

const UniGuideVizScene = lazy(() =>
  import("./UniGuideViz").then(m => ({ default: m.UniGuideViz })),
);

interface ProjectCanvasProps {
  inView: boolean;
}

function VizScene({
  inView,
  reducedMotion,
  quality,
}: {
  inView: boolean;
  reducedMotion: boolean;
  quality: SceneQualityTier;
}) {
  const parallax = quality === "high" && !reducedMotion;
  const mouseRef = useNormalizedMouse(parallax);

  return (
    <UniGuideVizScene
      reducedMotion={reducedMotion}
      inView={inView}
      quality={quality}
      parallax={parallax}
      mouseRef={mouseRef}
    />
  );
}

export function ProjectCanvas({ inView }: ProjectCanvasProps) {
  const reducedMotion = usePrefersReducedMotion();
  // Full experience on fine-pointer desktops; simplified elsewhere.
  const isFullExperience = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  const quality: SceneQualityTier = isFullExperience ? "high" : "low";

  return (
    <SceneErrorBoundary>
      <Canvas
        dpr={isFullExperience ? [1, 1.5] : [1, 1.25]}
        camera={{ position: [0, 0, isFullExperience ? 5.5 : 6.75], fov: 46 }}
        gl={{
          antialias:       false,
          alpha:           true,
          powerPreference: "high-performance",
          stencil:         false,
        }}
        frameloop={reducedMotion || !inView ? "demand" : "always"}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <SceneErrorBoundary>
            <VizScene inView={inView} reducedMotion={reducedMotion} quality={quality} />
          </SceneErrorBoundary>
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
