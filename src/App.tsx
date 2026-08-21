import { AnimatePresence } from "framer-motion";
import { useState } from "react";

import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { Navbar } from "@/components/navigation/Navbar";
import { Cursor } from "@/components/ui/Cursor";
import { Preloader } from "@/components/transitions/Preloader";
import { HomePage } from "@/pages/HomePage";

export default function App() {
  const [loaded, setLoaded] = useState(false);

  return (
    <SmoothScrollProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-hairline focus:bg-void focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.2em] focus:text-ink"
      >
        Skip to content
      </a>

      <Cursor />

      <AnimatePresence>
        {!loaded && <Preloader key="preloader" onComplete={() => setLoaded(true)} />}
      </AnimatePresence>

      <Navbar visible={loaded} />

      <main id="main">
        <HomePage heroActive={loaded} />
      </main>
    </SmoothScrollProvider>
  );
}
