import { motion, useInView } from "framer-motion";
import { useRef } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useScrollProgress } from "@/hooks/useScrollProgress";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const typeColors: Record<string, string> = {
  education: "bg-accent",
  project: "bg-accent-soft",
  milestone: "bg-burgundy",
  aspiration: "bg-faded",
};

export function Journey() {
  const reducedMotion = usePrefersReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const inView = useInView(timelineRef, { once: true, margin: "-10%" });

  return (
    <section id="journey" aria-labelledby="journey-heading" className="relative px-6 py-40 sm:px-10 sm:py-48 lg:px-16 lg:py-56">
      <SectionHeading index="06" title="Journey" label="Timeline" id="journey-heading" />

      <div className="mt-24 sm:mt-32">
        <Reveal>
          <h2 className="font-display text-[clamp(2.2rem,5.5vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-ink">
            THE PATH
            <br />
            <span className="text-stroke-faint">AHEAD.</span>
          </h2>
        </Reveal>
      </div>

      {/* Timeline */}
      <div ref={timelineRef} className="relative mt-24 sm:mt-36">
        {/* Vertical hairline */}
        <div className="absolute left-[7px] top-0 h-full w-px bg-accent sm:left-1/2 sm:-translate-x-px" />
        {/* Scroll-driven fill — isolated so only this node re-renders on scroll */}
        <TimelineFill timelineRef={timelineRef} />

        <div className="space-y-24 sm:space-y-40">
          {site.journey.map((item, i) => {
            const isLeft = i % 2 === 0;

            return (
              <motion.div
                key={`${item.year}-${item.event}`}
                className={cn(
                  "relative flex items-start gap-8 sm:gap-0",
                  "sm:justify-center",
                )}
                initial={reducedMotion ? {} : { opacity: 0, y: 40 }}
                animate={
                  inView
                    ? { opacity: 1, y: 0 }
                    : reducedMotion
                      ? {}
                      : { opacity: 0, y: 40 }
                }
                transition={{
                  duration: 1,
                  delay: i * 0.12,
                  ease: EASE_EXPO,
                }}
              >
                {/* Desktop: left content */}
                <div
                  className={cn(
                    "hidden w-1/2 sm:block",
                    isLeft ? "pr-16 text-right" : "order-2 pl-16 text-left",
                  )}
                >
                  {isLeft ? (
                    <TimelineContent item={item} />
                  ) : (
                    <div />
                  )}
                </div>

                {/* Dot */}
                <div className="relative z-10 shrink-0 pt-[0.9rem]">
                  <span
                    className={cn(
                      "block size-[15px] rounded-full border-2 border-paper",
                      typeColors[item.type],
                    )}
                  />
                </div>

                {/* Desktop: right content */}
                <div
                  className={cn(
                    "hidden w-1/2 sm:block",
                    isLeft ? "" : "order-1 pr-16 text-right",
                  )}
                >
                  {!isLeft ? (
                    <TimelineContent item={item} />
                  ) : (
                    <div />
                  )}
                </div>

                {/* Mobile: always visible */}
                <div className="sm:hidden">
                  <TimelineContent item={item} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface TimelineItem {
  year: string;
  event: string;
  detail: string;
  type: string;
}

function TimelineFill({
  timelineRef,
}: {
  timelineRef: React.RefObject<HTMLDivElement | null>;
}) {
  const fill = useScrollProgress(timelineRef);
  return (
    <div
      aria-hidden="true"
      className="absolute left-[7px] top-0 h-full w-px origin-top bg-gradient-to-b from-accent to-accent-soft sm:left-1/2 sm:-translate-x-px"
      style={{ transform: `scaleY(${fill})` }}
    />
  );
}

function TimelineContent({ item }: { item: TimelineItem }) {
  return (
    <div className="group">
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
        {item.event}
      </span>
      {/* Huge year numeral — the editorial anchor */}
            <div className="mt-3 font-display text-[clamp(2.8rem,7vw,5.5rem)] font-semibold leading-none tracking-[-0.02em] text-ink transition-colors duration-500 group-hover:text-stroke-faint">
              <time dateTime={item.year}>{item.year}</time>
            </div>
      <p className="mt-4 max-w-sm font-sans text-sm leading-relaxed text-mist">
        <time dateTime={item.year}>{item.detail}</time>
      </p>
    </div>
  );
}
