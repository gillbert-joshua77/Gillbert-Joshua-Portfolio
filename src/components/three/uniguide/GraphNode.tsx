import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { PALETTE, type GraphNodeDef } from "./config";
import { useGraphContext, type NodeHandle } from "./graphContext";

/** Soft radial texture used for the central node's internal glow. */
let glowTexture: THREE.Texture | null = null;
function getGlowTexture(): THREE.Texture {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}

function createGeometry(def: GraphNodeDef): THREE.BufferGeometry {
  switch (def.shape) {
    case "icosa1": return new THREE.IcosahedronGeometry(def.radius, 1);
    case "icosa0": return new THREE.IcosahedronGeometry(def.radius, 0);
    case "octa":   return new THREE.OctahedronGeometry(def.radius, 0);
    case "tetra":  return new THREE.TetrahedronGeometry(def.radius, 0);
  }
}

interface GraphNodeProps {
  def: GraphNodeDef;
}

export function GraphNode({ def }: GraphNodeProps) {
  const { registerNode, setHovered } = useGraphContext();

  const groupRef   = useRef<THREE.Group>(null);
  const cageRef    = useRef<THREE.Mesh>(null);
  const isCore     = def.id === "core";

  const { geometry, bodyMat, hitGeo, hitMat, cageGeo, cageMat, glowMat } = useMemo(() => {
    const geometry = createGeometry(def);
    const bodyMat = new THREE.MeshStandardMaterial({
      color:            isCore ? PALETTE.violetDeep.clone() : PALETTE.charcoal.clone(),
      emissive:         PALETTE.violet.clone(),
      emissiveIntensity: isCore ? 0.32 : 0.0,
      roughness:        0.48,
      metalness:        0.08,
      flatShading:      true,
      transparent:      true,
      opacity:          1,
    });

    // Invisible, generous hit area so small nodes are easy to hover
    const hitRadius = Math.max(def.radius + 0.14, 0.26);
    const hitGeo  = new THREE.SphereGeometry(hitRadius, 8, 8);
    const hitMat  = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

    const cageGeo = isCore ? new THREE.IcosahedronGeometry(def.radius * 1.5, 1) : null;
    const cageMat = isCore
      ? new THREE.MeshBasicMaterial({
          color: PALETTE.violet.clone(), wireframe: true,
          transparent: true, opacity: 0.32, depthWrite: false,
        })
      : null;

    const glowMat = isCore
      ? new THREE.SpriteMaterial({
          map: getGlowTexture(), color: PALETTE.violetGlow.clone(),
          transparent: true, opacity: 0.24, depthWrite: false,
        })
      : null;

    return { geometry, bodyMat, hitGeo, hitMat, cageGeo, cageMat, glowMat };
  }, [def, isCore]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const handle: NodeHandle = {
      id: def.id,
      group,
      bodyMat,
      cage: isCore ? (cageRef.current ?? undefined) : undefined,
      glowMat: glowMat ?? undefined,
      cur: { scale: 1, opacity: 1, tint: 0, push: 0 },
    };

    return registerNode(handle);
  }, [def.id, bodyMat, glowMat, isCore, registerNode]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      bodyMat.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      cageGeo?.dispose();
      cageMat?.dispose();
      glowMat?.dispose();
    };
  }, [geometry, bodyMat, hitGeo, hitMat, cageGeo, cageMat, glowMat]);

  return (
    <group ref={groupRef} position={def.pos}>
      <mesh geometry={geometry} material={bodyMat} />
      {isCore && (
        <mesh ref={cageRef} geometry={cageGeo ?? undefined} material={cageMat ?? undefined} />
      )}
      {isCore && glowMat && (
        <sprite material={glowMat} scale={def.radius * 4.4} />
      )}
      {/* Hover target — invisible sphere, slightly generous */}
      <mesh
        geometry={hitGeo}
        material={hitMat}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(def.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(null);
        }}
      />
    </group>
  );
}
