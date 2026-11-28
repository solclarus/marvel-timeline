import { describe, expect, it } from "vitest";

import { isUpcoming, WORKS } from "@/data/works";

import { progressOf } from "./progress";

const today = new Date("2026-11-28T12:00:00Z");
const out = WORKS.filter((w) => !isUpcoming(w, today));

describe("progressOf", () => {
  it("counts only what's out", () => {
    const progress = progressOf(new Set(), today);
    expect(progress.works).toEqual({ watched: 0, total: out.length });
    expect(progress.phases.reduce((sum, p) => sum + p.total, 0)).toBe(
      out.filter((w) => w.franchise === "mcu" && w.phase).length,
    );
    expect(progress.franchises.reduce((sum, f) => sum + f.total, 0)).toBe(out.length);
  });

  it("counts what's watched, overall and by phase", () => {
    const watched = new Set(["iron-man", "iron-man-2", "incredible-hulk"]);
    const progress = progressOf(watched, today);
    expect(progress.works.watched).toBe(3);
    expect(progress.minutes.watched).toBeGreaterThan(0);
    // Phase 1 is three of its works in.
    expect(progress.phases[0]).toMatchObject({ phase: 1, watched: 3 });
  });
});
