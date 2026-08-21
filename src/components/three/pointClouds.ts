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
