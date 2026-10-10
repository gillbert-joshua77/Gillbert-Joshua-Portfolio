import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

import { site, socials } from "@/data/site";
import { EASE_EXPO, EASE_POWER } from "@/lib/motion";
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

const PIN_SPRING = { stiffness: 120, damping: 30, mass: 0.4 } as const;

interface SlideProps {
  project: Project;
  index: number;
  reducedMotion: boolean;
}

/**
 * Horizontal project carousel — desktop splits into two modes, mirroring the
 * reference title-sequence behaviour:
 *  - Fine-pointer desktops without reduced motion: the section pins and the
 *    track slides sideways as the page scrolls (with a progress bar).
 *  - Touch / small screens / reduced motion: a native snap rail with
 *    drag-to-scroll and arrow controls.
 * Content and theme are unchanged — only the presentation slides sideways.
 */
export function Projects() {
  const reducedMotion = usePrefersReducedMotion();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const pinned = desktop && finePointer && !reducedMotion;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className={cn(
        "relative",
        !pinned && "px-6 py-40 sm:px-10 sm:py-48 lg:px-16 lg:py-56",
      )}
    >
      {pinned ? <PinnedProjects /> : <RailProjects reducedMotion={reducedMotion} />}
    </section>
  );
}

function IntroPanel({ rail = false }: { rail?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col justify-center",
        rail ? "w-full" : "w-[88vw] shrink-0 snap-start sm:w-[60vw] lg:w-[34vw]",
      )}
    >
      <SectionHeading index="05" title="Projects" label="Selected work" id="projects-heading" />

      <Reveal>
        <h2 className="mt-14 font-display text-[clamp(2.4rem,5vw,5.25rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-ink">
          SELECTED
          <br />
          <span className="text-stroke-faint">WORK.</span>
        </h2>
      </Reveal>

      <Reveal delay={0.12}>
        <p className="mt-8 flex items-center gap-3 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
          <span className="h-px w-8 bg-faded" aria-hidden="true" />
          {rail ? "Swipe / drag to browse" : "Scroll to browse"}
        </p>
      </Reveal>
    </div>
  );
}

/** Editorial slide — preserves each project's full content, presented sideways. */
function ProjectSlide({ project, index, reducedMotion }: SlideProps) {
  const vizRef = useRef<HTMLDivElement>(null);
  const vizInView = useInView(vizRef, { once: false, margin: "-5%" });
  const hasViz = project.id === VIZ_PROJECT_ID;

  return (
    <motion.article
      data-hover
      className="group w-[88vw] shrink-0 snap-start sm:w-[70vw] lg:h-[74vh] lg:w-[56vw]"
      initial={reducedMotion ? {} : { opacity: 0, y: 44, filter: "blur(8px)" }}
      whileInView={reducedMotion ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px -8% 0px 0px" }}
      transition={{ duration: 0.9, delay: 0.15 + index * 0.1, ease: EASE_POWER }}
    >
      <div className="relative flex h-full flex-col overflow-hidden border border-hairline bg-surface p-6 transition-all duration-500 group-hover:border-accent/50 group-hover:shadow-[0_36px_80px_-32px_rgba(13,13,13,0.28)] sm:p-8 lg:p-10">
        <div className="grid h-full grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Text column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                  {project.id} / PROJECT
                </span>
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
                  {project.year}
                </span>
                <span className="rounded-full border border-accent/35 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-accent">
                  {project.badge}
                </span>
              </div>

              <h3 className="mt-6 font-display text-[clamp(2rem,3.6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-ink transition-transform duration-500 group-hover:translate-x-1">
                {project.title}
              </h3>

              <p className="mt-6 max-w-md font-sans text-sm leading-relaxed text-mist sm:text-base">
                {project.description}
              </p>
            </div>

            <div className="mt-8">
              <p className="font-mono text-[0.6rem] uppercase leading-loose tracking-[0.22em] text-faded">
                {project.tech.join(" · ")}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {project.links.map((link) => (
                  <MagneticLink key={link.label} href={link.href}>
                    {link.label}
                  </MagneticLink>
                ))}
              </div>
            </div>
          </div>

          {/* Visual column */}
          <div className="lg:col-span-7">
            <motion.div
              ref={vizRef}
              role="img"
              data-cursor={hasViz ? "explore" : undefined}
              aria-label={
                hasViz
                  ? "Interactive 3D knowledge graph of the UniGuide AI system, connecting students, colleges, courses, skills, careers and jobs"
                  : undefined
              }
              className="relative aspect-[16/9] w-full overflow-hidden border border-hairline bg-surface lg:h-full lg:aspect-auto"
              style={{ background: GRADIENT_FALLBACK }}
              initial={reducedMotion ? {} : { clipPath: "inset(10% 6% 10% 6%)" }}
              whileInView={
                reducedMotion ? {} : { clipPath: "inset(0% 0% 0% 0%)" }
              }
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 1.3, ease: EASE_EXPO }}
            >
              <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]">
                {hasViz ? (
                  <Suspense fallback={null}>
                    <ProjectCanvas inView={vizInView} />
                  </Suspense>
                ) : (
                  <StaticPoster project={project} />
                )}
              </div>

              {hasViz && (
                <>
                  <span className="pointer-events-none absolute bottom-4 left-4 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-faded">
                    Knowledge graph · interactive
                  </span>
                  <span className="pointer-events-none absolute right-4 top-4 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-faded">
                    uni-guide-ai.vercel.app
                  </span>
                </>
              )}

              <span
                className="pointer-events-none absolute inset-3 border border-hairline-soft"
                aria-hidden="true"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/** Static editorial poster for projects without a dedicated visual. */
function StaticPoster({ project }: { project: Project }) {
  const firstUrl = project.links[0]?.href.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <>
      <div
        className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(13,13,13,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(13,13,13,0.05)_1px,transparent_1px)] [background-size:28px_28px]"
        aria-hidden="true"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="select-none font-display text-[clamp(4rem,9vw,9.5rem)] font-semibold leading-none tracking-[-0.02em] text-stroke-faint">
          {project.id}
        </span>
      </div>
      <span className="pointer-events-none absolute right-4 top-4 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-faded">
        {firstUrl}
      </span>
      <span className="pointer-events-none absolute bottom-4 left-4 font-mono text-[0.55rem] uppercase tracking-[0.28em] text-faded">
        {site.monogram} — {project.year}
      </span>
      <div className="pointer-events-none absolute bottom-16 left-4 flex max-w-[80%] flex-wrap gap-2">
        {project.tech.map((t) => (
          <span
            key={t}
            className="rounded-full border border-hairline bg-paper/70 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-mist backdrop-blur"
          >
            {t}
          </span>
        ))}
      </div>
    </>
  );
}

/** Dashed "More on GitHub" outro card that ends the carousel. */
function OutroCard() {
  const github = socials.find((s) => s.label === "GitHub");

  return (
    <a
      href={github?.href ?? "https://github.com/gillbert-joshua77"}
      target="_blank"
      rel="noreferrer noopener"
      data-hover
      className="group flex w-[84vw] shrink-0 snap-start flex-col items-center justify-center gap-5 p-10 text-center transition-colors duration-500 hover:border-accent/50 sm:w-[46vw] lg:h-[74vh] lg:w-[20vw] lg:border lg:border-dashed lg:border-hairline"
    >
      <span className="flex size-14 items-center justify-center rounded-full border border-hairline text-xl text-ink transition-all duration-500 group-hover:scale-110 group-hover:border-accent group-hover:text-accent">
        <ArrowUpRight className="size-5" strokeWidth={1.5} />
      </span>
      <span className="font-display text-3xl tracking-wide text-ink">More on GitHub</span>
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
        github.com/gillbert-joshua77
      </span>
    </a>
  );
}

/** Pinned horizontal track — scroll the page, the slides travel sideways. */
function PinnedProjects() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const distMV = useMotionValue(0);

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const d = Math.max(0, track.scrollWidth - window.innerWidth);
      setDist(d);
      distMV.set(d);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distMV]);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });
  const raw = useTransform([scrollYProgress, distMV], ([p, d]: number[]) => -p * d);
  const x = useSpring(raw, PIN_SPRING);

  return (
    <div ref={wrapRef} style={{ height: `calc(100vh + ${dist}px)` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex h-full items-center gap-6 pl-6 pr-[8vw] sm:gap-8 sm:pl-10 lg:pl-16"
        >
          <IntroPanel />
          {site.projects.map((project, i) => (
            <ProjectSlide key={project.id} project={project} index={i} reducedMotion={false} />
          ))}
          <OutroCard />
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute inset-x-6 bottom-6 flex items-center gap-4 sm:inset-x-10 lg:inset-x-16"
        >
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
            Scroll
          </span>
          <div className="h-px flex-1 overflow-hidden bg-hairline">
            <motion.div className="h-full origin-left bg-accent" style={{ scaleX: scrollYProgress }} />
          </div>
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
            {site.projects.length} Titles
          </span>
        </div>
      </div>
    </div>
  );
}

/** Native snap rail — touch swipe, mouse drag and arrow controls. */
function RailProjects({ reducedMotion }: { reducedMotion: boolean }) {
  const railRef = useRef<HTMLDivElement>(null);
  useDragToScroll(railRef);

  return (
    <>
      <IntroPanel rail />

      <div className="mt-16 sm:mt-20">
        <div
          ref={railRef}
          tabIndex={0}
          role="region"
          aria-label="Selected work — horizontal list, scroll sideways"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              railRef.current?.scrollBy({
                left: e.key === "ArrowRight" ? 320 : -320,
                behavior: reducedMotion ? "auto" : "smooth",
              });
            }
          }}
          className="rail -mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 py-6 outline-none sm:-mx-10 sm:px-10 lg:-mx-16 lg:gap-8 lg:px-16"
        >
          {site.projects.map((project, i) => (
            <ProjectSlide key={project.id} project={project} index={i} reducedMotion={reducedMotion} />
          ))}
          <OutroCard />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="flex items-center gap-3 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
            <span className="h-px w-8 bg-faded" aria-hidden="true" />
            Swipe, drag, or use arrows
          </p>
          <RailArrows rail={railRef} reducedMotion={reducedMotion} />
        </div>
      </div>
    </>
  );
}

/** Arrow controls for the rail — hidden on touch, where swiping is native. */
function RailArrows({
  rail,
  reducedMotion,
}: {
  rail: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
}) {
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => {
      setCanLeft(el.scrollLeft > 8);
      setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [rail]);

  const page = (dir: 1 | -1) => {
    const el = rail.current;
    if (el) {
      el.scrollBy({
        left: dir * el.clientWidth * 0.8,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  };

  const base =
    "hidden size-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors duration-300 hover:border-accent hover:text-accent [@media(hover:hover)]:flex";

  return (
    <div className="flex items-center gap-2">
      {canLeft && (
        <button type="button" aria-label="Scroll left" onClick={() => page(-1)} className={base}>
          <ChevronLeft className="size-4" />
        </button>
      )}
      {canRight && (
        <button type="button" aria-label="Scroll right" onClick={() => page(1)} className={base}>
          <ChevronRight className="size-4" />
        </button>
      )}
    </div>
  );
}

/** Enables click-drag-to-scroll for a horizontal rail (mouse only; touch stays native). */
function useDragToScroll(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.classList.add("cursor-grab");

    let startX = 0;
    let startLeft = 0;
    let down = false;
    let moved = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      el.classList.add("cursor-grabbing", "select-none");
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerType !== "mouse") return;
      el.scrollLeft = startLeft - (e.clientX - startX);
      if (Math.abs(e.clientX - startX) > 4) moved = true;
    };

    const onUp = (e: PointerEvent) => {
      down = false;
      el.classList.remove("cursor-grabbing", "select-none");
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
      if (moved) {
        const suppressClick = (ev: MouseEvent) => {
          ev.preventDefault();
          ev.stopPropagation();
          el.removeEventListener("click", suppressClick, true);
        };
        el.addEventListener("click", suppressClick, true);
        window.setTimeout(() => el.removeEventListener("click", suppressClick, true), 60);
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.classList.remove("cursor-grab", "cursor-grabbing", "select-none");
    };
  }, [ref]);
}

/** Primary magnetic-style CTA link used on every project slide. */
function MagneticLink({ href, children }: { href: string; children: string }) {
  const external = href.startsWith("http");
  return (
    <motion.a
      href={href}
      data-hover
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      whileTap={{ scale: 0.97 }}
      className="group relative flex items-center gap-3 overflow-hidden border border-ink px-6 py-3.5 font-mono text-xs uppercase tracking-[0.25em] text-ink transition-colors duration-500 hover:bg-ink hover:text-paper"
    >
      <span>{children}</span>
      <ArrowUpRight
        className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={1.5}
      />
    </motion.a>
  );
}