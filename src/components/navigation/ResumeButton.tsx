import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

import { site } from "@/data/site";
import type { RoutePath } from "@/hooks/useRoute";
import { cn } from "@/lib/utils";

interface ResumeButtonProps {
  currentPath: RoutePath;
  onNavigate: (to: string) => void;
  className?: string;
}

/** Primary navigation action — RESUME ↗ (becomes HOME while on /resume). */
export function ResumeButton({ currentPath, onNavigate, className }: ResumeButtonProps) {
  const onResume = currentPath === "/resume";

  return (
    <motion.a
      href={site.resume.route}
      data-hover
      aria-label={onResume ? "Back to home" : "Open resume page"}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(onResume ? "/" : site.resume.route);
      }}
      whileTap={{ scale: 0.96 }}
      className={cn(
        "group relative flex items-center gap-2 overflow-hidden border border-hairline px-4 py-2",
        "font-mono text-[0.65rem] uppercase tracking-[0.25em]",
        "transition-colors duration-500 sm:px-5 sm:py-2.5",
        "bg-accent text-[#F9EBD7] hover:bg-burgundy hover:text-[#F9EBD7]",
        "data-[theme=dark]:bg-[#F9EBD7] data-[theme=dark]:text-forest data-[theme=dark]:hover:bg-burgundy data-[theme=dark]:hover:text-[#F9EBD7]",
        className,
      )}
    >
      <span>{onResume ? "HOME" : site.resume.label}</span>
      <ArrowUpRight
        className="size-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </motion.a>
  );
}
