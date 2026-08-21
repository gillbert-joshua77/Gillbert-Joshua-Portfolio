import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { CORE_FRAGMENT, CORE_VERTEX, AURA_FRAGMENT, AURA_VERTEX } from "./shaders/core";

interface CoreObjectProps {
  detail: number;
  amp: number;
  reducedMotion: boolean;
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(124, 58, 237, 0.5)");
    gradient.addColorStop(0.4, "rgba(124, 58, 237, 0.16)");
    gradient.addColorStop(1, "rgba(124, 58, 237, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

export function CoreObject({ detail, amp, reducedMotion }: CoreObjectProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.35, detail), [detail]);
  const glowTexture = useMemo(() => createGlowTexture(), []);

  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CORE_VERTEX,
        fragmentShader: CORE_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: amp },
          uFreq: { value: 1.15 },
          uBaseColor: { value: new THREE.Color("#0c0c13") },
          uRimColor: { value: new THREE.Color("#8b5cf6") },
        },
      }),
    [amp],
  );

  const auraMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: AURA_VERTEX,
        fragmentShader: AURA_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: amp * 1.15 },
          uFreq: { value: 1.15 },
          uColor: { value: new THREE.Color("#7c3aed") },
          uIntensity: { value: 0.85 },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [amp],
  );

  const haloMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [glowTexture],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      coreMaterial.dispose();
      auraMaterial.dispose();
      haloMaterial.dispose();
      glowTexture.dispose();
    };
  }, [geometry, coreMaterial, auraMaterial, haloMaterial, glowTexture]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const elapsed = state.clock.getElapsedTime();
    coreMaterial.uniforms.uTime.value = elapsed;
    auraMaterial.uniforms.uTime.value = elapsed;

    const core = coreRef.current;
    if (core) {
      core.rotation.y += delta * 0.07;
      core.rotation.x = Math.sin(elapsed * 0.12) * 0.08;
    }

    const halo = haloRef.current;
    if (halo) {
      halo.quaternion.copy(state.camera.quaternion);
      const breathe = 1 + Math.sin(elapsed * 0.45) * 0.04;
      halo.scale.setScalar(breathe);
    }
  });

  return (
    <group>
      <mesh ref={haloRef} position={[0, 0, -0.6]} material={haloMaterial}>
        <planeGeometry args={[5.4, 5.4]} />
      </mesh>
      <mesh ref={coreRef} geometry={geometry} material={coreMaterial} />
      <mesh geometry={geometry} material={auraMaterial} scale={1.035} />
    </group>
  );
}
