import { describe, expect, it } from "vitest";

import { APPEARANCES } from "@/data/appearances";
import { CHARACTER_BY_ID, CHARACTERS } from "@/data/characters";
import { CROSSINGS } from "@/data/crossings";
import { earthsOf, WORKS } from "@/data/works";

import {
  CANVAS,
  CIRCLES,
  crossingPath,
  LABEL,
  labelAnchor,
  placeCharacters,
  SPACING,
} from "./character-venn";

const circle = (earth: string) => CIRCLES.find((c) => c.earth === earth)!;

describe("the characters' Earths", () => {
  it("are circles apart from each other, on the canvas", () => {
    const outside = CIRCLES.filter(
      (a) =>
        a.x - a.r < 0 || a.x + a.r > CANVAS.width || a.y - a.r < 0 || a.y + a.r > CANVAS.height,
    );
    expect(outside.map((c) => c.earth)).toEqual([]);
    const touching = CIRCLES.flatMap((a, i) =>
      CIRCLES.slice(i + 1)
        .filter((b) => Math.hypot(a.x - b.x, a.y - b.y) <= a.r + b.r)
        .map((b) => `${a.earth} / ${b.earth}`),
    );
    expect(touching).toEqual([]);
  });

  it("keep every Earth's name on the canvas", () => {
    const off = CIRCLES.filter((c) => {
      const at = labelAnchor(c);
      return (
        at.x - LABEL.width / 2 < 0 ||
        at.x + LABEL.width / 2 > CANVAS.width ||
        at.y - LABEL.height / 2 < 0 ||
        at.y + LABEL.height / 2 > CANVAS.height
      );
    });
    expect(off.map((c) => c.earth)).toEqual([]);
  });

  it("include every Earth the works are set on", () => {
    const earths = new Set(WORKS.flatMap((w) => earthsOf(w)));
    earths.delete("multiverse");
    const missing = [...earths].filter((e) => !CIRCLES.some((c) => c.earth === e));
    expect(missing).toEqual([]);
  });

  it("include every Earth a character comes from", () => {
    const missing = [...new Set(CHARACTERS.map((c) => c.earth))].filter(
      (e) => !CIRCLES.some((c) => c.earth === e),
    );
    expect(missing).toEqual([]);
  });

  it("list crossings to another Earth with a circle, in a work the character is in", () => {
    for (const { character, to, work } of CROSSINGS) {
      const c = CHARACTER_BY_ID.get(character);
      expect(c?.id).toBe(character);
      expect(to).not.toBe(c!.earth);
      expect(CIRCLES.map((k) => k.earth)).toContain(to);
      const { main, cameo = [] } = APPEARANCES[character];
      expect([...main, ...cameo]).toContain(work);
    }
  });

  const placed = placeCharacters();

  it("place every character with a circle in their own, and only there", () => {
    const withCircle = CHARACTERS.filter((c) => CIRCLES.some((k) => k.earth === c.earth));
    expect(placed).toHaveLength(withCircle.length);
    const wrong = placed.flatMap((p) =>
      CIRCLES.filter(
        (c) => Math.hypot(p.x - c.x, p.y - c.y) < c.r !== (c.earth === p.character.earth),
      ).map((c) => `${p.character.id} / ${c.earth}`),
    );
    expect(wrong).toEqual([]);
  });

  it("seat those who crossed nearer where they went than the rest of their Earth", () => {
    const farther = placed
      .filter((p) => p.crossings.length > 0)
      .filter((p) => {
        const to = circle(p.crossings[0].to);
        const d = (q: { x: number; y: number }) => Math.hypot(q.x - to.x, q.y - to.y);
        return placed.some(
          (q) => q.crossings.length === 0 && q.character.earth === p.character.earth && d(q) < d(p),
        );
      });
    expect(farther.map((p) => p.character.id)).toEqual([]);
  });

  it("route arrows round the other Earths' circles, grazing an edge at most", () => {
    const cutting = placed.flatMap((p) =>
      p.crossings.flatMap((crossing) => {
        const { points } = crossingPath({ ...p, earth: p.character.earth }, circle(crossing.to));
        const others = CIRCLES.filter(
          (c) => c.earth !== p.character.earth && c.earth !== crossing.to,
        );
        return others
          .filter((c) =>
            points.slice(1).some((q, i) => {
              const a = points[i];
              const dx = q.x - a.x;
              const dy = q.y - a.y;
              const t = Math.max(
                0,
                Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1)),
              );
              return Math.hypot(a.x + dx * t - c.x, a.y + dy * t - c.y) < c.r - 24;
            }),
          )
          .map((c) => `${p.character.id} > ${crossing.to} cuts ${c.earth}`);
      }),
    );
    expect(cutting).toEqual([]);
  });

  it("keep arrows on the canvas", () => {
    const off = placed.flatMap((p) =>
      p.crossings
        .filter((crossing) =>
          crossingPath({ ...p, earth: p.character.earth }, circle(crossing.to)).points.some(
            (q) => q.x < 0 || q.y < 0 || q.x > CANVAS.width || q.y > CANVAS.height,
          ),
        )
        .map((crossing) => `${p.character.id} > ${crossing.to}`),
    );
    expect(off).toEqual([]);
  });

  it("keep icons the grid's spacing apart", () => {
    const overlapping = placed.flatMap((p, i) =>
      placed
        .slice(i + 1)
        .filter((q) => Math.hypot(p.x - q.x, p.y - q.y) < SPACING - 0.5)
        .map((q) => `${p.character.id} / ${q.character.id}`),
    );
    expect(overlapping).toEqual([]);
  });
});
