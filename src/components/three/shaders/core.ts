import { SIMPLEX_NOISE } from "./noise";

export const CORE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;

varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;

${SIMPLEX_NOISE}

void main() {
  float t = uTime * 0.16;
  float n1 = snoise(position * uFreq + t);
  float n2 = snoise(position * uFreq * 2.6 - t * 1.35) * 0.35;
  float displacement = (n1 + n2) * uAmp;
  vNoise = n1 + n2;

  vec3 displaced = position + normal * displacement;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const CORE_FRAGMENT = /* glsl */ `
uniform vec3 uBaseColor;
uniform vec3 uRimColor;

varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;

void main() {
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 2.6);
  vec3 color = mix(uBaseColor, uRimColor, fresnel);
  color += uRimColor * smoothstep(0.55, 1.5, vNoise) * 0.22;
  gl_FragColor = vec4(color, 1.0);
}
`;

export const AURA_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;

varying vec3 vNormal;
varying vec3 vViewDir;

${SIMPLEX_NOISE}

void main() {
  float t = uTime * 0.16;
  float n1 = snoise(position * uFreq + t);
  float n2 = snoise(position * uFreq * 2.6 - t * 1.35) * 0.35;
  vec3 displaced = position + normal * (n1 + n2) * uAmp;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const AURA_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;

varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.0);
  vec3 color = mix(uColor, vec3(0.92, 0.88, 1.0), fresnel * 0.45);
  gl_FragColor = vec4(color, fresnel * uIntensity);
}
`;
