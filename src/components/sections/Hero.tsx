import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";

import { site } from "@/data/site";
import { heroPortrait } from "@/data/media";
import { EASE_EXPO } from "@/lib/motion";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

import { SplitText } from "@/components/ui/SplitText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ScrollHint } from "@/components/ui/ScrollHint";

interface HeroProps {
  active: boolean;
}

export function Hero({ active }: HeroProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const portrait = portraitRef.current;
    const content = contentRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (portrait) {
        gsap.to(portrait, {
          yPercent: 8,
          scale: 1.03,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (content) {
        gsap.to(content, {
          yPercent: -8,
          opacity: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-paper"
      aria-label="Introduction"
    >
      {/* ── Soft architectural sunlight & shadow cast on background ── */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
        style={{
          background:
            "linear-gradient(135deg, rgba(249,235,215,0.45) 0%, rgba(249,235,215,0.15) 35%, transparent 70%), radial-gradient(circle at 20% 80%, rgba(4,106,56,0.03) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      {/* ── Right side: Full editorial portrait (matches Home-page.png) ── */}
      <div
        ref={portraitRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-0 flex w-full items-end justify-end overflow-hidden sm:w-[75%] lg:w-[62%] xl:w-[58%]"
      >
        <motion.div
          className="relative h-full w-full max-w-[1000px]"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.04 }}
          transition={{ duration: 1.4, ease: EASE_EXPO }}
        >
          <img
            src={heroPortrait.src}
            srcSet={heroPortrait.srcset}
            sizes={heroPortrait.sizes}
            width={heroPortrait.width}
            height={heroPortrait.height}
            alt=""
            className="h-full w-full object-cover object-[72%_center] lg:object-contain lg:object-right-bottom sepia-[0.08] saturate-[0.95]"
          />
          {/* Subtle gradient feather for seamless blend on left edge */}
          <div
            className="absolute inset-y-0 left-0 hidden w-32 bg-gradient-to-r from-paper to-transparent lg:block"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(249,235,215,0.12)_0%,transparent_40%)]"
            aria-hidden="true"
          />
          {/* Mobile legibility overlay */}
          <div
            className="absolute inset-0 bg-paper/60 backdrop-blur-[1px] md:bg-paper/30 lg:hidden"
            aria-hidden="true"
          />
        </motion.div>
      </div>

      {/* ── Right margin index marker (matches 0 1 in Home-page.png) ── */}
      <motion.div
        className="pointer-events-none absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 sm:right-10 lg:flex lg:right-14"
        initial={{ opacity: 0, y: -20 }}
        animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
        transition={{ duration: 1, delay: 0.8, ease: EASE_EXPO }}
        aria-hidden="true"
      >
        <span className="size-1.5 rounded-full bg-accent" />
        <span className="h-16 w-px bg-ink/20" />
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.35em] text-ink/75">
          0 1
        </span>
      </motion.div>

      {/* ── Bottom right decorative geometric wireframe arc (matches Home-page.png) ── */}
      <svg
        className="pointer-events-none absolute -bottom-20 -right-20 z-10 size-[360px] opacity-40 sm:size-[440px] lg:size-[520px]"
        viewBox="0 0 500 500"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="500" cy="500" r="320" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="500" cy="500" r="420" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4 6" />
      </svg>

      {/* ── Main content grid ── */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-1 flex-col justify-between px-6 pb-10 pt-28 sm:px-10 sm:pb-12 lg:px-16 lg:pt-36"
      >
        {/* Top spacer / subtle category note */}
        <motion.div
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: 16 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.9, delay: 0.4, ease: EASE_EXPO }}
        >
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.32em] text-mist/80">
            Portfolio — ©{site.year}
          </p>
        </motion.div>

        {/* ── Hero Name + Underline + Role (exact style from Home-page.png) ── */}
        <div className="py-12 sm:py-16 lg:py-20 max-w-2xl">
          {/* Name with wide letter spacing */}
          <h1
            aria-label={`${site.firstName} ${site.lastName}`}
            className="font-display font-normal text-ink tracking-[0.18em] sm:tracking-[0.24em] leading-[1.35] relative"
          >
            <span className="sr-only">{site.firstName} {site.lastName}</span>
            <span className="block text-[clamp(1.85rem,4.8vw,3.6rem)] font-display not-sr-only" aria-hidden="true">
              <SplitText text="G I L L B E R T" active={active} delay={0.15} />
            </span>
            <span className="block text-[clamp(1.85rem,4.8vw,3.6rem)] font-display mt-2 sm:mt-3 not-sr-only" aria-hidden="true">
              <SplitText text="J O S H U A   M   J" active={active} delay={0.35} />
            </span>
          </h1>

          {/* ── Dual-tone horizontal underline bar (violet accent + hairline) ── */}
          <motion.div
            className="mt-6 flex h-[2px] w-36 items-center sm:mt-8 sm:w-44"
            initial={{ scaleX: 0, originX: 0 }}
            animate={active ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: EASE_EXPO }}
            aria-hidden="true"
          >
            <span className="h-full w-12 bg-accent sm:w-14" />
            <span className="h-full flex-1 bg-ink/15" />
          </motion.div>

          {/* ── Role & Tagline description ── */}
          <motion.div
            className="mt-6 space-y-1.5 font-mono text-[0.72rem] uppercase tracking-[0.28em] text-mist sm:mt-8 sm:text-[0.78rem]"
            initial={{ opacity: 0, y: 16 }}
            animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.9, delay: 0.75, ease: EASE_EXPO }}
          >
            <p className="text-ink/90 font-medium">AI DEVELOPER</p>
            <p className="text-mist"><em className="font-display not-italic text-accent">BUILDING</em> INTELLIGENT SYSTEMS</p>
          </motion.div>
        </div>

        {/* ── Bottom Bar: Location metadata (left) + Explore / Status (center/right) ── */}
        <motion.div
          className="grid grid-cols-1 items-end gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial={{ opacity: 0, y: 16 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 1, delay: 0.9, ease: EASE_EXPO }}
        >
          {/* Bottom left location metadata (exact from Home-page.png) */}
          <div className="space-y-1 font-mono text-[0.68rem] uppercase tracking-[0.26em] text-mist">
            <p>DINDIGUL, TAMIL NADU, INDIA</p>
            <p>10.3626° N, 77.9750° E</p>
          </div>

          {/* Center: Scroll Explore Action */}
          <div className="flex items-center gap-4">
            <MagneticButton
              onClick={() => scrollTo("about", -72)}
              ariaLabel="Scroll to explore"
              strength={0.35}
              className="pointer-events-auto"
            >
              <span className="flex size-11 items-center justify-center rounded-full border border-hairline bg-surface/50 text-ink backdrop-blur-sm transition-all duration-300 hover:border-accent hover:text-accent">
                <ArrowDown className="size-3.5" strokeWidth={1.5} />
              </span>
            </MagneticButton>
            <div className="flex items-center gap-2.5">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" aria-hidden="true" />
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.22em] text-mist">
                {site.availability}
              </p>
            </div>
          </div>

          {/* Right Scroll hint (desktop) */}
          <div className="hidden justify-end lg:flex">
            <ScrollHint active={active} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
