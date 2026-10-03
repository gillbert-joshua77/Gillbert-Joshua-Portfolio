import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { EASE_EXPO } from "@/lib/motion";

interface SectionHeadingProps {
  index: string;
  title: string;
  label?: string;
  className?: string;
  id?: string;
}

export function SectionHeading({ index, title, label, className, id }: SectionHeadingProps) {
  return (
    <div className={cn("flex items-center gap-4 sm:gap-6", className)}>
      <span className="font-mono text-xs tracking-[0.3em] text-accent">{index}</span>
      <motion.span
        className="h-px flex-1 origin-left bg-hairline"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE_EXPO }}
      />
      <h2 id={id} className="font-display text-sm font-medium uppercase tracking-[0.25em] text-ink">
        {title}
      </h2>
      {label && (
        <span className="hidden font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist md:block">
          {label}
        </span>
      )}
    </div>
  );
}
