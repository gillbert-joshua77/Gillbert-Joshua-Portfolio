import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { navbarLinks } from "@/data/navigation";
import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import type { RoutePath } from "@/hooks/useRoute";
import { MenuOverlay } from "./MenuOverlay";
import { ResumeButton } from "./ResumeButton";

interface NavbarProps {
  visible: boolean;
  currentPath: RoutePath;
  onNavigate: (to: string) => void;
}

export function Navbar({ visible, currentPath, onNavigate }: NavbarProps) {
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

  // Section links only make sense on the home page — route home first if needed.
  const goSection = (id: string): void => {
    if (currentPath !== "/") {
      onNavigate("/");
      window.setTimeout(() => scrollTo(id, -72), 420);
      return;
    }
    scrollTo(id, -72);
  };

  const handleLogo = (): void => {
    if (menuOpen) setMenuOpen(false);
    if (currentPath !== "/") {
      onNavigate("/");
      return;
    }
    scrollTo(0);
  };

  return (
    <>
      <motion.header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled && !menuOpen
            ? "border-b border-hairline bg-paper/80 backdrop-blur-md"
            : "border-b border-transparent",
        )}
        initial={{ y: -80, opacity: 0 }}
        animate={{
          y: visible && !hidden ? 0 : -96,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
      >
        <div className="flex items-center justify-between px-6 py-4 sm:px-10 lg:px-16">
          <a
            href={currentPath === "/" ? "#home" : "/"}
            data-hover
            aria-label="Back to home"
            className="group flex items-center gap-2"
            onClick={(e) => {
              e.preventDefault();
              handleLogo();
            }}
          >
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              {site.monogram}
              <span className="text-accent">.</span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {navbarLinks.map((item) => (
              <a
                key={item.id}
                href={currentPath === "/" ? `#${item.id}` : `/#${item.id}`}
                data-hover
                onClick={(e) => {
                  e.preventDefault();
                  goSection(item.id);
                }}
                className="group relative font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mist transition-colors duration-300 hover:text-ink"
              >
                {item.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-5 sm:gap-7">
            <ResumeButton currentPath={currentPath} onNavigate={onNavigate} />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              data-hover
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="group relative flex h-10 w-10 items-center justify-center"
            >
              <span
                className={cn(
                  "absolute h-px w-6 bg-ink transition-all duration-300",
                  menuOpen ? "rotate-45" : "-translate-y-[4px] group-hover:-translate-y-[6px]",
                )}
              />
              <span
                className={cn(
                  "absolute h-px w-6 bg-ink transition-all duration-300",
                  menuOpen ? "-rotate-45" : "translate-y-[4px] group-hover:translate-y-[6px]",
                )}
              />
            </button>
          </div>
        </div>
      </motion.header>

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        currentPath={currentPath}
        onNavigate={onNavigate}
      />
    </>
  );
}
