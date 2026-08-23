import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { ADJACENCY, GRAPH_EDGES, GRAPH_NODES, PALETTE, isIncident } from "./config";
import { GraphContext, type NodeHandle } from "./graphContext";
import { GraphNode } from "./GraphNode";
import { CURVE_SEGMENTS, buildEdgeResources, GraphConnections } from "./GraphConnections";
import { buildParticleResources, DataParticles } from "./DataParticles";
import { GraphLabels } from "./GraphLabels";

export interface KnowledgeGraphProps {
  quality: "high" | "low";
  reducedMotion: boolean;
  inView: boolean;
}

const VERTEX_STRIDE = CURVE_SEGMENTS * 2;

export function KnowledgeGraph({ quality, reducedMotion, inView }: KnowledgeGraphProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const invalidate = useThree((s) => s.invalidate);

  const handles    = useRef(new Map<string, NodeHandle>());
  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;

  const registerNode = useMemo(() => {
    return (handle: NodeHandle) => {
      handles.current.set(handle.id, handle);
      return () => {
        handles.current.delete(handle.id);
      };
    };
  }, []);

  const edges     = useMemo(() => buildEdgeResources(), []);
  const particles = useMemo(
    () => buildParticleResources(edges.curves, quality),
    [edges, quality],
  );

  const defsById = useMemo(() => new Map(GRAPH_NODES.map((n) => [n.id, n])), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  /* Smoothed global states */
  const activeCur = useRef(0);                 // "system active" amount (core hover)
  const fadeCur   = useRef(inView ? 1 : 0);    // whole-graph visibility
  const speedCur  = useRef(1);                 // particle flow multiplier
  const timeCur   = useRef(0);

  const ctxValue = useMemo(
    () => ({ hovered, setHovered, quality, reducedMotion, inView, registerNode }),
    [hovered, quality, reducedMotion, inView, registerNode],
  );

  /* ── Centralized interaction / animation step ───────────────────────────── */
  const updateRef = useRef<(delta: number, instant: boolean) => void>(() => {});

  updateRef.current = (delta: number, instant: boolean) => {
    const t     = timeCur.current;
    const h     = hoveredRef.current;
    const kSlow = instant ? 1 : Math.min(delta * 5, 1);
    const kFast = instant ? 1 : Math.min(delta * 7, 1);

    fadeCur.current  += ((inView ? 1 : 0) - fadeCur.current) * kSlow;
    activeCur.current += ((h === "core" ? 1 : 0) - activeCur.current) * kFast;
    speedCur.current += ((h === "core" ? 1.75 : 1) - speedCur.current) * kSlow;

    const floatAmp = reducedMotion ? 0 : quality === "high" ? 0.05 : 0.032;

    /* Nodes */
    for (const node of handles.current.values()) {
      const def = defsById.get(node.id);
      if (!def) continue;
      const cur = node.cur;

      const isH         = h === node.id;
      const isConnected = h != null && !isH && (ADJACENCY[h]?.has(node.id) ?? false);
      const dimmed      = h != null && !isH && !isConnected;
      const isCoreNode  = node.id === "core";

      const scaleT = isCoreNode
        ? (isH ? 1.14 : 1)
        : isH ? 1.22 : isConnected ? 1.08 : dimmed ? 0.92 : 1;
      const opacityT = dimmed ? 0.42 : 1;
      const tintT    = isCoreNode ? 0 : isH ? 0.9 : isConnected ? 0.3 : 0;
      const pushT    = !isCoreNode && h === "core" && isConnected ? 0.16 : 0;

      cur.scale   += (scaleT - cur.scale) * kFast;
      cur.opacity += (opacityT - cur.opacity) * kFast;
      cur.tint    += (tintT - cur.tint) * kFast;
      cur.push    += (pushT - cur.push) * kSlow;

      const fx = Math.sin(t * 0.5 + def.floatPhase) * floatAmp;
      const fy = Math.sin(t * 0.62 + def.floatPhase * 1.7) * floatAmp * 0.8;
      const fz = Math.cos(t * 0.44 + def.floatPhase) * floatAmp * 0.7;

      const len = Math.hypot(def.pos[0], def.pos[1], def.pos[2]) || 1;
      node.group.position.set(
        def.pos[0] + fx + (def.pos[0] / len) * cur.push,
        def.pos[1] + fy + (def.pos[1] / len) * cur.push,
        def.pos[2] + fz + (def.pos[2] / len) * cur.push,
      );
      node.group.scale.setScalar(cur.scale);
      node.bodyMat.opacity = cur.opacity * fadeCur.current;

      if (isCoreNode) {
        node.bodyMat.emissiveIntensity = 0.3 + activeCur.current * 0.26;
        if (node.glowMat) node.glowMat.opacity = (0.24 + activeCur.current * 0.16) * fadeCur.current;
        if (node.cage && !reducedMotion) {
          node.cage.rotation.y = t * 0.14;
          node.cage.rotation.x = t * 0.06;
        }
      } else {
        tmpColor.copy(PALETTE.charcoal).lerp(PALETTE.charcoalHover, cur.tint);
        node.bodyMat.color.copy(tmpColor);
        node.bodyMat.emissiveIntensity = cur.tint * 0.18;
      }
    }

    /* Connections — ink threads warming toward violet */
    const aVioletAttr = edges.geo.getAttribute("aViolet") as THREE.BufferAttribute;
    const aAlphaAttr  = edges.geo.getAttribute("aAlpha") as THREE.BufferAttribute;
    const violetArr   = aVioletAttr.array as Float32Array;
    const alphaArr    = aAlphaAttr.array as Float32Array;

    for (let i = 0; i < GRAPH_EDGES.length; i++) {
      const edge     = GRAPH_EDGES[i]!;
      const incident = h != null && isIncident(i, h);
      const glowT =
        h == null
          ? 0.06 + 0.04 * Math.sin(t * 0.8 + i * 1.3)
          : incident
            ? (edge.kind === "spoke" ? 1 : 0.85)
            : h === "core"
              ? 0.42
              : 0.05;

      edges.glow[i] = (edges.glow[i] ?? 0) + (glowT - (edges.glow[i] ?? 0)) * kFast;

      const g = edges.glow[i]!;
      const start = i * VERTEX_STRIDE;
      for (let v = 0; v < VERTEX_STRIDE; v++) {
        violetArr[start + v] = g;
        alphaArr[start + v] =
          (edges.baseAlpha[start + v] ?? 0) * (0.55 + 0.9 * g) * fadeCur.current;
      }
    }
    aVioletAttr.needsUpdate = true;
    aAlphaAttr.needsUpdate  = true;
    edges.mat.uniforms.uOpacity.value = fadeCur.current;

    /* Data particles — slow information flow through the system */
    particles.mat.uniforms.uTime.value = t;
    particles.mat.uniforms.uSpeedScale.value = speedCur.current;
    particles.mat.uniforms.uFade.value = fadeCur.current;
  };

  useFrame((_state, rawDelta) => {
    if (reducedMotion || !inView) return;
    const delta = Math.min(rawDelta, 0.05);
    timeCur.current += delta;
    updateRef.current(delta, false);
  });

  /* Reduced motion / out-of-view: snap to target state and render once */
  useEffect(() => {
    if (!reducedMotion) return;
    updateRef.current(0, true);
    invalidate();
  }, [hovered, inView, reducedMotion, invalidate]);

  return (
    <GraphContext.Provider value={ctxValue}>
      <ambientLight intensity={0.95} />
      <directionalLight position={[3, 4, 5]} intensity={1.15} />
      <directionalLight position={[-4, -2, -3]} intensity={0.35} />

      <group>
        <GraphConnections resources={edges} />
        <DataParticles resources={particles} />
        {GRAPH_NODES.map((def) => (
          <GraphNode key={def.id} def={def} />
        ))}
        <GraphLabels />
      </group>
    </GraphContext.Provider>
  );
}
