import * as THREE from "three";

/* ── Palette — light editorial ground, restrained violet accent ─────────── */
export const PALETTE = {
  ink: new THREE.Color("#0D0D0D"),
  charcoal: new THREE.Color("#262626"),
  charcoalHover: new THREE.Color("#3A2A55"),
    violet: new THREE.Color("#046A38"),
  violetDeep: new THREE.Color("#722F37"),
  violetGlow: new THREE.Color("#A9B887"),
  grayParticle: new THREE.Color("#6B6B6B"),
} as const;

/* ── Node definitions — irregular 3D arrangement with real depth ────────── */
export type NodeShape = "icosa1" | "icosa0" | "octa" | "tetra";

export interface GraphNodeDef {
  id: string;
  label: string;
  pos: [number, number, number];
  shape: NodeShape;
  radius: number;
  floatPhase: number;
  labelOffset: [number, number, number];
}

export const GRAPH_NODES: GraphNodeDef[] = [
  { id: "core",     label: "UNIGUIDE AI", pos: [0, -0.05, 0],       shape: "icosa1", radius: 0.30, floatPhase: 0.0,  labelOffset: [0, 0.5, 0] },
  { id: "student",  label: "STUDENT",     pos: [-0.55, -1.28, 0.75], shape: "octa",   radius: 0.13, floatPhase: 1.7,  labelOffset: [0, -0.34, 0] },
  { id: "college",  label: "COLLEGE",     pos: [-1.68, 0.78, -0.45], shape: "icosa0", radius: 0.12, floatPhase: 3.1,  labelOffset: [-0.18, 0.32, 0] },
  { id: "courses",  label: "COURSES",     pos: [-1.08, -0.82, 0.35], shape: "octa",   radius: 0.11, floatPhase: 4.4,  labelOffset: [-0.1, -0.32, 0] },
  { id: "skills",   label: "SKILLS",      pos: [1.18, 0.98, 0.25],   shape: "tetra",  radius: 0.14, floatPhase: 2.3,  labelOffset: [0.16, 0.34, 0] },
  { id: "career",   label: "CAREER",      pos: [0.38, 1.68, -0.55],  shape: "octa",   radius: 0.12, floatPhase: 5.2,  labelOffset: [0, 0.32, 0] },
  { id: "jobs",     label: "JOBS",        pos: [1.78, 0.35, -0.85],  shape: "icosa0", radius: 0.12, floatPhase: 0.9,  labelOffset: [0.22, 0.24, 0] },
  { id: "guidance", label: "GUIDANCE",    pos: [0.95, -0.95, 0.55],  shape: "tetra",  radius: 0.12, floatPhase: 3.9,  labelOffset: [0.14, -0.32, 0] },
];

export interface GraphEdgeDef {
  a: string;
  b: string;
  /** Spokes radiate from the central node; links connect satellites. */
  kind: "spoke" | "link";
  /** Whether data particles travel along this edge. */
  particle: boolean;
}

export const GRAPH_EDGES: GraphEdgeDef[] = [
  { a: "core",     b: "student",  kind: "spoke", particle: true },
  { a: "core",     b: "college",  kind: "spoke", particle: true },
  { a: "core",     b: "courses",  kind: "spoke", particle: true },
  { a: "core",     b: "skills",   kind: "spoke", particle: true },
  { a: "core",     b: "career",   kind: "spoke", particle: true },
  { a: "core",     b: "jobs",     kind: "spoke", particle: false },
  { a: "core",     b: "guidance", kind: "spoke", particle: true },
  { a: "student",  b: "college",  kind: "link",  particle: false },
  { a: "courses",  b: "skills",   kind: "link",  particle: true },
  { a: "skills",   b: "career",   kind: "link",  particle: true },
  { a: "career",   b: "jobs",     kind: "link",  particle: false },
];

/** Edges that carry particles on reduced quality tiers. */
const LOW_PARTICLE_EDGES = new Set(["core>student", "core>courses", "core>skills", "core>career"]);

export function edgeAllowsParticles(edge: GraphEdgeDef, quality: SceneQualityTier): boolean {
  if (quality === "high") return edge.particle;
  return edge.kind === "spoke" && LOW_PARTICLE_EDGES.has(`${edge.a}>${edge.b}`);
}

export type SceneQualityTier = "high" | "low";

export const NODE_INDEX: Record<string, number> = Object.fromEntries(
  GRAPH_NODES.map((n, i) => [n.id, i]),
);

/** Adjacency map used to emphasize connected nodes/edges on hover. */
export const ADJACENCY: Record<string, Set<string>> = (() => {
  const map: Record<string, Set<string>> = {};
  GRAPH_NODES.forEach((n) => { map[n.id] = new Set(); });
  GRAPH_EDGES.forEach((e) => {
    map[e.a]?.add(e.b);
    map[e.b]?.add(e.a);
  });
  return map;
})();

export function isIncident(edgeIndex: number, nodeId: string): boolean {
  const e = GRAPH_EDGES[edgeIndex];
  return e.a === nodeId || e.b === nodeId;
}

/* ── Deterministic pseudo-random for organic-but-stable curve bends ─────── */
function hash01(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Builds the quadratic bezier control point for an edge — a gentle lateral
 * bend so connections read as organic threads instead of a corporate diagram.
 */
export function curveFor(edgeIndex: number): THREE.QuadraticBezierCurve3 {
  const e = GRAPH_EDGES[edgeIndex];
  const na = GRAPH_NODES[NODE_INDEX[e.a]!];
  const nb = GRAPH_NODES[NODE_INDEX[e.b]!];
  const start = new THREE.Vector3(...na.pos);
  const end = new THREE.Vector3(...nb.pos);
  const mid = start.clone().add(end).multiplyScalar(0.5);

  const s = edgeIndex * 31 + 17;
  const bend = new THREE.Vector3(
    (hash01(s) - 0.5) * 0.5,
    (hash01(s + 7) - 0.5) * 0.5,
    (hash01(s + 13) - 0.5) * 0.5,
  );
  // Keep the bend perpendicular-ish to the connection so arcs stay readable
  const dir = end.clone().sub(start).normalize();
  bend.addScaledVector(dir, -bend.dot(dir));

  return new THREE.QuadraticBezierCurve3(start, mid.add(bend.multiplyScalar(0.55)), end);
}
