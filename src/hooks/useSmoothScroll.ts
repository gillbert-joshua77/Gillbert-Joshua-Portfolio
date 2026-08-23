import { createContext, useContext } from "react";

export interface SmoothScrollApi {
  scrollTo: (target: string | number, offset?: number) => void;
  scrollToTop: () => void;
  stop: () => void;
  start: () => void;
}

export const SmoothScrollContext = createContext<SmoothScrollApi>({
  scrollTo: (target) => {
    if (typeof target === "number") {
      window.scrollTo({ top: target });
      return;
    }
    document.getElementById(target)?.scrollIntoView();
  },
  scrollToTop: () => window.scrollTo(0, 0),
  stop: () => {},
  start: () => {},
});

export function useSmoothScroll(): SmoothScrollApi {
  return useContext(SmoothScrollContext);
}
