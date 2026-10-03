import { motion, useInView } from "framer-motion";
import { useRef } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Skills() {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  const inView = useInView(listRef, { once: true, margin: "-10%" });

  return (
    <section id="skills" aria-labelledby="skills-heading" className="relative px-6 py-40 sm:px-10 sm:py-48 lg:px-16 lg:py-56">
      <SectionHeading index="04" title="Skills" label="Tech stack" id="skills-heading" />

      <div className="mt-24 sm:mt-32">
        <Reveal>
          <p className="font-display text-[clamp(2.2rem,5.5vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-ink">
            THE STACK OF
            <br />
            <span className="text-stroke-faint">CHOICE.</span>
          </p>
        </Reveal>
      </div>

      {/* Editorial rows — numbered groups over hairlines */}
      <ul ref={listRef} className="mt-20 border-t border-hairline sm:mt-28">
        {site.skills.map((group, gi) => (
          <motion.li
            key={group.group}
            className="group relative grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-4 border-b border-hairline py-10 transition-colors duration-500 hover:bg-surface/80 sm:grid-cols-[5rem_14rem_1fr] sm:gap-x-8 sm:py-12"
            initial={reducedMotion ? {} : { opacity: 0, y: 24 }}
            animate={
              inView
                ? { opacity: 1, y: 0 }
                : reducedMotion
                  ? {}
                  : { opacity: 0, y: 24 }
            }
            transition={{ duration: 0.8, delay: gi * 0.07, ease: EASE_EXPO }}
          >
            <span className="font-mono text-[0.68rem] tracking-[0.3em] text-accent">
              0{gi + 1}
            </span>

            <h3 className="font-display text-base font-semibold uppercase tracking-[0.18em] text-ink transition-transform duration-500 group-hover:translate-x-1 sm:text-lg">
              {group.group}
            </h3>

            <ul className="col-span-2 flex flex-wrap gap-x-6 gap-y-3 sm:col-span-1 sm:justify-end">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="group/item flex items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.18em] text-mist transition-colors duration-300 hover:text-ink"
                >
                  <span className="size-1 rounded-full bg-accent/40 transition-colors duration-300 group-hover/item:bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
