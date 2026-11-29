import { CalendarDays, History, Image, List, Map, Route, Type, Users } from "lucide-react";

import { MEDIA } from "@/data/works";
import { GROUPS, type GroupBy, type Grouping } from "@/lib/graph/groups";
import type { ViewMode } from "@/lib/graph/layout";
import type { NodeArt } from "@/lib/graph/metrics";
import type { MediaFilter } from "@/lib/graph/relations";
import type { MessageKey } from "@/lib/i18n";
import type { Display } from "@/lib/url-state";

// The view controls' model, rendered by the View panel, the top bar and the
// palette alike.

// What to look at, in one choice: the works as a map of how they connect,
// on a calendar of release dates or in story order, as a list, or the
// characters on their Earths. Each sets the display and, for the maps, the
// order; the list keeps its own order.
export type View = "connections" | "release" | "chronology" | "list" | "characters";

interface Choice<T> {
  value: T;
  label: MessageKey;
  icon: typeof Route;
}

export const VIEWS: Choice<View>[] = [
  { value: "connections", label: "displayMap", icon: Map },
  { value: "release", label: "viewRelease", icon: CalendarDays },
  { value: "chronology", label: "viewChronology", icon: History },
  { value: "list", label: "displayList", icon: List },
  { value: "characters", label: "displayCharacters", icon: Users },
];

// The list's order.
export const ORDERS: Choice<ViewMode>[] = [
  { value: "recommended", label: "modeRecommended", icon: Route },
  { value: "release", label: "modeRelease", icon: CalendarDays },
  { value: "chronology", label: "modeChronology", icon: History },
];

// How works are drawn.
export const ARTS: Choice<NodeArt>[] = [
  { value: "poster", label: "artPoster", icon: Image },
  { value: "logo", label: "artLogo", icon: Type },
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

// Which controls bear on a view: the order on the list alone, how works are
// drawn and the filters on all but the characters.
export const hasOrder = (view: View) => view === "list";
export const showsWorks = (view: View) => view !== "characters";

// Whether a filter hides anything: a kind of work, or a group.
export const isFiltered = (media: MediaFilter, grouping: Grouping) =>
  media.length < MEDIA.length || grouping.visible.size < GROUPS[grouping.by].length;

// What the View panel and the top bar both take.
export interface ViewControlsProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  display: Display;
  onDisplayChange: (display: Display) => void;
  media: MediaFilter;
  onMediaChange: (media: MediaFilter) => void;
  grouping: Grouping;
  onVisibleChange: (visible: Set<string>) => void;
  onGroupByChange: (by: GroupBy) => void;
}
