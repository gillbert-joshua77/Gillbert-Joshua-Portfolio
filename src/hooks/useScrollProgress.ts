import { useEffect, useRef, useState } from "react";

/**
 * Returns a normalized [0, 1] scroll progress value for a given element ref.
 * 0 = element just entered viewport (top edge at bottom of screen)
 * 1 = element has fully exited upward
 *
 * Useful for driving 3D scenes and section transitions with scroll position.
 */
export function useScrollProgress(
  ref: React.RefObject<Element | null>,
  options?: { offset?: number },
): number {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const offset = options?.offset ?? 0;

    const update = () => {
      const rect   = el.getBoundingClientRect();
      const vh     = window.innerHeight;
      // Total travel distance: from bottom of screen to element fully scrolled past
      const total  = vh + rect.height;
      // Current position: how far from the bottom of the screen the top of the element is
      const travel = vh - rect.top + offset;
      const p      = Math.min(Math.max(travel / total, 0), 1);
      setProgress(p);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };

    update(); // initial
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [ref, options?.offset]);

  return progress;
}
