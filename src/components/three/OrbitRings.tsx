import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { POINTS_VERTEX, POINTS_FRAGMENT } from "./shaders/points";

interface OrbitRingsProps {
  counts: [number, number];
  reducedMotion: boolean;
}

// Build data-filament geometry: elongated arcs with bright node clusters
function buildFilamentGeometry(count: number, radius: number, thickness: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const scales    = new Float32Array(count);
  const phases    = new Float32Array(count);
  const mixes     = new Float32Array(count);

  // Node clusters: 4-6 bright accumulation zones per ring
  const clusterCount = 5;
  const clusterAngles = Array.from({ length: clusterCount }, (_, k) =>
    (k / clusterCount) * Math.PI * 2 + Math.random() * 0.5,
  );

  for (let i = 0; i < count; i++) {
    // Some particles pulled toward cluster angles — data node feel
    let angle: number;
    if (Math.random() < 0.32) {
      // Near a cluster — creates bright accumulation nodes
      const cl = clusterAngles[Math.floor(Math.random() * clusterCount)];
      angle = cl + (Math.random() - 0.5) * 0.28;
    } else {
      angle = Math.random() * Math.PI * 2;
    }

    const radialJitter   = (Math.random() - 0.5) * thickness;
    const verticalJitter = (Math.random() - 0.5) * thickness * 0.55;
    const r = radius + radialJitter;

    positions[i * 3]     = Math.cos(angle) * r;
    positions[i * 3 + 1] = verticalJitter;
    positions[i * 3 + 2] = Math.sin(angle) * r;

    // Cluster particles: large and bright
    const nearCluster = clusterAngles.some(ca => Math.abs(angle - ca) < 0.22);
    scales[i] = nearCluster
      ? Math.random() * 2.8 + 1.2    // bright node
      : Math.pow(Math.random(), 3) * 1.2 + 0.15; // ambient filament dust

    phases[i] = Math.random() * 20;
    mixes[i]  = nearCluster ? 0.85 + Math.random() * 0.15 : Math.random() * 0.35;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aScale",   new THREE.BufferAttribute(scales, 1));
  geo.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aMix",     new THREE.BufferAttribute(mixes, 1));
  return geo;
}

function createFilamentMaterial(colorA: string, colorB: string, size: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader:   POINTS_VERTEX,
    fragmentShader: POINTS_FRAGMENT,
    uniforms: {
      uTime:   { value: 0 },
      uSize:   { value: size },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
    },
    transparent: true,
    blending:    THREE.AdditiveBlending,
    depthWrite:  false,
  });
}

interface FilamentConfig {
  radius:    number;
  thickness: number;
  tiltX:     number;
  tiltZ:     number;
  speed:     number;
  size:      number;
  colorA:    string;
  colorB:    string;
}

const FILAMENT_CONFIGS: FilamentConfig[] = [
  {
    radius:    2.6,
    thickness: 0.15,
    tiltX:     1.05,
    tiltZ:     -0.22,
    speed:     0.09,
    size:      2.8,
    colorA:    "#c4b5fd",
    colorB:    "#7c3aed",
  },
  {
    radius:    3.5,
    thickness: 0.28,
    tiltX:     1.88,
    tiltZ:     0.48,
    speed:     -0.058,
    size:      2.2,
    colorA:    "#a5b4fc",
    colorB:    "#4f46e5",
  },
];

export function OrbitRings({ counts, reducedMotion }: OrbitRingsProps) {
  const ringRefs = useRef<(THREE.Object3D | null)[]>([]);

  const rings = useMemo(
    () =>
      FILAMENT_CONFIGS.map((cfg, idx) => ({
        geometry: buildFilamentGeometry(counts[idx], cfg.radius, cfg.thickness),
        material: createFilamentMaterial(cfg.colorA, cfg.colorB, cfg.size),
        config:   cfg,
      })),
    [counts],
  );

  useEffect(() => {
    return () => {
      rings.forEach(r => {
        r.geometry.dispose();
        r.material.dispose();
      });
    };
  }, [rings]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const elapsed = state.clock.getElapsedTime();
    rings.forEach((ring, idx) => {
      ring.material.uniforms.uTime.value = elapsed;
      const pts = ringRefs.current[idx];
      if (pts) pts.rotation.y += delta * ring.config.speed;
    });
  });

  return (
    <group>
      {rings.map((ring, idx) => (
        <group key={idx} rotation={[ring.config.tiltX, 0, ring.config.tiltZ]}>
          <points
            ref={node => { ringRefs.current[idx] = node; }}
            geometry={ring.geometry}
            material={ring.material}
            frustumCulled={false}
          />
        </group>
      ))}
    </group>
  );
}
