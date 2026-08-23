import { motion, useInView } from "framer-motion";
import { Suspense, lazy, useRef } from "react";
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

type Project = (typeof site.projects)[number];

const VIZ_PROJECT_ID = "01";

const GRADIENT_FALLBACK =
  "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(124,58,237,0.07), rgba(167,139,250,0.04), transparent 80%)";

interface ProjectRowProps {
  project: Project;
  index: number;
  inView: boolean;
  reducedMotion: boolean;
  isDesktop: boolean;
}

function FeaturedProject({ project, index, inView, reducedMotion, isDesktop }: ProjectRowProps) {
  const vizInViewRef = useRef<HTMLDivElement>(null);
  const vizInView = useInView(vizInViewRef, { once: false, margin: "-5%" });
  const hasViz = project.id === VIZ_PROJECT_ID;

  return (
    <motion.article
      className="group relative"
      initial={reducedMotion ? {} : { opacity: 0, y: 44 }}
      animate={
        inView
          ? { opacity: 1, y: 0 }
          : reducedMotion
            ? {}
            : { opacity: 0, y: 44 }
      }
      transition={{ duration: 1, delay: index * 0.1, ease: EASE_EXPO }}
    >
      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-accent">
          {project.id} / PROJECT
        </span>
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-faded">
          {project.year}
        </span>
        <span className="rounded-full border border-accent/35 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-accent">
          {project.badge}
        </span>
      </div>

      {/* Giant title */}
      <Reveal delay={0.08}>
        <h3 className="mt-8 font-display text-[clamp(2.8rem,9vw,8.5rem)] font-semibold leading-[0.92] tracking-[-0.02em] text-ink">
          {project.title}
        </h3>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Description + actions */}
        <div className="flex flex-col justify-between lg:col-span-4">
          <Reveal delay={0.15}>
            <p className="max-w-md font-sans text-base leading-relaxed text-mist sm:text-lg">
              {project.description}
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <p className="mt-10 font-mono text-[0.62rem] uppercase leading-loose tracking-[0.22em] text-faded">
              {project.tech.join(" · ")}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {project.links.map((link) => (
                <MagneticLink key={link.label} href={link.href}>
                  {link.label}
                </MagneticLink>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Large visual area — preserved UniGuide WebGL visualization */}
        <div className="lg:col-span-8">
          <motion.div
            ref={vizInViewRef}
            data-cursor={hasViz ? "explore" : undefined}
            aria-label={hasViz ? "Interactive UniGuide AI knowledge graph visualization" : undefined}
            className={cn(
              "relative aspect-[16/11] w-full overflow-hidden border border-hairline bg-surface sm:aspect-[16/9] lg:aspect-[16/9]",
              !hasViz && "hidden",
            )}
            style={{ background: GRADIENT_FALLBACK }}
            initial={reducedMotion ? {} : { clipPath: "inset(10% 6% 10% 6%)" }}
            whileInView={
              reducedMotion
                ? {}
                : { clipPath: "inset(0% 0% 0% 0%)" }
            }
            viewport={{ once: true, margin: "-12%" }}
            transition={{ duration: 1.3, ease: EASE_EXPO }}
          >
            <Suspense fallback={null}>
              {isDesktop && hasViz && <ProjectCanvas inView={vizInView} />}
            </Suspense>

            {/* Frame labels */}
            <span className="pointer-events-none absolute bottom-4 left-4 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-faded">
              Knowledge graph — interactive
            </span>
            <span className="pointer-events-none absolute right-4 top-4 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-faded">
              uni-guide-ai.vercel.app
            </span>
            {/* Inner hairline frame */}
            <span
              className="pointer-events-none absolute inset-3 border border-hairline-soft"
              aria-hidden="true"
            />
          </motion.div>
        </div>
      </div>
    </motion.article>
  );
}

function SecondaryProject({ project }: { project: Project }) {
  const hasLinks = project.links.length > 0;

  const inner = (
    <>
      <span className="font-mono text-[0.65rem] tracking-[0.3em] text-accent sm:col-span-1">
        {project.id}
      </span>
      <h3 className="font-display text-2xl font-medium tracking-tight text-ink transition-transform duration-500 group-hover:translate-x-2 sm:col-span-5 sm:text-3xl">
        {project.title}
      </h3>
      <p className="col-span-2 max-w-md font-sans text-sm leading-relaxed text-mist sm:col-span-4">
        {project.description}
      </p>
      <span className="flex items-center justify-end gap-3 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-faded sm:col-span-2">
        {project.year}
        <ArrowUpRight
          className={cn(
            "size-4 transition-all duration-300",
            hasLinks
              ? "text-mist group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
              : "opacity-30",
          )}
          strokeWidth={1.5}
          aria-hidden={hasLinks ? undefined : true}
        />
      </span>
    </>
  );

  return (
    <Reveal>
      {hasLinks ? (
        <a
          href={project.links[0]?.href}
          target={project.links[0]?.href.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer noopener"
          data-hover
          className="group grid grid-cols-2 gap-x-4 gap-y-4 border-t border-hairline py-12 sm:grid-cols-12 sm:items-center sm:py-14"
        >
          {inner}
        </a>
      ) : (
        <div className="group grid grid-cols-2 gap-x-4 gap-y-4 border-t border-hairline py-12 sm:grid-cols-12 sm:items-center sm:py-14">
          {inner}
        </div>
      )}
    </Reveal>
  );
}

/** Primary magnetic-style CTA link used for the featured project. */
function MagneticLink({ href, children }: { href: string; children: string }) {
  const external = href.startsWith("http");
  return (
    <motion.a
      href={href}
      data-hover
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      whileTap={{ scale: 0.97 }}
      className="group relative flex items-center gap-3 overflow-hidden border border-ink px-7 py-4 font-mono text-xs uppercase tracking-[0.25em] text-ink transition-colors duration-500 hover:bg-ink hover:text-paper"
    >
      <span>{children}</span>
      <ArrowUpRight
        className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={1.5}
      />
    </motion.a>
  );
}

export function Projects() {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  const listRef = useRef<HTMLDivElement>(null);
  const inView = useInView(listRef, { once: true, margin: "-8%" });

  const featured = site.projects.filter((p) => p.featured);
  const secondary = site.projects.filter((p) => !p.featured);

  return (
    <section id="projects" className="relative px-6 py-40 sm:px-10 sm:py-48 lg:px-16 lg:py-56">
      <SectionHeading index="05" title="Projects" label="Selected work" />

      <div className="mt-24 sm:mt-32">
        <Reveal>
          <h2 className="font-display text-[clamp(2.6rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-ink">
            SELECTED
            <br />
            <span className="text-stroke-faint">WORK.</span>
          </h2>
        </Reveal>
      </div>

      <div ref={listRef} className="mt-24 space-y-32 sm:mt-32 sm:space-y-44">
        {featured.map((project, i) => (
          <FeaturedProject
            key={project.id}
            project={project}
            index={i}
            inView={inView}
            reducedMotion={reducedMotion}
            isDesktop={isDesktop}
          />
        ))}
      </div>

      {/* Secondary projects — editorial index rows */}
      {secondary.length > 0 && (
        <div className="mt-32 sm:mt-44">
          <Reveal>
            <p className="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.35em] text-mist">
              Also built
            </p>
          </Reveal>
          <div className="border-b border-hairline">
            {secondary.map((project) => (
              <SecondaryProject key={project.id} project={project} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
