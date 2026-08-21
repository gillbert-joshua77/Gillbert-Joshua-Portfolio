import { Suspense, lazy } from "react";

import { SceneErrorBoundary } from "./SceneErrorBoundary";
import type { CoreSceneProps } from "./types";

const AICoreScene = lazy(() => import("./AICoreScene"));

export function LazyAICore(props: CoreSceneProps) {
  return (
    <SceneErrorBoundary>
      <Suspense fallback={null}>
        <AICoreScene {...props} />
      </Suspense>
    </SceneErrorBoundary>
  );
}
