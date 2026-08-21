import { useEffect, useRef } from "react";

export interface NormalizedMouse {
  x: number;
  y: number;
}

export function useNormalizedMouse(enabled = true): React.RefObject<NormalizedMouse> {
  const mouse = useRef<NormalizedMouse>({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;

    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;

    const onMove = (event: MouseEvent): void => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [enabled]);

  return mouse;
}
