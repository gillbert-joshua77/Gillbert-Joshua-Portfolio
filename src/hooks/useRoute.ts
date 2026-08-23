import { useCallback, useEffect, useState } from "react";

export type RoutePath = "/" | "/resume";

const ROUTES: readonly RoutePath[] = ["/", "/resume"];

/** Collapse any pathname to a known route — unknown paths fall back home. */
export function normalizePath(pathname: string): RoutePath {
  const clean = `/${pathname.split("?")[0]?.split("#")[0]?.replace(/^\/+|\/+$/g, "") ?? ""}`;
  return (ROUTES as readonly string[]).includes(clean) ? (clean as RoutePath) : "/";
}

/**
 * Minimal history-based router — avoids adding react-router for a two-route
 * site. State lives in one component (App); children receive callbacks.
 */
export function useRoute(): {
  path: RoutePath;
  navigate: (to: string) => void;
} {
  const [path, setPath] = useState<RoutePath>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const sync = (): void => setPath(normalizePath(window.location.pathname));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const navigate = useCallback((to: string) => {
    const target = normalizePath(to);
    if (target === normalizePath(window.location.pathname)) return;
    window.history.pushState({ path: target }, "", target);
    setPath(target);
  }, []);

  return { path, navigate };
}
