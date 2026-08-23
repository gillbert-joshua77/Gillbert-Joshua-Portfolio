import { useEffect } from "react";
import * as THREE from "three";

import {
  GRAPH_EDGES,
  PALETTE,
  edgeAllowsParticles,
} from "./config";
import { PARTICLE_FRAG, PARTICLE_VERT } from "./shaders";

function rand01(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export interface ParticleResources {
  geo: THREE.BufferGeometry;
  mat: THREE.ShaderMaterial;
}

/**
 * One subtle mote per selected connection — information moving through
 * the UniGuide system. Very small, very slow, mostly violet.
 */
export function buildParticleResources(
  curves: THREE.QuadraticBezierCurve3[],
  quality: "high" | "low",
): ParticleResources {
  const starts: number[] = [];
  const ctrls: number[]  = [];
  const ends: number[]   = [];
  const speeds: number[] = [];
  const phases: number[] = [];
  const mixes: number[]  = [];

  let pi = 0;
  GRAPH_EDGES.forEach((edge, ei) => {
    if (!edgeAllowsParticles(edge, quality)) return;

    const curve = curves[ei]!;
    const start = curve.getPoint(0);
    const ctrl  = curve.getPoint(0.5);
    const end   = curve.getPoint(1);

    starts.push(start.x, start.y, start.z); // also serves as bezier P0
    ctrls.push(ctrl.x, ctrl.y, ctrl.z);
    ends.push(end.x, end.y, end.z);

    // Slow drift: a full traversal takes roughly 9–18 seconds
    speeds.push(0.055 + rand01(ei * 13 + 5) * 0.06);
    phases.push(pi * 0.41);
    // Mostly violet with occasional gray motes
    mixes.push(rand01(ei * 29 + 11) < 0.72 ? 1 : 0.15);

    pi++;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(starts, 3));
  geo.setAttribute("aCtrl",  new THREE.Float32BufferAttribute(ctrls, 3));
  geo.setAttribute("aEnd",   new THREE.Float32BufferAttribute(ends, 3));
  geo.setAttribute("aSpeed", new THREE.Float32BufferAttribute(speeds, 1));
  geo.setAttribute("aPhase", new THREE.Float32BufferAttribute(phases, 1));
  geo.setAttribute("aMix",   new THREE.Float32BufferAttribute(mixes, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader:   PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    uniforms: {
      uTime:       { value: 0 },
      uSpeedScale: { value: 1 },
      uFade:       { value: 0 },
      uViolet:     { value: PALETTE.violet.clone() },
      uGray:       { value: PALETTE.grayParticle.clone() },
    },
    transparent: true,
    depthWrite:  false,
  });

  return { geo, mat };
}

interface DataParticlesProps {
  resources: ParticleResources;
}

export function DataParticles({ resources }: DataParticlesProps) {
  useEffect(() => {
    return () => {
      resources.geo.dispose();
      resources.mat.dispose();
    };
  }, [resources]);

  return (
    <points
      geometry={resources.geo}
      material={resources.mat}
      frustumCulled={false}
      renderOrder={2}
    />
  );
}
