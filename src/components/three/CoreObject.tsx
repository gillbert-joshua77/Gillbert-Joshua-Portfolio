import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import type { CoreObjectProps } from "./types";

// ─── Soft fake shadow sprite (used on low quality) ──────────────────────────
function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, "rgba(48, 42, 66, 0.34)");
    g.addColorStop(0.5, "rgba(48, 42, 66, 0.12)");
    g.addColorStop(1.0, "rgba(48, 42, 66, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

// ─── Translucent ceramic outer shell ────────────────────────────────────────
// Abstract trefoil knot — sculptural, not a sphere, not a robot.
function buildShellGeometry(segments: [number, number]): THREE.BufferGeometry {
  return new THREE.TorusKnotGeometry(1.02, 0.36, segments[0], segments[1], 2, 3);
}

export function CoreObject({ quality, reducedMotion, mouseRef }: CoreObjectProps) {
  const high = quality === "high";

  const shellRef = useRef<THREE.Mesh>(null);
  const cageRef  = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Group>(null);
  const ringBRef = useRef<THREE.Group>(null);
  const satRef   = useRef<THREE.Mesh>(null);

  const shellGeo = useMemo(
    () => buildShellGeometry(high ? [240, 44] : [128, 24]),
    [high],
  );
  const cageGeo = useMemo(() => new THREE.IcosahedronGeometry(1.62, 1), []);
  const innerGeo = useMemo(() => new THREE.OctahedronGeometry(0.6, 0), []);

  const shellMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#FFFFFF",
        roughness: 0.18,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        transmission: 0.15,
        ior: 1.42,
        transparent: true,
        opacity: high ? 0.96 : 0.92,
        iridescence: 0.42,
        iridescenceIOR: 1.32,
        envMapIntensity: 1.4,
      }),
    [high],
  );

  const cageMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#7C3AED",
        wireframe: true,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    [],
  );

  const innerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#7C3AED",
        roughness: 0.25,
        metalness: 0.1,
        emissive: "#6D28D9",
        emissiveIntensity: 0.5,
      }),
    [],
  );

  const ringAMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#0A0A0A",
        transparent: true,
        opacity: 0.48,
      }),
    [],
  );

  const ringBMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#0A0A0A",
        transparent: true,
        opacity: 0.22,
      }),
    [],
  );

  const satMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#7C3AED" }), []);

  const shadowTex = useMemo(() => (high ? null : createSoftShadowTexture()), [high]);
  const shadowMat = useMemo(
    () =>
      shadowTex
        ? new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
          })
        : null,
    [shadowTex],
  );

  useEffect(() => {
    return () => {
      shellGeo.dispose();
      cageGeo.dispose();
      innerGeo.dispose();
      shellMat.dispose();
      cageMat.dispose();
      innerMat.dispose();
      ringAMat.dispose();
      ringBMat.dispose();
      satMat.dispose();
      shadowTex?.dispose();
      shadowMat?.dispose();
    };
  }, [
    shellGeo, cageGeo, innerGeo, shellMat, cageMat, innerMat,
    ringAMat, ringBMat, satMat, shadowTex, shadowMat,
  ]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const elapsed = state.clock.getElapsedTime();

    // Shell: slow autonomous rotation + gentle bob
    const shell = shellRef.current;
    if (shell) {
      shell.rotation.y += delta * 0.07;
      shell.rotation.x = Math.sin(elapsed * 0.09) * 0.1 + mouseRef.current.y * 0.06;
      shell.position.y = Math.sin(elapsed * 0.45) * 0.05;
    }

    // Cage: counter-rotates around the shell
    const cage = cageRef.current;
    if (cage) {
      cage.rotation.y -= delta * 0.045;
      cage.rotation.z += delta * 0.025;
    }

    // Inner violet core: opposite spin
    const inner = innerRef.current;
    if (inner) {
      inner.rotation.y -= delta * 0.16;
      inner.rotation.x = Math.sin(elapsed * 0.22) * 0.3;
    }

    // Thin orbit rings
    const ringA = ringARef.current;
    if (ringA) ringA.rotation.y += delta * 0.1;

    const ringB = ringBRef.current;
    if (ringB) ringB.rotation.y -= delta * 0.065;

    // Satellite bead travelling the primary ring
    const sat = satRef.current;
    if (sat) {
      const a = elapsed * 0.24 + 0.8;
      sat.position.set(Math.cos(a) * 2.14, 0, Math.sin(a) * 2.14);
    }
  });

  return (
    <group>
      {/* Violet internal geometry — visible through the translucent shell */}
      <mesh ref={cageRef} geometry={cageGeo} material={cageMat} />
      <mesh ref={innerRef} geometry={innerGeo} material={innerMat} />

      {/* Ceramic shell */}
      <mesh ref={shellRef} geometry={shellGeo} material={shellMat} />

      {/* Thin orbit rings — hairline instrument feel */}
      <group ref={ringARef} rotation={[Math.PI / 2.18, 0, 0.38]}>
        <mesh material={ringAMat}>
          <torusGeometry args={[2.14, 0.0085, 8, 200]} />
        </mesh>
        <mesh ref={satRef} material={satMat}>
          <sphereGeometry args={[0.034, 16, 16]} />
        </mesh>
      </group>

      <group ref={ringBRef} rotation={[Math.PI / 1.72, 0.5, -0.22]}>
        <mesh material={ringBMat}>
          <torusGeometry args={[2.52, 0.006, 8, 220]} />
        </mesh>
      </group>

      {/* Low-quality soft shadow sprite */}
      {shadowMat && (
        <mesh position={[0, -2.62, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadowMat}>
          <planeGeometry args={[5.4, 5.4]} />
        </mesh>
      )}
    </group>
  );
}
