import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";

import { navItems } from "@/data/navigation";
import { site, socials } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import type { NavItem } from "@/data/navigation";
import type { RoutePath } from "@/hooks/useRoute";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  currentPath: RoutePath;
  onNavigate: (to: string) => void;
}

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.25 },
  },
};

const itemVariants = {
  hidden: { y: "120%" },
  visible: {
    y: "0%",
    transition: { duration: 0.9, ease: EASE_EXPO },
  },
};

export function MenuOverlay({ open, onClose, currentPath, onNavigate }: MenuOverlayProps) {
  const { scrollTo } = useSmoothScroll();
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const main = document.getElementById("main");
    main?.setAttribute("inert", "");
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 450);
    return () => {
      main?.removeAttribute("inert");
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  const handleItem = (item: NavItem): void => {
    onClose();
    if (item.kind === "route") {
      onNavigate(item.id);
      return;
    }
    if (currentPath !== "/") {
      onNavigate("/");
      window.setTimeout(() => scrollTo(item.id, -72), 460);
      return;
    }
    window.setTimeout(() => scrollTo(item.id, -72), 350);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[60] overflow-hidden bg-forest text-[#F9EBD7]"
          initial={{ clipPath: "circle(0% at calc(100% - 56px) 56px)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 56px) 56px)" }}
          exit={{ clipPath: "circle(0% at calc(100% - 56px) 56px)" }}
          transition={{ duration: 1.1, ease: EASE_EXPO }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[40vh] opacity-50"
            style={{
              background:
                "radial-gradient(ellipse 60% 55% at 75% 0%, rgba(4,106,56,0.08), transparent 70%)",
            }}
          />

          <nav
            className="flex flex-1 flex-col justify-center overflow-y-auto px-6 pt-24 sm:px-10 lg:px-16"
            data-lenis-prevent
          >
            <motion.ul variants={listVariants} initial="hidden" animate="visible" className="space-y-1 sm:space-y-2">
              {navItems.map((item) => (
                <li key={item.id} className="overflow-hidden">
                  <motion.div variants={itemVariants}>
                    <a
                      ref={item.index === "01" ? firstLinkRef : undefined}
                      href={item.kind === "route" ? item.id : `#${item.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        handleItem(item);
                      }}
                      data-hover
                      aria-current={item.kind === "route" && currentPath === item.id ? "page" : undefined}
                      className={cn(
                        "group flex items-baseline gap-4 py-1 sm:gap-6",
                        "font-display text-[clamp(2rem,7vw,4.5rem)] font-medium leading-[1.05] tracking-tight",
                        "text-mist transition-colors duration-300 hover:text-ink",
                        item.kind === "route" && "text-ink",
                      )}
                    >
                      <span className="font-mono text-xs tracking-[0.3em] text-accent sm:text-sm">
                        {item.index}
                      </span>
                      <span className="relative">
                        {item.label}
                        <span
                          className={cn(
                            "absolute -right-8 top-1/2 hidden -translate-y-1/2 sm:block",
                            "transition-all duration-300 group-hover:-right-10 group-hover:opacity-100",
                            item.kind === "route"
                              ? "text-accent opacity-100"
                              : "text-accent opacity-0",
                          )}
                        >
                          <ArrowUpRight className="size-6" strokeWidth={1.5} />
                        </span>
                      </span>
                    </a>
                  </motion.div>
                </li>
              ))}
            </motion.ul>
          </nav>

          <motion.div
            className="flex flex-col gap-3 px-6 pb-10 sm:flex-row sm:items-end sm:justify-between sm:px-10 lg:px-16"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.55, duration: 0.7, ease: EASE_EXPO }}
          >
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer noopener"
                  data-hover
                  className="group relative font-mono text-xs uppercase tracking-[0.25em] text-mist transition-colors hover:text-ink"
                >
                  {social.label}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
                </a>
              ))}
            </div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist">
              {site.location.label} — {site.year}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
