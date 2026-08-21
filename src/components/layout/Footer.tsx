import { ArrowUp } from "lucide-react";

import { site } from "@/data/site";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Footer() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="border-t border-hairline px-6 py-7 sm:px-10 lg:px-16">
      <div className="flex items-center justify-between gap-6">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-mist">
          © {site.year} {site.firstName} {site.lastName}
        </p>
        <p className="hidden font-mono text-[0.65rem] uppercase tracking-[0.25em] text-mist md:block">
          {site.location.label}
        </p>
        <MagneticButton
          onClick={() => scrollTo(0)}
          ariaLabel="Back to top"
          strength={0.3}
        >
          <span className="flex size-10 items-center justify-center rounded-full border border-hairline text-mist transition-colors duration-300 hover:border-accent hover:text-accent">
            <ArrowUp className="size-3.5" strokeWidth={1.5} />
          </span>
        </MagneticButton>
      </div>
    </footer>
  );
}
