/* ── Connection lines — thin ink threads that warm toward violet ────────── */
export const EDGE_VERT = /* glsl */ `
attribute float aAlpha;
attribute float aViolet;

varying float vAlpha;
varying float vViolet;

void main() {
  vAlpha  = aAlpha;
  vViolet = aViolet;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const EDGE_FRAG = /* glsl */ `
uniform vec3  uInk;
uniform vec3  uViolet;
uniform float uOpacity;

varying float vAlpha;
varying float vViolet;

void main() {
  vec3 color = mix(uInk, uViolet, vViolet);
  gl_FragColor = vec4(color, vAlpha * uOpacity);
}
`;

/* ── Data particles — tiny motes drifting along curved connections ──────── */
export const PARTICLE_VERT = /* glsl */ `
uniform float uTime;
uniform float uSpeedScale;

attribute vec3  aCtrl;
attribute vec3  aEnd;
attribute float aSpeed;
attribute float aPhase;
attribute float aMix;

varying float vAlpha;
varying float vMix;

void main() {
  vMix = aMix;

  // Slow travel along the quadratic bezier thread
  float t = mod(uTime * aSpeed * uSpeedScale + aPhase, 1.0);
  float ti = 1.0 - t;

  vec3 pos = ti * ti * position + 2.0 * ti * t * aCtrl + t * t * aEnd;

  // Fade at both ends so particles emerge/dissolve inside the nodes
  vAlpha = sin(t * 3.14159) * 0.75;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = (2.2 + 0.9 * vAlpha) * (300.0 / -mvPos.z);
  gl_Position = projectionMatrix * mvPos;
}
`;

export const PARTICLE_FRAG = /* glsl */ `
uniform vec3  uViolet;
uniform vec3  uGray;
uniform float uFade;

varying float vAlpha;
varying float vMix;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.05, d);
  vec3 color = mix(uGray, uViolet, vMix);
  gl_FragColor = vec4(color, soft * vAlpha * uFade);
}
`;
