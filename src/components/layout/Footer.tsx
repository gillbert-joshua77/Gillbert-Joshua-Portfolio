import { ArrowUp } from "lucide-react";

import { site } from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Footer() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer data-theme="dark" className="border-t border-[rgba(249,235,215,0.15)] bg-forest px-6 py-7 text-[#F9EBD7] sm:px-10 lg:px-16">
      <div className="flex items-center justify-between gap-6">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-[rgba(249,235,215,0.7)]">
          Ac {site.year} {site.firstName} {site.lastName}
        </p>
        <p className="hidden font-mono text-[0.65rem] uppercase tracking-[0.25em] text-[rgba(249,235,215,0.7)] md:block">
          {site.location.label}
        </p>
        <MagneticButton
          onClick={() => scrollTo(0)}
          ariaLabel="Back to top"
          strength={0.3}
        >
          <span className="flex size-10 items-center justify-center rounded-full border border-[rgba(249,235,215,0.15)] text-[rgba(249,235,215,0.7)] transition-colors duration-300 hover:border-accent hover:text-accent">
            <ArrowUp className="size-3.5" strokeWidth={1.5} />
          </span>
        </MagneticButton>
      </div>
    </footer>
  );
}
