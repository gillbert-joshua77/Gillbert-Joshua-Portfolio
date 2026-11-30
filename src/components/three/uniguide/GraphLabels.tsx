import { Html } from "@react-three/drei";

import { ADJACENCY, GRAPH_NODES } from "./config";
import { useGraphContext } from "./graphContext";

/**
 * Editorial micro labels rendered as DOM overlays (site mono font, crisp at
 * any DPR). Decorative only — aria-hidden so the surrounding project copy
 * remains the accessible source of truth.
 */
export function GraphLabels() {
  const { hovered, quality, inView } = useGraphContext();

  return (
    <>
      {GRAPH_NODES.map((def) => {
        const isCore = def.id === "core";
        const active = hovered === def.id;
        const connected =
          hovered != null && !active && (ADJACENCY[hovered]?.has(def.id) ?? false);
        const dimmed = hovered != null && !active && !connected;

        const colorClass = active
          ? "text-accent"
          : connected
            ? "text-ink/80"
            : dimmed
              ? "text-mist/50"
              : isCore
                ? "text-mist"
                : "text-mist/50";

        return (
          <Html
            key={def.id}
            position={[
              def.pos[0] + def.labelOffset[0],
              def.pos[1] + def.labelOffset[1],
              def.pos[2] + def.labelOffset[2],
            ]}
            center
            zIndexRange={[28, 0]}
            style={{
              pointerEvents: "none",
              transition: "opacity 600ms cubic-bezier(0.16, 1, 0.3, 1)",
              opacity: inView ? 1 : 0,
            }}
          >
            <span
              aria-hidden="true"
              className={[
                "block whitespace-nowrap font-mono uppercase leading-none transition-all duration-500",
                quality === "high" ? "text-[9px]" : "text-[8px]",
                isCore
                  ? `tracking-[0.32em] ${quality === "high" ? "text-[10px]" : "text-[9px]"}`
                  : "tracking-[0.26em]",
                colorClass,
                active && !isCore ? "-translate-y-0.5" : "",
              ].join(" ")}
            >
              {def.label}
            </span>
          </Html>
        );
      })}
    </>
  );
}
