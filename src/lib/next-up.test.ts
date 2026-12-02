import { describe, expect, it } from "vitest";

import { isUpcoming, WORKS } from "@/data/works";

import { comingSoon, journeyIndex, nextUp, RECOMMENDED } from "./next-up";

const TODAY = new Date(2026, 11, 2);

describe("nextUp", () => {
  it("starts at the head of the recommended order", () => {
    const [first] = nextUp(new Set(), 1, TODAY);
    const lowest = Math.min(
      ...WORKS.filter((w) => w.recommendedOrder !== null).map((w) => w.recommendedOrder!),
    );
    expect(first.recommendedOrder).toBe(lowest);
  });

  it("skips what's watched, and keeps to the order", () => {
    const [first, second] = nextUp(new Set(), 2, TODAY);
    const after = nextUp(new Set([first.id]), 4, TODAY);
    expect(after[0].id).toBe(second.id);
    const orders = after.map((w) => w.recommendedOrder!);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });

  it("leaves out what isn't out yet, and is empty once everything out is watched", () => {
    const out = WORKS.filter((w) => !isUpcoming(w, TODAY)).map((w) => w.id);
    expect(nextUp(new Set(out), 4, TODAY)).toEqual([]);
  });
});

describe("comingSoon", () => {
  it("lists only works still to come, soonest first", () => {
    const soon = comingSoon(5, TODAY);
    expect(soon.every((w) => isUpcoming(w, TODAY))).toBe(true);
    const dates = soon.map((w) => w.releaseDate);
    expect(dates).toEqual([...dates].sort());
  });
});

describe("journeyIndex", () => {
  it("points at the next work in the recommended order", () => {
    expect(journeyIndex(new Set(), TODAY)).toBe(0);
    const [first, second] = nextUp(new Set(), 2, TODAY);
    expect(RECOMMENDED[journeyIndex(new Set([first.id]), TODAY)].id).toBe(second.id);
  });

  it("runs to the end once everything out is watched", () => {
    const out = WORKS.filter((w) => !isUpcoming(w, TODAY)).map((w) => w.id);
    expect(journeyIndex(new Set(out), TODAY)).toBe(RECOMMENDED.length);
  });
});
