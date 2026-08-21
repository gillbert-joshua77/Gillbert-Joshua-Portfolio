import { Canvas } from "@react-three/fiber";
import { Suspense, lazy } from "react";

import { useNormalizedMouse } from "@/hooks/useNormalizedMouse";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const UniGuideVizScene = lazy(() =>
  import("./UniGuideViz").then(m => ({ default: m.UniGuideViz })),
);

export type ProjectVizType = "uniguide";

interface ProjectCanvasProps {
  inView: boolean;
}

function VizScene({
  inView,
  reducedMotion,
}: {
  inView: boolean;
  reducedMotion: boolean;
}) {
  const mouseRef = useNormalizedMouse(!reducedMotion);

  return (
    <UniGuideVizScene
      reducedMotion={reducedMotion}
      inView={inView}
      mouseRef={mouseRef}
    />
  );
}

export function ProjectCanvas({ inView }: ProjectCanvasProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop     = useMediaQuery("(min-width: 768px) and (pointer: fine)");

  // Don't render 3D on mobile — show nothing (parent will show gradient)
  if (!isDesktop) return null;

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.5], fov: 46 }}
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
        <VizScene inView={inView} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}
