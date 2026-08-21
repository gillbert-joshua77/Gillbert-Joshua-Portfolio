import { SIMPLEX_NOISE } from "./noise";

// ─── Core geometry shader ────────────────────────────────────────────────────
export const CORE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform vec2  uMouse;        // normalised -1..1

varying vec3  vNormal;
varying vec3  vViewDir;
varying float vNoise;
varying float vRaw;
varying vec3  vWorldPos;

${SIMPLEX_NOISE}

// Domain-warped noise: warp the sample coord before sampling, creates fractal folding
float domainWarp(vec3 p, float t) {
  // First warp pass
  vec3 q = vec3(
    snoise(p + vec3(0.0, 0.0, t * 0.11)),
    snoise(p + vec3(5.2, 1.3, t * 0.09)),
    snoise(p + vec3(9.3, 2.8, t * 0.13))
  );
  // Second warp pass — adds the fold
  vec3 r = vec3(
    snoise(p + 0.8 * q + vec3(1.7, 9.2, t * 0.07)),
    snoise(p + 0.8 * q + vec3(8.3, 2.8, t * 0.08)),
    snoise(p + 0.8 * q + vec3(4.1, 6.1, t * 0.06))
  );
  return snoise(p + 0.6 * r);
}

void main() {
  float t = uTime * 0.13;

  // Primary organic displacement
  float n0 = domainWarp(position * uFreq * 0.9, t);
  // Mid-freq detail
  float n1 = snoise(position * uFreq * 2.1 + t * vec3(1.0, -1.2, 0.7)) * 0.42;
  // Fine surface ripple
  float n2 = snoise(position * uFreq * 4.8 - t * 0.9) * 0.12;
  // Very slow large warp
  float n3 = snoise(position * uFreq * 0.4 + t * 0.35) * 0.65;

  float displacement = (n0 * 0.55 + n1 + n2 + n3 * 0.3) * uAmp;

  // Subtle mouse lean — makes it feel reactive to cursor
  float mouseInfluence = dot(normal, vec3(uMouse * 0.18, 0.0));
  displacement += mouseInfluence * uAmp * 0.15;

  vNoise = (n0 + n1 * 0.5 + n3 * 0.4);
  vRaw   = n0;

  vec3 displaced = position + normal * displacement;
  vWorldPos = (modelMatrix * vec4(displaced, 1.0)).xyz;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal  = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const CORE_FRAGMENT = /* glsl */ `
uniform vec3  uBaseColor;
uniform vec3  uRimColor;
uniform vec3  uHighColor;   // ice-blue specular
uniform float uTime;

varying vec3  vNormal;
varying vec3  vViewDir;
varying float vNoise;
varying float vRaw;
varying vec3  vWorldPos;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  float NdotV = max(dot(N, V), 0.0);

  // Fresnel — primary rim
  float fresnelPow = 3.2;
  float fresnel = pow(1.0 - NdotV, fresnelPow);

  // Dual rim: warm violet + cool indigo at different angles
  float fresnel2 = pow(1.0 - NdotV, 1.4);
  vec3 rimColor = mix(uRimColor, uHighColor, fresnel2 * 0.55);

  // Base: dark void with very slight warm tint on front face
  vec3 col = mix(uBaseColor, uBaseColor * 1.18 + vec3(0.01, 0.0, 0.03), NdotV * 0.4);

  // Apply fresnel rim
  col = mix(col, rimColor, fresnel * 0.9);

  // Energy pulse: bright nodes along noise peaks
  float pulse = smoothstep(0.48, 1.0, vNoise) * (0.5 + 0.5 * sin(uTime * 1.8 + vRaw * 6.0));
  col += uHighColor * pulse * 0.35;

  // Subsurface scatter simulation: adds depth when normal faces away
  float sss = pow(max(1.0 - NdotV, 0.0), 1.0) * 0.07;
  col += uRimColor * sss;

  // Chromatic noise tint — micro colour variation across surface
  col += vec3(vNoise * 0.03, vNoise * 0.01, vRaw * 0.05) * 0.4;

  gl_FragColor = vec4(col, 1.0);
}
`;

// ─── Aura / translucent outer shell ─────────────────────────────────────────
export const AURA_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;

varying vec3  vNormal;
varying vec3  vViewDir;
varying float vNoise;

${SIMPLEX_NOISE}

void main() {
  float t = uTime * 0.11;
  float n1 = snoise(position * uFreq * 0.85 + t);
  float n2 = snoise(position * uFreq * 2.3 - t * 1.2) * 0.38;
  float n3 = snoise(position * uFreq * 0.35 + t * 0.4) * 0.6;

  vNoise = n1 + n2 * 0.5;

  vec3 displaced = position + normal * (n1 * 0.6 + n2 + n3 * 0.3) * uAmp;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal  = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const AURA_FRAGMENT = /* glsl */ `
uniform vec3  uColor;
uniform vec3  uHighColor;
uniform float uIntensity;
uniform float uTime;

varying vec3  vNormal;
varying vec3  vViewDir;
varying float vNoise;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  float NdotV = max(dot(N, V), 0.0);

  // Sharp outer rim
  float fresnel = pow(1.0 - NdotV, 2.8);
  // Soft inner glow
  float innerGlow = pow(1.0 - NdotV, 0.9) * 0.12;

  vec3 color = mix(uColor, uHighColor, fresnel * 0.6);
  float alpha = fresnel * uIntensity + innerGlow;

  // Noise-driven luminance variation
  alpha += smoothstep(0.3, 1.0, vNoise) * 0.08;

  // Slow breathe on intensity
  alpha *= 0.88 + 0.12 * sin(uTime * 0.55);

  gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.95));
}
`;

// ─── Inner crystalline wire shell ────────────────────────────────────────────
export const WIRE_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;

varying float vAlpha;
varying vec3  vViewDir;
varying vec3  vNormal;

${SIMPLEX_NOISE}

void main() {
  float t = uTime * 0.09;
  float n = snoise(position * 1.6 + t) * 0.5 + 0.5;
  vAlpha = n;

  // Very slight displacement
  float disp = snoise(position * 2.8 - t * 1.1) * uAmp * 0.35;
  vec3 displaced = position + normal * disp;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal  = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const WIRE_FRAGMENT = /* glsl */ `
uniform vec3  uColor;
uniform float uTime;

varying float vAlpha;
varying vec3  vViewDir;
varying vec3  vNormal;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  float f = pow(1.0 - max(dot(N, V), 0.0), 4.0);

  float alpha = f * vAlpha * (0.2 + 0.12 * sin(uTime * 0.7));
  gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 1.0));
}
`;
