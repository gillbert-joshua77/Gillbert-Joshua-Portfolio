import { useEffect } from "react";
import * as THREE from "three";

import { GRAPH_EDGES, PALETTE, curveFor } from "./config";
import { EDGE_FRAG, EDGE_VERT } from "./shaders";

export const CURVE_SEGMENTS = 22;

export interface EdgeResources {
  geo: THREE.BufferGeometry;
  mat: THREE.ShaderMaterial;
  /** Per-edge smoothed violet glow [0..1] — driven by KnowledgeGraph. */
  glow: Float32Array;
  /** Static per-vertex base alpha (fades at the ends of each thread). */
  baseAlpha: Float32Array;
  curves: THREE.QuadraticBezierCurve3[];
}

/** Builds line-segment geometry following gently bent quadratic threads. */
export function buildEdgeResources(): EdgeResources {
  const positions: number[] = [];
  const baseAlpha: number[] = [];
  const curves: THREE.QuadraticBezierCurve3[] = [];

  GRAPH_EDGES.forEach((_, i) => {
    const curve = curveFor(i);
    curves.push(curve);

    for (let s = 0; s < CURVE_SEGMENTS; s++) {
      const p0 = curve.getPoint(s / CURVE_SEGMENTS);
      const p1 = curve.getPoint((s + 1) / CURVE_SEGMENTS);
      positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
      // Hairline fade toward both node anchors
      const a0 = Math.sin((s / CURVE_SEGMENTS) * Math.PI) * 0.42 + 0.05;
      const a1 = Math.sin(((s + 1) / CURVE_SEGMENTS) * Math.PI) * 0.42 + 0.05;
      baseAlpha.push(a0, a1);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("aAlpha", new THREE.Float32BufferAttribute(new Float32Array(baseAlpha), 1));
  geo.setAttribute("aViolet", new THREE.Float32BufferAttribute(new Float32Array(baseAlpha.length), 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader:   EDGE_VERT,
    fragmentShader: EDGE_FRAG,
    uniforms: {
      uInk:     { value: PALETTE.ink.clone() },
      uViolet:  { value: PALETTE.violet.clone() },
      uOpacity: { value: 0 },
    },
    transparent: true,
    depthWrite:  false,
  });

  return {
    geo,
    mat,
    glow: new Float32Array(GRAPH_EDGES.length),
    baseAlpha: new Float32Array(baseAlpha),
    curves,
  };
}

interface GraphConnectionsProps {
  resources: EdgeResources;
}

export function GraphConnections({ resources }: GraphConnectionsProps) {
  useEffect(() => {
    return () => {
      resources.geo.dispose();
      resources.mat.dispose();
    };
  }, [resources]);

  return (
    <lineSegments
      geometry={resources.geo}
      material={resources.mat}
      frustumCulled={false}
      renderOrder={1}
    />
  );
}
