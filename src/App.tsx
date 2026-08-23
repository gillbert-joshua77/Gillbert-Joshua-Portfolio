import { AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { Navbar } from "@/components/navigation/Navbar";
import { Cursor } from "@/components/ui/Cursor";
import { Preloader } from "@/components/transitions/Preloader";
import { useRoute, type RoutePath } from "@/hooks/useRoute";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { HomePage } from "@/pages/HomePage";
import { ResumePage } from "@/pages/ResumePage";

function RouteView({
  path,
  heroActive,
  onNavigate,
}: {
  path: RoutePath;
  heroActive: boolean;
  onNavigate: (to: string) => void;
}) {
  const { scrollToTop } = useSmoothScroll();

  useEffect(() => {
    scrollToTop();
  }, [path, scrollToTop]);

  return path === "/resume" ? (
    <ResumePage onNavigate={onNavigate} />
  ) : (
    <HomePage heroActive={heroActive} />
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const { path, navigate } = useRoute();

  return (
    <SmoothScrollProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-hairline focus:bg-paper focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.2em] focus:text-ink"
      >
        Skip to content
      </a>

      <Cursor />

      <AnimatePresence>
        {!loaded && <Preloader key="preloader" onComplete={() => setLoaded(true)} />}
      </AnimatePresence>

      <Navbar visible={loaded} currentPath={path} onNavigate={navigate} />

      <main id="main">
        <RouteView path={path} heroActive={loaded} onNavigate={navigate} />
      </main>
    </SmoothScrollProvider>
  );
}
