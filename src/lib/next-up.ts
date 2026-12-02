import { isUpcoming, WORKS, type WorkNode } from "@/data/works";

// The recommended watch order, upcoming works included.
export const RECOMMENDED = WORKS.filter((w) => w.recommendedOrder !== null).sort(
  (a, b) => a.recommendedOrder! - b.recommendedOrder!,
);

// What to watch next: the first works in the recommended order not yet
// watched and already out, `count` of them. Empty once everything out is
// watched.
export function nextUp(watched: ReadonlySet<string>, count = 4, today = new Date()): WorkNode[] {
  return RECOMMENDED.filter((w) => !watched.has(w.id) && !isUpcoming(w, today)).slice(0, count);
}

// What's still to come, soonest first.
export function comingSoon(count = 5, today = new Date()): WorkNode[] {
  return WORKS.filter((w) => isUpcoming(w, today))
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
    .slice(0, count);
}

// Where the viewer stands in the recommended order: the index of the next
// work to watch, or the order's length once everything out is watched.
export function journeyIndex(watched: ReadonlySet<string>, today = new Date()): number {
  const index = RECOMMENDED.findIndex((w) => !watched.has(w.id) && !isUpcoming(w, today));
  return index === -1 ? RECOMMENDED.length : index;
}
