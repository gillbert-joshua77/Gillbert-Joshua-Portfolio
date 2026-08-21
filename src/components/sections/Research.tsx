import { motion, useInView } from "framer-motion";
import { useRef } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Research() {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const inView = useInView(listRef, { once: true, margin: "-12%" });

  return (
    <section
      id="research"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="05" title="Research" label="Interests" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-accent">
            CURIOUS ABOUT
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-2 font-display text-[clamp(2.8rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.02em] text-ink">
            INTELLIGENCE.
          </h2>
        </Reveal>
      </div>

      {/* Research areas */}
      <div ref={listRef} className="mt-20 sm:mt-28">
        <div className="grid grid-cols-1 gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-3">
          {site.research.map((area, i) => (
            <motion.div
              key={area}
              className={cn(
                "group relative bg-void px-6 py-10 sm:px-8 sm:py-14",
                "transition-colors duration-500 hover:bg-panel",
              )}
              initial={reducedMotion ? {} : { opacity: 0, y: 32 }}
              animate={
                inView
                  ? { opacity: 1, y: 0 }
                  : reducedMotion
                    ? {}
                    : { opacity: 0, y: 32 }
              }
              transition={{ duration: 0.9, delay: i * 0.1, ease: EASE_EXPO }}
            >
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                0{i + 1}
              </span>
              <h3 className="mt-4 font-display text-[clamp(1.3rem,2.5vw,1.8rem)] font-medium tracking-tight text-ink">
                {area}
              </h3>
              <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Decorative divider */}
      <div className="mt-32 flex items-center gap-4">
        <span className="h-px flex-1 bg-hairline" />
        <span className="size-1 rounded-full bg-accent" />
        <span className="h-px flex-1 bg-hairline" />
      </div>
    </section>
  );
}
