import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { SIMPLEX_NOISE } from "./shaders/noise";

interface ClassroomSyncVizProps {
  reducedMotion: boolean;
  inView: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}

// ─── Shaders ─────────────────────────────────────────────────────────────────
const NODE_VERT = /* glsl */ `
uniform float uTime;
attribute float aActivity;
attribute vec3 aOffset;
varying float vActivity;
varying vec3 vNormal;

${SIMPLEX_NOISE}

void main() {
  vActivity = aActivity;
  vNormal = normalize(normalMatrix * normal);
  float pulse = aActivity * sin(uTime * 3.0 + aOffset.x * 8.0) * 0.08;
  vec3 pos = position * (0.92 + pulse) + aOffset;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const NODE_FRAG = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
varying float vActivity;
varying vec3 vNormal;

void main() {
  float light = max(dot(normalize(vNormal), normalize(vec3(0.5, 1.0, 0.8))), 0.0);
  vec3 col = mix(uColorA, uColorB, vActivity);
  col *= 0.55 + light * 0.65;
  col += uColorB * vActivity * 0.35;
  gl_FragColor = vec4(col, 1.0);
}
`;

const EDGE_VERT = /* glsl */ `
attribute float aProgress;
attribute float aPhase;
uniform float uTime;
uniform float uActive;
varying float vAlpha;
varying float vProgress;

void main() {
  vProgress = aProgress;
  // Animate data packets travelling along the edge
  float packet = sin(uTime * 2.2 + aPhase * 6.28) * 0.5 + 0.5;
  float nearPacket = 1.0 - abs(aProgress - packet);
  vAlpha = (0.1 + max(nearPacket * 0.7, 0.0)) * uActive;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const EDGE_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;

void main() {
  gl_FragColor = vec4(uColor, clamp(vAlpha, 0.0, 1.0));
}
`;

// ─── Node positions — arranged like a classroom P2P mesh ─────────────────────
const NODE_POSITIONS: [number, number, number][] = [
  [0,    0,    0  ], // teacher node — center
  [-1.5, 0.9,  0.3],
  [-2.1,-0.5,  0.1],
  [-0.6,-1.4,  0.4],
  [ 0.9,-1.5, -0.2],
  [ 1.8,-0.4, -0.4],
  [ 1.6, 1.1, -0.1],
  [ 0.4, 1.8,  0.2],
  [-0.8, 1.0,  0.5],
  [-1.8,-1.2, -0.3],
  [ 0.3,-0.6, -0.6],
  [ 2.2, 0.5,  0.4],
];

// Which nodes are connected: every node connects to the teacher (0) + 2 neighbours
const EDGES: [number, number][] = [
  [0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[0,11],
  [1,2],[2,9],[3,4],[4,10],[5,11],[6,7],[7,8],[8,1],[9,3],[10,5],[11,6],
];

function buildEdgeGeometry(positions: [number, number, number][], edges: [number, number][]): THREE.BufferGeometry {
  const pts: number[] = [];
  const progress: number[] = [];
  const phase: number[] = [];

  edges.forEach(([a, b], ei) => {
    const pa = positions[a];
    const pb = positions[b];
    const segments = 12;
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      pts.push(
        pa[0] + (pb[0] - pa[0]) * t,
        pa[1] + (pb[1] - pa[1]) * t,
        pa[2] + (pb[2] - pa[2]) * t,
      );
      progress.push(t);
      phase.push(ei * 0.13);
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute("aProgress", new THREE.Float32BufferAttribute(progress, 1));
  geo.setAttribute("aPhase",    new THREE.Float32BufferAttribute(phase, 1));
  return geo;
}

export function ClassroomSyncViz({ reducedMotion, inView, mouseRef }: ClassroomSyncVizProps) {
  const groupRef    = useRef<THREE.Group>(null);
  const activeRef   = useRef(0);

  // Build instanced node mesh
  const { nodeMesh, edgeMat, edgeGeo } = useMemo(() => {
    // Instanced icosahedra for nodes
    const baseGeo = new THREE.IcosahedronGeometry(0.13, 1);
    const activity = new Float32Array(NODE_POSITIONS.length);
    activity[0] = 1.0; // teacher node always active

    const offsets = new Float32Array(NODE_POSITIONS.length * 3);
    NODE_POSITIONS.forEach(([x, y, z], i) => {
      offsets[i * 3]     = x;
      offsets[i * 3 + 1] = y;
      offsets[i * 3 + 2] = z;
    });

    baseGeo.setAttribute("aActivity", new THREE.InstancedBufferAttribute(activity, 1));
    baseGeo.setAttribute("aOffset",   new THREE.InstancedBufferAttribute(offsets, 3));

    const nodeMat = new THREE.ShaderMaterial({
      vertexShader:   NODE_VERT,
      fragmentShader: NODE_FRAG,
      uniforms: {
        uTime:   { value: 0 },
        uColorA: { value: new THREE.Color("#3b1f6e") },
        uColorB: { value: new THREE.Color("#a78bfa") },
      },
    });

    // We'll use InstancedMesh with an identity matrix per node
    const mesh = new THREE.InstancedMesh(baseGeo, nodeMat, NODE_POSITIONS.length);
    const matrix = new THREE.Matrix4();
    NODE_POSITIONS.forEach((_, i) => {
      matrix.identity();
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;

    // Edge lines
    const eGeo = buildEdgeGeometry(NODE_POSITIONS, EDGES);
    const eMat = new THREE.ShaderMaterial({
      vertexShader:   EDGE_VERT,
      fragmentShader: EDGE_FRAG,
      uniforms: {
        uTime:   { value: 0 },
        uActive: { value: 0 },
        uColor:  { value: new THREE.Color("#6d28d9") },
      },
      transparent: true,
      blending:    THREE.AdditiveBlending,
      depthWrite:  false,
    });

    return { nodeMesh: mesh, edgeMat: eMat, edgeGeo: eGeo };
  }, []);

  useEffect(() => {
    return () => {
      nodeMesh.geometry.dispose();
      (nodeMesh.material as THREE.ShaderMaterial).dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
    };
  }, [nodeMesh, edgeGeo, edgeMat]);

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime();
    const nodeMat = nodeMesh.material as THREE.ShaderMaterial;
    nodeMat.uniforms.uTime.value = elapsed;
    edgeMat.uniforms.uTime.value = elapsed;

    // Ramp activity when inView
    const targetActive = inView ? 1.0 : 0.0;
    activeRef.current += (targetActive - activeRef.current) * delta * 1.4;
    edgeMat.uniforms.uActive.value = activeRef.current;

    if (reducedMotion) return;

    const mouse = mouseRef.current;
    const group = groupRef.current;
    if (!group) return;

    // Slow autonomous rotation + mouse lean
    group.rotation.y += delta * 0.08;
    group.rotation.x += (mouse.y * 0.2 - group.rotation.x) * delta * 2.5;
    group.rotation.z += (mouse.x * 0.08 - group.rotation.z) * delta * 2.5;
  });

  return (
    <group ref={groupRef} scale={0.95}>
      {/* Node instances */}
      <primitive object={nodeMesh} />

      {/* Edge lines drawn as LineSegments per edge for continuous lines */}
      <lineSegments geometry={edgeGeo} material={edgeMat} frustumCulled={false} />
    </group>
  );
}
