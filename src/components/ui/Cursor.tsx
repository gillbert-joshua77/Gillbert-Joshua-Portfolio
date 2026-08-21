import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

import { SPRING_SOFT, SPRING_SNAP } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const INTERACTIVE_SELECTOR = 'a, button, [data-hover], [role="button"], input, textarea';

export function Cursor() {
  const reducedMotion = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringX = useMotionValue(-100);
  const ringY = useMotionValue(-100);

  const springRingX = useSpring(ringX, SPRING_SOFT);
  const springRingY = useSpring(ringY, SPRING_SOFT);

  useEffect(() => {
    if (reducedMotion) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);
    document.documentElement.classList.add("cursor-active");
    return () => document.documentElement.classList.remove("cursor-active");
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (event: MouseEvent): void => {
      dotX.set(event.clientX);
      dotY.set(event.clientY);
      ringX.set(event.clientX);
      ringY.set(event.clientY);
      setVisible(true);
    };

    const onOver = (event: MouseEvent): void => {
      const target = event.target instanceof Element ? event.target : null;
      setHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const onDown = (): void => setPressed(true);
    const onUp = (): void => setPressed(false);
    const onLeaveWindow = (): void => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeaveWindow);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeaveWindow);
    };
  }, [enabled, dotX, dotY, ringX, ringY]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink mix-blend-difference"
        style={{ x: dotX, y: dotY }}
        animate={{ opacity: visible ? 1 : 0, scale: pressed ? 0.6 : 1 }}
        transition={SPRING_SNAP}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[89] size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/40 mix-blend-difference"
        style={{ x: springRingX, y: springRingY }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.8 : hovering ? 1.7 : 1,
        }}
        transition={SPRING_SNAP}
      />
    </>
  );
}
