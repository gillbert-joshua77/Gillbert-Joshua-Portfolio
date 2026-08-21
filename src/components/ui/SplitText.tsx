import { motion, type Variants } from "framer-motion";
import { useMemo } from "react";

import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type SplitMode = "chars" | "words";

interface SplitTextProps {
  text: string;
  className?: string;
  charClassName?: string;
  mode?: SplitMode;
  delay?: number;
  stagger?: number;
  duration?: number;
  active?: boolean;
}

export function SplitText({
  text,
  className,
  charClassName,
  mode = "chars",
  delay = 0,
  stagger = 0.028,
  duration = 0.9,
  active = true,
}: SplitTextProps) {
  const reducedMotion = usePrefersReducedMotion();

  const units = useMemo(() => {
    if (mode === "words") return text.split(" ").map((word) => [word]);
    return text.split(" ").map((word) => Array.from(word));
  }, [text, mode]);

  const container = useMemo<Variants>(
    () => ({
      hidden: {},
      visible: {
        transition: { staggerChildren: stagger, delayChildren: delay },
      },
    }),
    [stagger, delay],
  );

  const unit = useMemo<Variants>(
    () => ({
      hidden: { y: "115%", rotate: 3 },
      visible: {
        y: "0%",
        rotate: 0,
        transition: { duration, ease: EASE_EXPO },
      },
    }),
    [duration],
  );

  if (reducedMotion) {
    return <span className={className}>{text}</span>;
  }

  let unitIndex = 0;

  return (
    <motion.span
      className={cn("inline", className)}
      variants={container}
      initial="hidden"
      animate={active ? "visible" : "hidden"}
      aria-label={text}
    >
      {units.map((wordUnits, wordIdx) => (
        <span
          key={`${wordUnits.join("")}-${wordIdx}`}
          className="inline-block overflow-hidden whitespace-nowrap align-bottom pb-[0.08em] -mb-[0.08em]"
          aria-hidden="true"
        >
          {wordUnits.map((char) => {
            const current = unitIndex++;
            return (
              <motion.span
                key={`${char}-${current}`}
                variants={unit}
                className={cn("inline-block will-change-transform", charClassName)}
              >
                {char}
              </motion.span>
            );
          })}
          {wordIdx < units.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  );
}
