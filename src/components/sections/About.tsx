import { motion, useInView } from "framer-motion";
import { useRef } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function About() {
  const reducedMotion = usePrefersReducedMotion();
  const rolesRef = useRef<HTMLDivElement>(null);
  const rolesInView = useInView(rolesRef, { once: true, margin: "-15%" });

  return (
    <section
      id="about"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="02" title="About" label="The story" />

      {/* Editorial headline */}
      <div className="mt-20 sm:mt-28">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-accent">
            {site.about.headline1}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-2 font-display text-[clamp(2.8rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.02em] text-ink">
            {site.about.headline2}
          </h2>
        </Reveal>
      </div>

      {/* Bio */}
      <Reveal delay={0.15} className="mt-16 sm:mt-20">
        <p className="max-w-3xl font-sans text-[clamp(1rem,2.2vw,1.35rem)] leading-[1.7] text-mist">
          {site.about.bio}
        </p>
      </Reveal>

      {/* Role progression */}
      <div ref={rolesRef} className="mt-24 sm:mt-32">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-mist">
            The progression
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {site.about.roles.map((role, i) => (
            <motion.div
              key={role.label}
              className={cn(
                "group relative bg-void px-6 py-10 sm:px-8 sm:py-14",
                "transition-colors duration-500 hover:bg-panel",
              )}
              initial={reducedMotion ? {} : { opacity: 0, y: 32 }}
              animate={
                rolesInView
                  ? { opacity: 1, y: 0 }
                  : reducedMotion
                    ? {}
                    : { opacity: 0, y: 32 }
              }
              transition={{ duration: 0.9, delay: i * 0.12, ease: EASE_EXPO }}
            >
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                0{i + 1}
              </span>
              <h3 className="mt-4 font-display text-[clamp(1.4rem,3vw,2rem)] font-medium tracking-tight text-ink">
                {role.label}
              </h3>
              <p className="mt-3 max-w-[20rem] font-sans text-sm leading-relaxed text-mist">
                {role.description}
              </p>
              {/* Accent line on hover */}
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
