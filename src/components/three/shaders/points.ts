export const POINTS_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;

attribute float aScale;
attribute float aPhase;
attribute float aMix;

varying float vMix;
varying float vAlpha;

void main() {
  vMix = aMix;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  float twinkle = 0.6 + 0.4 * sin(uTime * (0.5 + fract(aPhase) * 1.5) + aPhase * 17.0);
  vAlpha = twinkle;
  gl_PointSize = uSize * aScale * twinkle * (240.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const POINTS_FRAGMENT = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;

varying float vMix;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - vec2(0.5));
  if (d > 0.5) discard;
  float strength = smoothstep(0.5, 0.04, d);
  vec3 color = mix(uColorA, uColorB, vMix);
  gl_FragColor = vec4(color, strength * vAlpha);
}
`;
