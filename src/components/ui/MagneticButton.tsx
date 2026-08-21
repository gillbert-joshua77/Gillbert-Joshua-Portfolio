import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, type MouseEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { SPRING_SOFT } from "@/lib/motion";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  href?: string;
  onClick?: () => void;
  ariaLabel?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  className,
  innerClassName,
  href,
  onClick,
  ariaLabel,
  strength = 0.4,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const outerX = useMotionValue(0);
  const outerY = useMotionValue(0);
  const innerX = useMotionValue(0);
  const innerY = useMotionValue(0);

  const springOuterX = useSpring(outerX, SPRING_SOFT);
  const springOuterY = useSpring(outerY, SPRING_SOFT);
  const springInnerX = useSpring(innerX, SPRING_SOFT);
  const springInnerY = useSpring(innerY, SPRING_SOFT);

  const handleMove = (event: MouseEvent): void => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    outerX.set(relX * strength);
    outerY.set(relY * strength);
    innerX.set(relX * strength * 0.35);
    innerY.set(relY * strength * 0.35);
  };

  const handleLeave = (): void => {
    outerX.set(0);
    outerY.set(0);
    innerX.set(0);
    innerY.set(0);
  };

  const content = (
    <motion.span
      className={cn("pointer-events-none relative z-10 flex items-center gap-2", innerClassName)}
      style={{ x: springInnerX, y: springInnerY }}
    >
      {children}
    </motion.span>
  );

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springOuterX, y: springOuterY }}
      className={cn("inline-block", className)}
    >
      {href ? (
        <a
          href={href}
          aria-label={ariaLabel}
          data-hover
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer noopener" : undefined}
          className="flex h-full w-full items-center justify-center"
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          data-hover
          className="flex h-full w-full items-center justify-center"
        >
          {content}
        </button>
      )}
    </motion.div>
  );
}
