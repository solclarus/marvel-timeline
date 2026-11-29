import { CalendarDays, History, List, Map, Route, Users } from "lucide-react";

import type { ViewMode } from "@/lib/graph/layout";
import type { Messages } from "@/lib/i18n";
import type { Display } from "@/lib/url-state";

// What to look at, in one choice: the works as a map of how they connect,
// on a calendar of release dates or in story order, as a list, or the
// characters on their Earths. Each sets the display and, for the maps, the
// order; the list keeps its own order.
export type View = "connections" | "release" | "chronology" | "list" | "characters";

export const VIEWS: Array<{ value: View; label: keyof Messages; icon: typeof Route }> = [
  { value: "connections", label: "displayMap", icon: Map },
  { value: "release", label: "viewRelease", icon: CalendarDays },
  { value: "chronology", label: "viewChronology", icon: History },
  { value: "list", label: "displayList", icon: List },
  { value: "characters", label: "displayCharacters", icon: Users },
];

export const viewOf = (display: Display, mode: ViewMode): View =>
  display === "characters"
    ? "characters"
    : display === "list"
      ? "list"
      : mode === "recommended"
        ? "connections"
        : mode;

export function showView(
  view: View,
  onDisplayChange: (display: Display) => void,
  onModeChange: (mode: ViewMode) => void,
) {
  if (view === "characters" || view === "list") {
    onDisplayChange(view);
    return;
  }
  onDisplayChange("map");
  onModeChange(view === "connections" ? "recommended" : view);
}
