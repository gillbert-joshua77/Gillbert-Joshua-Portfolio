import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Projects() {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const inView = useInView(listRef, { once: true, margin: "-8%" });

  return (
    <section
      id="projects"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="04" title="Projects" label="Selected work" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-ink">
            THINGS I'VE
            <br />
            <span className="text-stroke-faint">BUILT.</span>
          </h2>
        </Reveal>
      </div>

      {/* Project list */}
      <div ref={listRef} className="mt-16 sm:mt-24">
        {site.projects.map((project, i) => (
          <motion.article
            key={project.id}
            className={cn(
              "group relative border-t border-hairline py-10 sm:py-14",
              i === site.projects.length - 1 && "border-b",
            )}
            initial={reducedMotion ? {} : { opacity: 0, y: 40 }}
            animate={
              inView
                ? { opacity: 1, y: 0 }
                : reducedMotion
                  ? {}
                  : { opacity: 0, y: 40 }
            }
            transition={{ duration: 1, delay: i * 0.15, ease: EASE_EXPO }}
          >
            {/* Project number */}
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                    PROJECT {project.id}
                  </span>
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mist">
                    {project.year}
                  </span>
                </div>

                {/* Title */}
                <h3 className="mt-4 font-display text-[clamp(2.2rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-ink transition-colors duration-500 group-hover:text-accent">
                  {project.title}
                </h3>

                {/* Description */}
                <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-mist sm:text-lg">
                  {project.description}
                </p>

                {/* Tech tags */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="border border-hairline px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-mist transition-colors duration-300 group-hover:border-accent/30 group-hover:text-ink"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Arrow icon */}
              <motion.div
                className="mt-6 hidden shrink-0 sm:block"
                initial={false}
              >
                <span className="flex size-14 items-center justify-center border border-hairline text-mist transition-all duration-500 group-hover:border-accent group-hover:text-accent group-hover:translate-x-1 group-hover:-translate-y-1">
                  <ArrowUpRight className="size-5" strokeWidth={1.5} />
                </span>
              </motion.div>
            </div>

            {/* Hover background glow */}
            <div
              className={cn(
                "pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-700",
                "group-hover:opacity-100",
              )}
              style={{
                background:
                  "radial-gradient(ellipse 50% 80% at 20% 50%, rgba(124,58,237,0.04), transparent 70%)",
              }}
            />
          </motion.article>
        ))}
      </div>
    </section>
  );
}
