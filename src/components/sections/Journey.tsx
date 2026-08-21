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
  milestone: "bg-ink",
  aspiration: "bg-mist",
};

export function Journey() {
  const reducedMotion = usePrefersReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const inView = useInView(timelineRef, { once: true, margin: "-10%" });

  return (
    <section
      id="journey"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="06" title="Journey" label="Timeline" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-ink">
            THE PATH
            <br />
            <span className="text-stroke-faint">AHEAD.</span>
          </h2>
        </Reveal>
      </div>

      {/* Timeline */}
      <div ref={timelineRef} className="relative mt-20 sm:mt-28">
        {/* Vertical line */}
        <div className="absolute left-[7px] top-0 h-full w-px bg-hairline sm:left-1/2 sm:-translate-x-px" />
        {/* Scroll-driven fill — isolated so only this node re-renders on scroll */}
        <TimelineFill timelineRef={timelineRef} />

        <div className="space-y-16 sm:space-y-24">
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
                  delay: i * 0.15,
                  ease: EASE_EXPO,
                }}
              >
                {/* Desktop: left content */}
                <div
                  className={cn(
                    "hidden w-1/2 sm:block",
                    isLeft ? "pr-12 text-right" : "order-2 pl-12 text-left",
                  )}
                >
                  {isLeft ? (
                    <TimelineContent item={item} />
                  ) : (
                    <div />
                  )}
                </div>

                {/* Dot */}
                <div className="relative z-10 shrink-0">
                  <span
                    className={cn(
                      "block size-[15px] rounded-full border-2 border-void",
                      typeColors[item.type],
                    )}
                  />
                </div>

                {/* Desktop: right content */}
                <div
                  className={cn(
                    "hidden w-1/2 sm:block",
                    isLeft ? "" : "order-1 pr-12 text-right",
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
    <div>
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
        {item.year}
      </span>
      <h3 className="mt-2 font-display text-[clamp(1.3rem,3vw,2rem)] font-medium tracking-tight text-ink">
        {item.event}
      </h3>
      <p className="mt-1 font-sans text-sm text-mist">
        {item.detail}
      </p>
    </div>
  );
}
