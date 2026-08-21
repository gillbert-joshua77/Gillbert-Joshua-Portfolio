import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Skills() {
  const reducedMotion = usePrefersReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, margin: "-10%" });
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(null);

  return (
    <section
      id="skills"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="03" title="Skills" label="Tech stack" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-ink">
            TOOLS I ACTUALLY
            <br />
            <span className="text-stroke-faint">SHIP WITH.</span>
          </h2>
        </Reveal>
      </div>

      {/* Skills grid */}
      <div ref={gridRef} className="mt-16 sm:mt-24">
        <div className="grid grid-cols-1 gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-3">
          {site.skills.map((group, gi) => (
            <motion.div
              key={group.group}
              className={cn(
                "group relative bg-void px-6 py-8 sm:px-8 sm:py-10",
                "transition-colors duration-500",
                hoveredGroup === gi ? "bg-panel" : "bg-void",
              )}
              onMouseEnter={() => setHoveredGroup(gi)}
              onMouseLeave={() => setHoveredGroup(null)}
              initial={reducedMotion ? {} : { opacity: 0, y: 24 }}
              animate={
                inView
                  ? { opacity: 1, y: 0 }
                  : reducedMotion
                    ? {}
                    : { opacity: 0, y: 24 }
              }
              transition={{ duration: 0.8, delay: gi * 0.08, ease: EASE_EXPO }}
            >
              {/* Group header */}
              <div className="flex items-center gap-3">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                  0{gi + 1}
                </span>
                <h3 className="font-display text-sm font-medium uppercase tracking-[0.2em] text-ink">
                  {group.group}
                </h3>
              </div>

              {/* Items */}
              <div className="mt-5 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className={cn(
                      "border border-hairline px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.15em] text-mist",
                      "transition-all duration-300",
                      hoveredGroup === gi
                        ? "border-accent/30 text-ink"
                        : "border-hairline text-mist",
                    )}
                  >
                    {item}
                  </span>
                ))}
              </div>

              {/* Bottom accent */}
              <span
                className={cn(
                  "absolute bottom-0 left-0 h-px w-full origin-left transition-transform duration-500",
                  hoveredGroup === gi ? "scale-x-100 bg-accent" : "scale-x-0 bg-accent",
                )}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
