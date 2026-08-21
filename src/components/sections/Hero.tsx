import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

import { SplitText } from "@/components/ui/SplitText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ScrollHint } from "@/components/ui/ScrollHint";
import { LazyAICore } from "@/components/three/LazyAICore";
import { AmbientDust } from "@/components/ui/AmbientDust";

interface HeroProps {
  active: boolean;
}

export function Hero({ active }: HeroProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    const ctx = gsap.context(() => {
      gsap.to(content, {
        yPercent: -14,
        opacity: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 1, delay, ease: EASE_EXPO },
  });

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative h-svh min-h-[640px] overflow-hidden"
      aria-label="Introduction"
    >
      <LazyAICore active={active} />
      <AmbientDust />

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[45vh] bg-gradient-to-t from-void via-void/60 to-transparent"
        aria-hidden="true"
      />

      <div
        ref={contentRef}
        className="relative z-10 flex h-full flex-col justify-between px-6 pb-7 pt-24 sm:px-10 sm:pb-9 lg:px-16"
      >
        <motion.div className="flex items-center justify-between" {...fadeUp(0.9)}>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist">
            Portfolio — ©{site.year}
          </p>
          <p className="hidden font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist sm:block">
            AI Core — Interactive
          </p>
        </motion.div>

        <div className="pointer-events-none">
          <h1
            aria-label={`${site.firstName} ${site.lastName}`}
            className="font-display font-semibold leading-[0.88] tracking-[-0.02em]"
          >
            <span className="block text-[clamp(3.4rem,13vw,11.5rem)] text-ink">
              <SplitText text={site.firstName} active={active} delay={0.15} />
            </span>
            <span className="block pl-[6vw] text-[clamp(3.4rem,13vw,11.5rem)]">
              <SplitText
                text={site.lastName}
                active={active}
                delay={0.38}
                charClassName="text-stroke-faint"
              />
            </span>
          </h1>

          <motion.div
            className="mt-8 flex flex-col gap-4 sm:mt-10 sm:flex-row sm:items-center sm:gap-8"
            {...fadeUp(1.05)}
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              <p className="font-mono text-xs uppercase tracking-[0.32em] text-ink sm:text-sm">
                Building what others only imagine.
              </p>
            </div>
            <p className="font-sans text-sm tracking-wide text-mist sm:text-base">
              {site.heroRoles}
            </p>
          </motion.div>
        </div>

        <motion.div
          className="grid grid-cols-2 items-end gap-6 md:grid-cols-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: 1.2, delay: 1.25, ease: EASE_EXPO }}
        >
          <div className="flex flex-col gap-5">
            <p className="max-w-[17rem] font-sans text-sm leading-relaxed text-mist">
              {site.mission}
            </p>
            <MagneticButton
              onClick={() => scrollTo("about", -72)}
              ariaLabel="Scroll to explore"
              className="pointer-events-auto"
            >
              <span className="flex size-14 items-center justify-center rounded-full border border-hairline text-ink transition-colors duration-300 hover:border-accent hover:text-accent">
                <ArrowDown className="size-4" strokeWidth={1.5} />
              </span>
            </MagneticButton>
          </div>

          <div className="hidden justify-center md:flex">
            <ScrollHint active={active} />
          </div>

          <div className="flex items-center justify-end gap-3">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" aria-hidden="true" />
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mist">
              {site.availability}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
