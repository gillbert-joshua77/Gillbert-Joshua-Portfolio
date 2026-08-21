import { animate, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface PreloaderProps {
  onComplete: () => void;
}

const STATUS_MESSAGES = [
  "Initializing interface",
  "Compiling shaders",
  "Charging the core",
  "Calibrating motion",
  "Ready",
] as const;

export function Preloader({ onComplete }: PreloaderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      const timer = window.setTimeout(() => onCompleteRef.current(), 500);
      return () => window.clearTimeout(timer);
    }

    const controls = animate(0, 100, {
      duration: 2.1,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (value) => setProgress(Math.round(value)),
      onComplete: () => {
        window.setTimeout(() => onCompleteRef.current(), 300);
      },
    });

    return () => controls.stop();
  }, [reducedMotion]);

  const statusIndex = Math.min(
    Math.floor((progress / 100) * STATUS_MESSAGES.length),
    STATUS_MESSAGES.length - 1,
  );

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex flex-col justify-between overflow-hidden bg-void px-6 py-6 sm:px-10 sm:py-8 lg:px-16"
      initial={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.9, ease: EASE_EXPO } }}
      aria-hidden="true"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 60%, rgba(124,58,237,0.08), transparent 70%)",
        }}
      />

      <div className="relative flex items-center justify-between">
        <span className="font-display text-lg font-semibold tracking-tight text-ink">
          {site.monogram}
          <span className="text-accent">.</span>
        </span>
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist">
          Portfolio — {site.year}
        </span>
      </div>

      <div className="relative flex items-center justify-center">
        <motion.p
          key={statusIndex}
          className="font-mono text-xs uppercase tracking-[0.4em] text-mist"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_EXPO }}
        >
          {STATUS_MESSAGES[statusIndex]}
        </motion.p>
      </div>

      <div className="relative flex items-end justify-between gap-6">
        <p className="mb-3 max-w-[16rem] font-mono text-[0.65rem] uppercase leading-relaxed tracking-[0.25em] text-mist sm:mb-5">
          {site.tagline}
        </p>
        <span className="font-display text-[clamp(4rem,13vw,9rem)] font-medium leading-none tracking-tight text-ink tabular-nums">
          {progress}
          <span className="text-accent">%</span>
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-px bg-hairline"
        role="presentation"
      >
        <div
          className="h-full origin-left bg-accent transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </motion.div>
  );
}
