import { motion } from "framer-motion";

import { EASE_EXPO } from "@/lib/motion";

interface ScrollHintProps {
  active: boolean;
}

export function ScrollHint({ active }: ScrollHintProps) {
  return (
    <motion.div
      className="flex items-center gap-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 1, delay: 1.4, ease: EASE_EXPO }}
      aria-hidden="true"
    >
      <span className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-mist">
        Scroll
      </span>
      <span className="relative h-10 w-px overflow-hidden bg-hairline">
        <span className="absolute inset-0 animate-scroll-line bg-gradient-to-b from-transparent via-accent to-transparent" />
      </span>
    </motion.div>
  );
}
