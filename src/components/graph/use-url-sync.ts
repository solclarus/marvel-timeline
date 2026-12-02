import { useEffect } from "react";

import { serializeUrlState, type Display, type UrlState } from "@/lib/url-state";

// Mirrors the view into the query string so any state can be shared as a
// link. replaceState, not pushState: Back should leave the app, not step
// through every click. The screen is left out where the link implies it:
// home is the bare address, and a link with a work or a filter opens on
// the device's own screen (`deviceDisplay`). Each is named where it would
// otherwise read as the other.
export function useUrlSync({
  mode,
  selectedId,
  groupBy,
  visibleGroups,
  media,
  display,
  listFocus,
  deviceDisplay,
}: Omit<UrlState, "display"> & { display: Display; deviceDisplay: Display }) {
  useEffect(() => {
    const state = { mode, selectedId, groupBy, visibleGroups, media, listFocus };
    const implied = display === "home" || display === deviceDisplay;
    let search = serializeUrlState({ ...state, display: implied ? null : display });
    // Named after all where leaving it out would read as the other: the
    // device's screen with nothing else would read as home, and home with
    // anything else (an order, a filter) as the device's screen.
    if ((search === "") !== (display === "home")) {
      search = serializeUrlState({ ...state, display });
    }
    const { pathname, hash } = window.location;
    window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`);
  }, [mode, selectedId, groupBy, visibleGroups, media, display, listFocus, deviceDisplay]);
}
