import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { MenuOverlay } from "./MenuOverlay";

interface NavbarProps {
  visible: boolean;
}

export function Navbar({ visible }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollTo, stop, start } = useSmoothScroll();
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = (): void => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 140 && y > lastY.current + 4) {
        setHidden(true);
      } else if (y < lastY.current - 4) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      stop();
      setHidden(false);
    } else {
      start();
    }
  }, [menuOpen, stop, start]);

  const handleLogo = (): void => {
    if (menuOpen) setMenuOpen(false);
    scrollTo(0);
  };

  return (
    <>
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled && !menuOpen
            ? "border-b border-hairline bg-void/70 backdrop-blur-md"
            : "border-b border-transparent",
        )}
        initial={{ y: -80, opacity: 0 }}
        animate={{
          y: visible && !hidden ? 0 : -96,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
      >
        <div className="flex items-center justify-between px-6 py-5 sm:px-10 lg:px-16">
          <button
            type="button"
            onClick={handleLogo}
            data-hover
            aria-label="Back to top"
            className="group flex items-center gap-2"
          >
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              {site.monogram}
              <span className="text-accent">.</span>
            </span>
          </button>

          <div className="flex items-center gap-8">
            <p className="hidden font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist md:block">
              {site.location.label}
            </p>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              data-hover
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="group relative flex h-10 w-12 items-center justify-center"
            >
              <span
                className={cn(
                  "absolute h-px w-7 bg-ink transition-all duration-300",
                  menuOpen ? "rotate-45" : "-translate-y-[4px] group-hover:-translate-y-[6px]",
                )}
              />
              <span
                className={cn(
                  "absolute h-px w-7 bg-ink transition-all duration-300",
                  menuOpen ? "-rotate-45" : "translate-y-[4px] group-hover:translate-y-[6px]",
                )}
              />
            </button>
          </div>
        </div>
      </motion.header>

      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
