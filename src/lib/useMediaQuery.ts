"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe media query hook.
 *
 * `useSyncExternalStore` is the right tool here: a media query really is an
 * external store, and the server snapshot (`false`) keeps the first client
 * render identical to the server's so hydration stays quiet. Doing this with
 * `useState` + `useEffect` would cascade an extra render on every mount.
 *
 * Layout is handled with CSS wherever possible; this is only for behaviour
 * that genuinely differs — a map pin opening a drawer on desktop and a bottom
 * sheet on a phone.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onStoreChange);
      return () => mediaQuery.removeEventListener("change", onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/** Matches the `lg` breakpoint, where the split view appears. */
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)");
