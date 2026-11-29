import { useSyncExternalStore } from "react";

// Wide screens (Tailwind's `lg`, 1024px on) lay the app out differently: the
// card is a sidebar on the left and the controls stand on the right.
export const WIDE_QUERY = "(min-width: 1024px)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function useWide(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(WIDE_QUERY).matches);
}

// Wider still (Tailwind's `xl`, 1280px on): room for the view controls
// along the top, beside the search.
export const WIDER_QUERY = "(min-width: 1280px)";

const subscribeWider = (onChange: () => void) => {
  const query = window.matchMedia(WIDER_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function useWider(): boolean {
  return useSyncExternalStore(subscribeWider, () => window.matchMedia(WIDER_QUERY).matches);
}
