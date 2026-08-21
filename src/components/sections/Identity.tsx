import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Identity() {
  const [active, setActive] = useState(0);

  return (
    <section
      id="identity"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="—" title="Identity" label="Who I am" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-mist">
            I operate as
          </p>
        </Reveal>

        {/* Large identity words */}
        <div className="mt-12 space-y-2">
          {site.identities.map((identity, i) => (
            <Reveal key={identity.word} delay={i * 0.1}>
              <button
                type="button"
                data-hover
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={cn(
                  "group relative w-full text-left transition-colors duration-500",
                  "font-display text-[clamp(3rem,10vw,9rem)] font-semibold leading-[1.05] tracking-[-0.02em]",
                  active === i ? "text-ink" : "text-mist/30 hover:text-mist/50",
                )}
              >
                <span className="relative z-10">
                  {active === i ? (
                    <span className="text-ink">{identity.word}</span>
                  ) : (
                    <span className="text-stroke-faint">{identity.word}</span>
                  )}
                </span>
                {/* Active indicator */}
                <motion.span
                  className="absolute -left-4 top-1/2 hidden h-px bg-accent sm:block"
                  initial={false}
                  animate={{
                    width: active === i ? 24 : 0,
                    opacity: active === i ? 1 : 0,
                  }}
                  transition={{ duration: 0.5, ease: EASE_EXPO }}
                  style={{ translateY: "-50%" }}
                />
              </button>
            </Reveal>
          ))}
        </div>

        {/* Description panel */}
        <div className="relative mt-12 h-[120px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: EASE_EXPO }}
              className="absolute inset-0"
            >
              <div className="flex items-start gap-4">
                <span
                  className="mt-2 size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: site.identities[active].accent }}
                />
                <p className="max-w-xl font-sans text-base leading-relaxed text-mist sm:text-lg">
                  {site.identities[active].description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
