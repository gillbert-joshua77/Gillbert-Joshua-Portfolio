import { motion, useInView } from "framer-motion";
import { useRef, Suspense, lazy } from "react";
import { ArrowUpRight } from "lucide-react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const ProjectCanvas = lazy(() =>
  import("@/components/three/ProjectCanvas").then(m => ({ default: m.ProjectCanvas })),
);

type VizType = true | null;

// Map project id -> whether it has a 3D viz
const VIZ_MAP: Record<string, VizType> = {
  "01": true,
  "02": null,
};

// Gradient fallbacks for each project (mobile / no-viz)
const GRADIENT_MAP: Record<string, string> = {
  "01": "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(124,58,237,0.10), rgba(167,139,250,0.05), transparent 80%)",
  "02": "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(99,102,241,0.08), transparent 80%)",
};

interface ProjectRowProps {
  project: (typeof site.projects)[number];
  index:   number;
  inView:  boolean;
  reducedMotion: boolean;
  isDesktop: boolean;
}

function ProjectRow({ project, index, inView, reducedMotion, isDesktop }: ProjectRowProps) {
  const vizInViewRef = useRef<HTMLDivElement>(null);
  const vizInView    = useInView(vizInViewRef, { once: false, margin: "-5%" });
  const vizType      = VIZ_MAP[project.id];

  return (
    <motion.article
      key={project.id}
      className={cn(
        "group relative border-t border-hairline",
        index === site.projects.length - 1 && "border-b",
      )}
      initial={reducedMotion ? {} : { opacity: 0, y: 44 }}
      animate={
        inView
          ? { opacity: 1, y: 0 }
          : reducedMotion
            ? {}
            : { opacity: 0, y: 44 }
      }
      transition={{ duration: 1, delay: index * 0.15, ease: EASE_EXPO }}
      // Cursor state: explore for projects with a viz, default otherwise
      data-cursor={vizType ? "explore" : undefined}
    >
      <div className="flex flex-col gap-8 py-10 sm:py-14 lg:flex-row lg:items-center lg:gap-16">

        {/* ── Left: text content ── */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-4">
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
              PROJECT {project.id}
            </span>
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mist">
              {project.year}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <h3 className="font-display text-[clamp(2rem,5.5vw,5rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-ink transition-colors duration-500 group-hover:text-accent">
              {project.title}
            </h3>
            {'badge' in project && project.badge && (
              <span className="mb-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.15em] text-accent">
                {(project as { badge: string }).badge}
              </span>
            )}
          </div>

          <p className="mt-5 max-w-xl font-sans text-base leading-relaxed text-mist sm:text-lg">
            {project.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.tech.map(t => (
              <span
                key={t}
                className="border border-hairline px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-mist transition-colors duration-300 group-hover:border-accent/30 group-hover:text-ink"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* ── Right: 3D visualization panel ── */}
        {vizType && (
          <div
            ref={vizInViewRef}
            aria-hidden="true"
            className={cn(
              "relative hidden h-52 w-full shrink-0 overflow-hidden lg:block lg:h-64 lg:w-72 xl:h-72 xl:w-96",
              "rounded-sm border border-hairline transition-all duration-700",
              "group-hover:border-accent/20",
            )}
            style={{ background: GRADIENT_MAP[project.id] }}
          >
            <Suspense fallback={null}>
              {isDesktop && (
                <ProjectCanvas inView={vizInView} />
              )}
            </Suspense>

            {/* Overlay vignette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 55%, rgba(5,5,5,0.55) 100%)",
              }}
            />

            {/* "EXPLORE" label bottom-left — complements cursor */}
            <motion.div
              className="absolute bottom-3 left-3 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-accent/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: vizInView ? 1 : 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Interactive
            </motion.div>
          </div>
        )}

        {/* Arrow icon — hidden when viz panel is present */}
        {!vizType && (
          <motion.div className="mt-2 hidden shrink-0 sm:block" initial={false}>
            <span className="flex size-14 items-center justify-center border border-hairline text-mist transition-all duration-500 group-hover:border-accent group-hover:text-accent group-hover:translate-x-1 group-hover:-translate-y-1">
              <ArrowUpRight className="size-5" strokeWidth={1.5} />
            </span>
          </motion.div>
        )}
      </div>

      {/* Hover background glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse 50% 80% at 20% 50%, rgba(124,58,237,0.04), transparent 70%)",
        }}
      />
    </motion.article>
  );
}

export function Projects() {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop     = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  const listRef       = useRef<HTMLDivElement>(null);
  const inView        = useInView(listRef, { once: true, margin: "-8%" });

  return (
    <section id="projects" className="relative px-6 py-32 sm:px-10 lg:px-16">
      <SectionHeading index="04" title="Projects" label="Selected work" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-ink">
            THINGS I&apos;VE
            <br />
            <span className="text-stroke-faint">BUILT.</span>
          </h2>
        </Reveal>
      </div>

      <div ref={listRef} className="mt-16 sm:mt-24">
        {site.projects.map((project, i) => (
          <ProjectRow
            key={project.id}
            project={project}
            index={i}
            inView={inView}
            reducedMotion={reducedMotion}
            isDesktop={isDesktop}
          />
        ))}
      </div>
    </section>
  );
}
