import { describe, expect, it } from "vitest";

import { CHARACTERS } from "@/data/characters";

import { CIRCLES, placeCharacters, SLOT, visitedEarth } from "./character-venn";

const byId = (id: string) => CHARACTERS.find((c) => c.id === id)!;

describe("the characters' Venn diagram", () => {
  it("puts visitors where their Earth overlaps the one they came to", () => {
    expect(visitedEarth(byId("logan"))).toBe("616");
    expect(visitedEarth(byId("peter-parker-raimi"))).toBe("616");
    expect(visitedEarth(byId("miles-morales"))).toBe("65");
    expect(visitedEarth(byId("storm"))).toBe(null);
    // The MCU's own stay home.
    expect(visitedEarth(byId("peter-parker"))).toBe(null);
  });

  const placed = placeCharacters();
  const circle = (earth: string) => CIRCLES.find((c) => c.earth === earth)!;
  const inside = (p: { x: number; y: number }, earth: string) =>
    Math.hypot(p.x - circle(earth).x, p.y - circle(earth).y) < circle(earth).r;

  it("places every character with a circle, in theirs, and nowhere else", () => {
    const withCircle = CHARACTERS.filter((c) => CIRCLES.some((k) => k.earth === c.earth));
    expect(placed).toHaveLength(withCircle.length);
    for (const p of placed) {
      const earths = [p.character.earth, ...(p.visited ? [p.visited] : [])];
      const wrong = CIRCLES.filter((c) => inside(p, c.earth) !== earths.includes(c.earth));
      expect(wrong.map((c) => `${p.character.id} / ${c.earth}`)).toEqual([]);
    }
  });

  it("never lets two icons overlap", () => {
    for (const [i, p] of placed.entries()) {
      for (const q of placed.slice(i + 1)) {
        expect(Math.abs(p.x - q.x) >= SLOT.width || Math.abs(p.y - q.y) >= SLOT.height).toBe(true);
      }
    }
  });
});
