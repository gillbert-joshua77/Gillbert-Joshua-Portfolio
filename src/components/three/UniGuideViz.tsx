import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { SIMPLEX_NOISE } from "./shaders/noise";

interface UniGuideVizProps {
  reducedMotion: boolean;
  inView: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}

// ─── Shaders ─────────────────────────────────────────────────────────────
const KNOWLEDGE_NODE_VERT = /* glsl */ `
uniform float uTime;
attribute float aSize;
attribute float aPhase;
attribute vec3  aColor;

varying vec3  vColor;
varying float vAlpha;

${SIMPLEX_NOISE}

void main() {
  vColor = aColor;

  // Each knowledge node gently floats with unique phase
  float drift = snoise(position * 0.6 + uTime * 0.18 + aPhase) * 0.12;
  vec3 pos = position + vec3(drift, drift * 0.7, drift * 0.5);

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  // Depth-based size — closer nodes appear larger
  float depthScale = 280.0 / -mvPos.z;
  gl_PointSize = aSize * depthScale * (0.85 + 0.15 * sin(uTime * 1.2 + aPhase * 3.14));
  gl_Position  = projectionMatrix * mvPos;
  vAlpha = 0.7 + 0.3 * sin(uTime * 0.9 + aPhase * 5.0);
}
`;

const KNOWLEDGE_NODE_FRAG = /* glsl */ `
varying vec3  vColor;
varying float vAlpha;

void main() {
  vec2 uv  = gl_PointCoord - 0.5;
  float d  = length(uv);
  if (d > 0.5) discard;

  // Solid core + fine ring — information nodes that read on a light ground
  float core = smoothstep(0.5, 0.0, d);
  float ring = smoothstep(0.18, 0.12, abs(d - 0.28)) * 0.5;
  float alpha = (core * 0.92 + ring) * vAlpha;

  gl_FragColor = vec4(vColor, clamp(alpha, 0.0, 1.0));
}
`;

const FLOW_VERT = /* glsl */ `
uniform float uTime;
attribute vec3  aStart;
attribute vec3  aEnd;
attribute float aSpeed;
attribute float aPhase;

varying float vAlpha;

void main() {
  // Particles travel along their connection path
  float t   = mod(uTime * aSpeed + aPhase, 1.0);
  float fade = sin(t * 3.14159);
  vAlpha = fade * 0.65;

  vec3 pos = mix(aStart, aEnd, t);
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = 2.5 * (280.0 / -mvPos.z) * (0.6 + 0.4 * fade);
  gl_Position  = projectionMatrix * mvPos;
}
`;

const FLOW_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float s = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uColor, s * vAlpha);
}
`;

const CONNECTION_VERT = /* glsl */ `
varying float vAlpha;
attribute float aAlpha;

void main() {
  vAlpha = aAlpha;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const CONNECTION_FRAG = /* glsl */ `
uniform float uActive;
varying float vAlpha;

void main() {
  gl_FragColor = vec4(0.36, 0.18, 0.72, vAlpha * uActive * 0.45);
}
`;

// ─── Knowledge node definitions — hierarchical, not uniform ──────────────────
interface KNode {
  pos:   [number, number, number];
  size:  number;
  color: [number, number, number];  // RGB 0-1
  type:  "central" | "concept" | "sub";
}

const KNOWLEDGE_NODES: KNode[] = [
  // Central AI core — deep violets that hold contrast on paper white
  { pos: [0, 0, 0],      size: 24, color: [0.42, 0.16, 0.86], type: "central" },
  // Major concept nodes
  { pos: [-1.4, 0.8, 0.3],  size: 15, color: [0.34, 0.18, 0.76], type: "concept" },
  { pos: [ 1.5, 0.6,-0.2],  size: 15, color: [0.30, 0.15, 0.70], type: "concept" },
  { pos: [ 0.2,-1.6, 0.4],  size: 15, color: [0.38, 0.19, 0.80], type: "concept" },
  { pos: [-0.5, 1.7,-0.3],  size: 13, color: [0.32, 0.17, 0.74], type: "concept" },
  { pos: [ 1.2,-1.2,-0.4],  size: 13, color: [0.36, 0.20, 0.78], type: "concept" },
  // Sub-nodes — smaller, lighter
  { pos: [-2.1, 0.4, 0.5],  size: 9,  color: [0.26, 0.14, 0.62], type: "sub" },
  { pos: [-1.2,-0.9, 0.2],  size: 8,  color: [0.23, 0.12, 0.55], type: "sub" },
  { pos: [ 2.2,-0.2,-0.3],  size: 9,  color: [0.25, 0.13, 0.59], type: "sub" },
  { pos: [ 0.8, 1.8, 0.5],  size: 8,  color: [0.21, 0.11, 0.52], type: "sub" },
  { pos: [-0.9,-2.0,-0.2],  size: 9,  color: [0.27, 0.14, 0.64], type: "sub" },
  { pos: [ 1.8, 1.3, 0.3],  size: 8,  color: [0.23, 0.12, 0.56], type: "sub" },
  { pos: [-1.6,-1.4, 0.1],  size: 7,  color: [0.20, 0.10, 0.49], type: "sub" },
  { pos: [ 0.5,-2.2, 0.6],  size: 7,  color: [0.22, 0.11, 0.52], type: "sub" },
];

// Connections between nodes
const CONNECTIONS: [number, number][] = [
  [0,1],[0,2],[0,3],[0,4],[0,5],
  [1,6],[1,7],[1,12],
  [2,8],[2,11],
  [3,10],[3,13],
  [4,9],[5,10],[5,8],
];

function buildConnectionGeometry(nodes: KNode[], connections: [number, number][]): THREE.BufferGeometry {
  const pts:    number[] = [];
  const alphas: number[] = [];

  connections.forEach(([a, b]) => {
    const na = nodes[a]; const nb = nodes[b];
    const segs = 20;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      pts.push(
        na.pos[0] + (nb.pos[0] - na.pos[0]) * t0,
        na.pos[1] + (nb.pos[1] - na.pos[1]) * t0,
        na.pos[2] + (nb.pos[2] - na.pos[2]) * t0,
      );
      alphas.push(Math.sin(t0 * Math.PI) * 0.8 + 0.1);
      pts.push(
        na.pos[0] + (nb.pos[0] - na.pos[0]) * t1,
        na.pos[1] + (nb.pos[1] - na.pos[1]) * t1,
        na.pos[2] + (nb.pos[2] - na.pos[2]) * t1,
      );
      alphas.push(Math.sin(t1 * Math.PI) * 0.8 + 0.1);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute("aAlpha",   new THREE.Float32BufferAttribute(alphas, 1));
  return geo;
}

function buildFlowGeometry(nodes: KNode[], connections: [number, number][]): THREE.BufferGeometry {
  // One travelling particle per connection edge
  const starts:  number[] = [];
  const ends:    number[] = [];
  const speeds:  number[] = [];
  const phases:  number[] = [];

  connections.forEach(([a, b], ci) => {
    const na = nodes[a]; const nb = nodes[b];
    starts.push(na.pos[0], na.pos[1], na.pos[2]);
    ends.push(nb.pos[0], nb.pos[1], nb.pos[2]);
    speeds.push(0.25 + Math.random() * 0.35);
    phases.push(ci * 0.37);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(starts, 3));
  geo.setAttribute("aStart",   new THREE.Float32BufferAttribute(starts, 3));
  geo.setAttribute("aEnd",     new THREE.Float32BufferAttribute(ends, 3));
  geo.setAttribute("aSpeed",   new THREE.Float32BufferAttribute(speeds, 1));
  geo.setAttribute("aPhase",   new THREE.Float32BufferAttribute(phases, 1));
  return geo;
}

function buildNodeGeometry(nodes: KNode[]): THREE.BufferGeometry {
  const positions = new Float32Array(nodes.length * 3);
  const sizes     = new Float32Array(nodes.length);
  const colors    = new Float32Array(nodes.length * 3);
  const phases    = new Float32Array(nodes.length);

  nodes.forEach((n, i) => {
    positions[i * 3]     = n.pos[0];
    positions[i * 3 + 1] = n.pos[1];
    positions[i * 3 + 2] = n.pos[2];
    sizes[i]             = n.size;
    colors[i * 3]        = n.color[0];
    colors[i * 3 + 1]    = n.color[1];
    colors[i * 3 + 2]    = n.color[2];
    phases[i]            = Math.random() * 6.28;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSize",    new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aColor",   new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
  return geo;
}

export function UniGuideViz({ reducedMotion, inView, mouseRef }: UniGuideVizProps) {
  const groupRef  = useRef<THREE.Group>(null);
  const activeRef = useRef(reducedMotion ? 1 : 0);
  const invalidate = useThree((state) => state.invalidate);

  const { nodeMat, nodeGeo, connGeo, connMat, flowGeo, flowMat } = useMemo(() => {
    const nGeo = buildNodeGeometry(KNOWLEDGE_NODES);
    const nMat = new THREE.ShaderMaterial({
      vertexShader:   KNOWLEDGE_NODE_VERT,
      fragmentShader: KNOWLEDGE_NODE_FRAG,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      blending:    THREE.NormalBlending,
      depthWrite:  false,
      depthTest:   false,
    });

    const cGeo = buildConnectionGeometry(KNOWLEDGE_NODES, CONNECTIONS);    const cMat = new THREE.ShaderMaterial({
      vertexShader:   CONNECTION_VERT,
      fragmentShader: CONNECTION_FRAG,
      uniforms: { uActive: { value: 0 } },
      transparent: true,
      blending:    THREE.NormalBlending,
      depthWrite:  false,
    });

    const fGeo = buildFlowGeometry(KNOWLEDGE_NODES, CONNECTIONS);
    const fMat = new THREE.ShaderMaterial({
      vertexShader:   FLOW_VERT,
      fragmentShader: FLOW_FRAG,
      uniforms: {
        uTime:  { value: 0 },
        uColor: { value: new THREE.Color("#7c3aed") },
      },
      transparent: true,
      blending:    THREE.NormalBlending,
      depthWrite:  false,
      depthTest:   false,
    });

    return { nodeMat: nMat, nodeGeo: nGeo, connGeo: cGeo, connMat: cMat, flowGeo: fGeo, flowMat: fMat };
  }, []);

  useEffect(() => {
    return () => {
      nodeGeo.dispose(); nodeMat.dispose();
      connGeo.dispose(); connMat.dispose();
      flowGeo.dispose(); flowMat.dispose();
    };
  }, [nodeGeo, nodeMat, connGeo, connMat, flowGeo, flowMat]);

  useEffect(() => {
    if (reducedMotion) {
      activeRef.current = inView ? 1 : 0;
      connMat.uniforms.uActive.value = activeRef.current;
    }
    invalidate();
  }, [inView, reducedMotion, connMat, invalidate]);

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime();
    nodeMat.uniforms.uTime.value = elapsed;
    flowMat.uniforms.uTime.value = elapsed;

    const targetActive = inView ? 1.0 : 0.0;
    activeRef.current += (targetActive - activeRef.current) * delta * 1.2;
    connMat.uniforms.uActive.value = activeRef.current;

    if (reducedMotion) return;

    const mouse = mouseRef.current;
    const group = groupRef.current;
    if (!group) return;

    // Very slow drift — feels like information space, not a spinning object
    group.rotation.y += delta * 0.04;
    group.rotation.x += (mouse.y * 0.15 - group.rotation.x) * delta * 2.0;
  });

  return (
    <group ref={groupRef} scale={0.88}>
      {/* Knowledge nodes — point sprites with glow ring */}
      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} />

      {/* Connection graph edges */}
      <lineSegments geometry={connGeo} material={connMat} frustumCulled={false} />

      {/* Flowing information particles along edges */}
      <points geometry={flowGeo} material={flowMat} frustumCulled={false} />
    </group>
  );
}
