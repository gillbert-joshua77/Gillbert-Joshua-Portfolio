import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { SPRING_SOFT, SPRING_SNAP } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type CursorMode = "default" | "hover" | "explore" | "view";

const INTERACTIVE_SELECTOR = 'a, button, [data-hover], [role="button"], input, textarea';

export function Cursor() {
  const reducedMotion = usePrefersReducedMotion();
  const [enabled,  setEnabled]  = useState(false);
  const [visible,  setVisible]  = useState(false);
  const [pressed,  setPressed]  = useState(false);
  const [mode,     setMode]     = useState<CursorMode>("default");

  const dotX  = useMotionValue(-200);
  const dotY  = useMotionValue(-200);
  const ringX = useMotionValue(-200);
  const ringY = useMotionValue(-200);

  const springRingX = useSpring(ringX, SPRING_SOFT);
  const springRingY = useSpring(ringY, SPRING_SOFT);

  // Label spring for smooth in/out
  const labelOpacity = useSpring(0, { stiffness: 220, damping: 22, mass: 0.5 });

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

    const onMove = (e: MouseEvent): void => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);
      setVisible(true);
    };

    const onOver = (e: MouseEvent): void => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) { setMode("default"); return; }

      const cursorAttr = target.closest("[data-cursor]")?.getAttribute("data-cursor");
      if (cursorAttr === "explore") { setMode("explore"); return; }
      if (cursorAttr === "view")    { setMode("view");    return; }

      const isInteractive = Boolean(target.closest(INTERACTIVE_SELECTOR));
      setMode(isInteractive ? "hover" : "default");
    };

    const onDown = (): void => setPressed(true);
    const onUp   = (): void => setPressed(false);
    const onLeave = (): void => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup",   onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup",   onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, dotX, dotY, ringX, ringY]);

  // Drive label opacity spring from mode
  useEffect(() => {
    labelOpacity.set(mode === "explore" || mode === "view" ? 1 : 0);
  }, [mode, labelOpacity]);

  if (!enabled) return null;

  // Ring size per mode
  const ringScale = pressed ? 0.72
    : mode === "explore" || mode === "view" ? 2.6
    : mode === "hover"                      ? 1.72
    : 1;

  // Ring shape: pill for project modes, circle otherwise
  const ringBorderRadius = mode === "explore" || mode === "view" ? "6px" : "50%";

  const label = mode === "explore" ? "EXPLORE" : mode === "view" ? "VIEW" : "";

  return (
    <>
      {/* Inner dot — moves instantly */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[92] size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink mix-blend-difference"
        style={{ x: dotX, y: dotY }}
        animate={{ opacity: visible ? 1 : 0, scale: pressed ? 0.55 : 1 }}
        transition={SPRING_SNAP}
      />

      {/* Ring — springy lag */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[91] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center border mix-blend-difference"
        style={{
          x:            springRingX,
          y:            springRingY,
          width:        36,
          height:       mode === "explore" || mode === "view" ? 28 : 36,
          borderRadius: ringBorderRadius,
          borderColor:  "rgba(245,245,245,0.5)",
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale:   ringScale,
        }}
        transition={SPRING_SNAP}
      >
        {/* Label inside the expanded ring */}
        <motion.span
          style={{ opacity: labelOpacity }}
          className="whitespace-nowrap font-mono text-[6px] uppercase tracking-[0.22em] text-ink"
        >
          {label}
        </motion.span>
      </motion.div>
    </>
  );
}
