import * as THREE from "three";

import { POINTS_FRAGMENT, POINTS_VERTEX } from "./shaders/points";

export function createPointsMaterial(
  colorA: string,
  colorB: string,
  size: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: POINTS_VERTEX,
    fragmentShader: POINTS_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

export interface PointCloudData {
  geometry: THREE.BufferGeometry;
  count: number;
}

export function buildRingGeometry(count: number, radius: number, thickness: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  const mixes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.02;
    const radialJitter = (Math.random() - 0.5) * thickness;
    const verticalJitter = (Math.random() - 0.5) * thickness * 0.8;
    const r = radius + radialJitter;

    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = verticalJitter;
    positions[i * 3 + 2] = Math.sin(angle) * r;

    scales[i] = Math.pow(Math.random(), 2.2) * 1.8 + 0.35;
    phases[i] = Math.random() * 20;
    mixes[i] = Math.random() < 0.68 ? 0.75 + Math.random() * 0.25 : Math.random() * 0.3;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));
  return geometry;
}

export function buildShellGeometry(count: number, minRadius: number, maxRadius: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  const mixes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const direction = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
    ).normalize();
    const radius = minRadius + Math.random() * (maxRadius - minRadius);

    positions[i * 3] = direction.x * radius;
    positions[i * 3 + 1] = direction.y * radius * 0.72;
    positions[i * 3 + 2] = direction.z * radius;

    scales[i] = Math.pow(Math.random(), 3) * 1.4 + 0.25;
    phases[i] = Math.random() * 20;
    mixes[i] = Math.random() < 0.14 ? 0.85 : Math.random() * 0.25;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));
  return geometry;
}
