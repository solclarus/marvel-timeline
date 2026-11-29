import { useSyncExternalStore } from "react";

// The layout's breakpoints, as Tailwind's: `md`, where the zoom controls
// appear; `lg`, where the card becomes a sidebar on the left and the
// controls stand on the right; `xl`, where the view controls line the top.
export const BREAKPOINTS = { md: 768, lg: 1024, xl: 1280 } as const;

// One MediaQueryList per query, made once and shared by every subscriber.
const lists = new Map<string, MediaQueryList>();
const listFor = (query: string) => {
  let list = lists.get(query);
  if (!list) lists.set(query, (list = window.matchMedia(query)));
  return list;
};

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = listFor(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => listFor(query).matches,
  );
}

export const useWide = () => useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`);
export const useWider = () => useMediaQuery(`(min-width: ${BREAKPOINTS.xl}px)`);
