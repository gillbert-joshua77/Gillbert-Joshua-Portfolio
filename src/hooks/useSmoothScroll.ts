import { createContext, useContext } from "react";

export interface SmoothScrollApi {
  scrollTo: (target: string | number, offset?: number) => void;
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
  stop: () => {},
  start: () => {},
});

export function useSmoothScroll(): SmoothScrollApi {
  return useContext(SmoothScrollContext);
}
