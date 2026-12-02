import { useState } from "react";

import type { Display } from "@/lib/url-state";

// Where works open on this device: phones on the list, the map being hard
// to read that small; anything wider on the map.
export const DEVICE_DISPLAY: Extract<Display, "map" | "list"> = window.matchMedia(
  "(max-width: 640px)",
).matches
  ? "list"
  : "map";

// Which screen. The bare address opens the home dashboard; a link to a
// work, a list or a filter opens where works show on this device. Only the
// command bar and the dashboard switch it; the card never does.
export function useDisplay(initial: Display | null, bare: boolean) {
  return useState<Display>(initial ?? (bare ? "home" : DEVICE_DISPLAY));
}
