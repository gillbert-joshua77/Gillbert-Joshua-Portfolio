import { useMemo } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface Particle {
  id:    number;
  x:     number; // % from left
  y:     number; // % from top
  size:  number; // px
  delay: number; // s
  dur:   number; // s
  blur:  number; // px
  op:    number; // max opacity
  hue:   "violet" | "indigo" | "white";
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const PARTICLE_COUNT_DESKTOP = 28;
const PARTICLE_COUNT_MOBILE  = 0; // handled by media-query in CSS

export function AmbientDust({ count = PARTICLE_COUNT_DESKTOP }: { count?: number }) {
  const reducedMotion = usePrefersReducedMotion();

  const particles = useMemo<Particle[]>(() => {
    const rng = seededRandom(42); // deterministic — avoids hydration mismatch
    return Array.from({ length: count }, (_, i) => {
      const r = rng();
      return {
        id:    i,
        x:     rng() * 100,
        y:     rng() * 120 - 10,
        size:  rng() < 0.2 ? rng() * 3 + 2 : rng() * 1.5 + 0.5,
        delay: rng() * 12,
        dur:   8 + rng() * 14,
        blur:  rng() < 0.4 ? rng() * 2 : 0,
        op:    rng() < 0.15 ? 0.55 + rng() * 0.3 : 0.08 + rng() * 0.22,
        hue:   r < 0.25 ? "violet" : r < 0.45 ? "indigo" : "white",
      };
    });
  }, [count]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 1 }}
    >
      {particles.map(p => (
        <span
          key={p.id}
          style={{
            position:        "absolute",
            left:            `${p.x}%`,
            top:             `${p.y}%`,
            width:           `${p.size}px`,
            height:          `${p.size}px`,
            borderRadius:    "50%",
            background:      p.hue === "violet"
              ? `rgba(124,58,237,${p.op})`
              : p.hue === "indigo"
                ? `rgba(79,70,229,${p.op})`
                : `rgba(220,215,235,${p.op})`,
            filter:          p.blur > 0 ? `blur(${p.blur}px)` : undefined,
            animationName:       "dust-float",
            animationDuration:   `${p.dur}s`,
            animationDelay:      `-${p.delay}s`,
            animationTimingFunction: "ease-in-out",
            animationIterationCount: "infinite",
            animationDirection:  "alternate",
            willChange:          "transform, opacity",
          }}
        />
      ))}
    </div>
  );
}
