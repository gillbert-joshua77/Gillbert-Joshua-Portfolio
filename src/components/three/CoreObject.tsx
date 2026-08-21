import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  CORE_VERTEX,
  CORE_FRAGMENT,
  AURA_VERTEX,
  AURA_FRAGMENT,
  WIRE_VERTEX,
  WIRE_FRAGMENT,
} from "./shaders/core";

interface CoreObjectProps {
  detail: number;
  amp: number;
  reducedMotion: boolean;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}

// Procedural glow billboard — soft, non-glowing-orb quality
function createGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Multi-stop gradient: violet core, indigo mid, transparent edge
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, "rgba(148, 100, 255, 0.38)");
    g.addColorStop(0.22, "rgba(100, 58, 210, 0.22)");
    g.addColorStop(0.55, "rgba(60, 20, 140, 0.08)");
    g.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

// Torus-knot-like geometry — abstract, non-sphere, non-crypto
function buildCoreGeometry(detail: number): THREE.BufferGeometry {
  // Use a TorusKnot base and subdivide — feels sculpted, not generic
  // p=2, q=3 gives a trefoil-ish knot — elegant and abstract
  return new THREE.TorusKnotGeometry(1.0, 0.38, Math.max(detail * 5, 80), Math.max(detail, 10), 2, 3);
}

// Secondary geometry: subdivided octahedron for the wire shell
function buildWireGeometry(detail: number): THREE.BufferGeometry {
  return new THREE.OctahedronGeometry(1.52, Math.max(Math.floor(detail / 4), 2));
}

export function CoreObject({ detail, amp, reducedMotion, mouseRef }: CoreObjectProps) {
  const coreRef   = useRef<THREE.Mesh>(null);
  const auraRef   = useRef<THREE.Mesh>(null);
  const wireRef   = useRef<THREE.Mesh>(null);
  const haloRef   = useRef<THREE.Mesh>(null);

  const coreGeo  = useMemo(() => buildCoreGeometry(detail), [detail]);
  const wireGeo  = useMemo(() => buildWireGeometry(detail), [detail]);
  const glowTex  = useMemo(() => createGlowTexture(), []);

  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader:   CORE_VERTEX,
        fragmentShader: CORE_FRAGMENT,
        uniforms: {
          uTime:      { value: 0 },
          uAmp:       { value: amp },
          uFreq:      { value: 1.05 },
          uMouse:     { value: new THREE.Vector2(0, 0) },
          uBaseColor: { value: new THREE.Color("#08060f") },
          uRimColor:  { value: new THREE.Color("#7c3aed") },
          uHighColor: { value: new THREE.Color("#b8d0ff") },
        },
      }),
    [amp],
  );

  const auraMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader:   AURA_VERTEX,
        fragmentShader: AURA_FRAGMENT,
        uniforms: {
          uTime:     { value: 0 },
          uAmp:      { value: amp * 1.2 },
          uFreq:     { value: 1.05 },
          uColor:    { value: new THREE.Color("#6d28d9") },
          uHighColor:{ value: new THREE.Color("#a5b4fc") },
          uIntensity:{ value: 0.72 },
        },
        transparent: true,
        blending:    THREE.AdditiveBlending,
        depthWrite:  false,
        side:        THREE.BackSide,
      }),
    [amp],
  );

  const wireMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader:   WIRE_VERTEX,
        fragmentShader: WIRE_FRAGMENT,
        uniforms: {
          uTime:  { value: 0 },
          uAmp:   { value: amp * 0.4 },
          uColor: { value: new THREE.Color("#a78bfa") },
        },
        transparent: true,
        blending:    THREE.AdditiveBlending,
        depthWrite:  false,
        wireframe:   true,
      }),
    [amp],
  );

  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map:         glowTex,
        transparent: true,
        opacity:     0.42,
        blending:    THREE.AdditiveBlending,
        depthWrite:  false,
      }),
    [glowTex],
  );

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      wireGeo.dispose();
      coreMat.dispose();
      auraMat.dispose();
      wireMat.dispose();
      haloMat.dispose();
      glowTex.dispose();
    };
  }, [coreGeo, wireGeo, coreMat, auraMat, wireMat, haloMat, glowTex]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const elapsed = state.clock.getElapsedTime();

    // Update time uniforms
    coreMat.uniforms.uTime.value = elapsed;
    auraMat.uniforms.uTime.value = elapsed;
    wireMat.uniforms.uTime.value = elapsed;

    // Smooth mouse influence on shader
    const mouse = mouseRef.current;
    const mv2 = coreMat.uniforms.uMouse.value as THREE.Vector2;
    mv2.x += (mouse.x - mv2.x) * delta * 3.5;
    mv2.y += (mouse.y - mv2.y) * delta * 3.5;

    // Core: slow autonomous rotation — knot topology means every angle looks different
    const core = coreRef.current;
    if (core) {
      core.rotation.y += delta * 0.06;
      core.rotation.x  = Math.sin(elapsed * 0.09) * 0.12 + mouse.y * 0.08;
      core.rotation.z  = Math.cos(elapsed * 0.07) * 0.06 + mouse.x * 0.05;
    }

    // Aura: slightly offset rotation for organic depth
    const aura = auraRef.current;
    if (aura) {
      aura.rotation.y += delta * 0.045;
      aura.rotation.x  = Math.sin(elapsed * 0.11) * 0.1;
    }

    // Wire shell: counter-rotate slowly
    const wire = wireRef.current;
    if (wire) {
      wire.rotation.y -= delta * 0.035;
      wire.rotation.x  = Math.cos(elapsed * 0.08) * 0.07;
    }

    // Billboard halo: always face camera + breathe
    const halo = haloRef.current;
    if (halo) {
      halo.quaternion.copy(state.camera.quaternion);
      const breathe = 1 + Math.sin(elapsed * 0.42) * 0.035;
      halo.scale.setScalar(breathe);
    }
  });

  return (
    <group>
      {/* Soft glow billboard — furthest back */}
      <mesh ref={haloRef} position={[0, 0, -0.8]} material={haloMat}>
        <planeGeometry args={[6.5, 6.5]} />
      </mesh>

      {/* Wire octahedron shell — structural scaffold feel */}
      <mesh ref={wireRef} geometry={wireGeo} material={wireMat} />

      {/* Core torus-knot — the primary sculpted object */}
      <mesh ref={coreRef} geometry={coreGeo} material={coreMat} />

      {/* Aura: BackSide additive fresnel wrap */}
      <mesh ref={auraRef} geometry={coreGeo} material={auraMat} scale={1.055} />
    </group>
  );
}
