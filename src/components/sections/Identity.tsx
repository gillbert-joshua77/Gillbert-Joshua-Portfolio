import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Identity() {
  const [active, setActive] = useState(0);

  return (
    <section id="identity" aria-labelledby="identity-heading" className="relative px-6 py-40 sm:px-10 sm:py-48 lg:px-16 lg:py-56">
      <SectionHeading index="03" title="Identity" label="Who I am" id="identity-heading" />

      <div className="mt-24 sm:mt-32">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-mist">
            I operate as
          </p>
        </Reveal>

        {/* Giant identity words — outlined at rest, filled on hover */}
        <div className="mt-14 space-y-2 sm:space-y-4">
          {site.identities.map((identity, i) => (
            <div key={identity.word} className="overflow-hidden">
              <button
                type="button"
                data-hover
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-describedby={active === i ? `identity-desc-${i}` : undefined}
                className="group relative block w-full text-left py-1"
              >
                {/* Filled layer — slides up over the outline on hover/focus/active */}
                <span
                  className={
                    active === i
                      ? "block font-display text-[clamp(3.2rem,11.5vw,10.5rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink transition-colors duration-500"
                      : "block font-display text-[clamp(3.2rem,11.5vw,10.5rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-stroke-faint transition-all duration-500 group-hover:text-ink group-hover:text-stroke-ink group-focus-visible:text-ink"
                  }
                >
                  {identity.word}
                </span>

                {/* Active accent line */}
                <motion.span
                  className="absolute -left-6 top-1/2 hidden h-px bg-accent sm:block"
                  initial={false}
                  animate={{
                    width: active === i ? 28 : 0,
                    opacity: active === i ? 1 : 0,
                  }}
                  transition={{ duration: 0.5, ease: EASE_EXPO }}
                  style={{ translateY: "-50%" }}
                />

                {/* Row meta */}
                <span className="absolute right-1 top-3 font-mono text-[0.65rem] tracking-[0.3em] text-faded">
                  0{i + 1}
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* Description panel — elegant editorial panel */}
        <div className="relative mt-16 min-h-[100px] border border-hairline bg-surface/70 p-6 sm:p-8 backdrop-blur-sm sm:min-h-[96px]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: EASE_EXPO }}
              className="flex items-start gap-4"
            >
              <span className="mt-2.5 size-1.5 shrink-0 bg-accent" aria-hidden="true" />
              <div className="space-y-1">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                  MANIFESTO — {site.identities[active].word}
                </span>
                <p
                  id={`identity-desc-${active}`}
                  className="max-w-2xl font-sans text-base leading-relaxed text-mist sm:text-lg"
                >
                  {site.identities[active].description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Decorative divider */}
      <div className="mt-32 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-hairline" />
        <span className="size-1 rounded-full bg-accent" />
        <span className="h-px flex-1 bg-hairline" />
      </div>
    </section>
  );
}
