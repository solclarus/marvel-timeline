import { describe, expect, it } from "vitest";

import type { WorkNode } from "@/data/works";

import { daysUntil } from "./release-date";

const work = (releaseDate: string, releasePrecision?: WorkNode["releasePrecision"]) =>
  ({ releaseDate, releasePrecision }) as WorkNode;

describe("daysUntil", () => {
  const today = new Date(2026, 10, 29, 23, 30); // late on Nov 29, local time

  it("counts whole days to the release, by the viewer's calendar", () => {
    expect(daysUntil(work("2026-12-16"), today)).toBe(17);
    expect(daysUntil(work("2026-11-30"), today)).toBe(1);
    expect(daysUntil(work("2026-11-29"), today)).toBe(0);
    expect(daysUntil(work("2026-11-20"), today)).toBe(-9);
  });

  it("has no count for a date known only to the month or year", () => {
    expect(daysUntil(work("2027-07-01", "month"), today)).toBeNull();
    expect(daysUntil(work("2028-01-01", "year"), today)).toBeNull();
  });
});
