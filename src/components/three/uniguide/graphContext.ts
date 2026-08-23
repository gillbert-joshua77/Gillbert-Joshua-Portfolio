import { createContext, useContext } from "react";
import type * as THREE from "three";

import type { SceneQualityTier } from "./config";

/**
 * Node runtime handle registered by GraphNode and consumed by the
 * centralized animation loop inside KnowledgeGraph.
 */
export interface NodeHandle {
  id: string;
  group: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  cage?: THREE.Mesh;
  glowMat?: THREE.SpriteMaterial;
  /** Smoothed interaction values — lerped every frame. */
  cur: {
    scale: number;
    opacity: number;
    tint: number;
    push: number;
  };
}

export interface GraphContextValue {
  hovered: string | null;
  setHovered: (id: string | null) => void;
  quality: SceneQualityTier;
  reducedMotion: boolean;
  inView: boolean;
  registerNode: (handle: NodeHandle) => () => void;
}

export const GraphContext = createContext<GraphContextValue | null>(null);

export function useGraphContext(): GraphContextValue {
  const ctx = useContext(GraphContext);
  if (!ctx) throw new Error("Graph components must be rendered inside <KnowledgeGraph>");
  return ctx;
}
