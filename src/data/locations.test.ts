import { describe, expect, it } from "vitest";

import { WORK_BY_ID } from "@/lib/graph/relations";

import { PLACES, SPACE, SPOTS } from "./locations";

describe("places", () => {
  it("belong to works on the map, and sit on the globe", () => {
    expect(Object.keys(PLACES).filter((id) => !WORK_BY_ID.has(id))).toEqual([]);
    const off = Object.entries(PLACES).flatMap(([id, places]) =>
      places
        .filter((p) => Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180 || !p.name || !p.nameJa)
        .map((p) => `${id}: ${p.name}`),
    );
    expect(off).toEqual([]);
  });

  it("set worlds off Earth in works on the map", () => {
    expect(SPACE.flatMap((s) => s.works).filter((id) => !WORK_BY_ID.has(id))).toEqual([]);
  });

  it("give every real place its country", () => {
    const missing = SPOTS.filter(
      (s) => !s.fictional && !s.country && !/Arctic|Indian Ocean|Alps/.test(s.name),
    ).map((s) => s.name);
    expect(missing).toEqual([]);
  });
});
