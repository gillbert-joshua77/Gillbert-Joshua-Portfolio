import { useEffect, useState, type ReactNode } from "react";
import Lenis from "lenis";

import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { SmoothScrollContext, type SmoothScrollApi } from "@/hooks/useSmoothScroll";

interface SmoothScrollProviderProps {
  children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [api, setApi] = useState<SmoothScrollApi | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setApi({
        scrollTo: (target) => {
          if (typeof target === "number") {
            window.scrollTo({ top: target });
            return;
          }
          document.getElementById(target)?.scrollIntoView({ behavior: "auto" });
        },
        scrollToTop: () => window.scrollTo(0, 0),
        stop: () => {},
        start: () => {},
      });
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    const updateScrollTrigger = (): void => ScrollTrigger.update();
    lenis.on("scroll", updateScrollTrigger);

    const raf = (time: number): void => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    setApi({
      scrollTo: (target, offset = 0) => {
        if (typeof target === "number") {
          lenis.scrollTo(target, { offset });
          return;
        }
        const el = document.getElementById(target);
        if (el) lenis.scrollTo(el, { offset });
      },
      scrollToTop: () => lenis.scrollTo(0, { immediate: true }),
      stop: () => lenis.stop(),
      start: () => lenis.start(),
    });

    return () => {
      lenis.off("scroll", updateScrollTrigger);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return (
    <SmoothScrollContext.Provider value={api ?? fallback}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

const fallback: SmoothScrollApi = {
  scrollTo: () => {},
  scrollToTop: () => {},
  stop: () => {},
  start: () => {},
};
