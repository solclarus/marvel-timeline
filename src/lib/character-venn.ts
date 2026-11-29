import { CHARACTERS, type Character, type Team } from "@/data/characters";
import { CROSSINGS, type Crossing } from "@/data/crossings";
import type { EarthId } from "@/data/works";

// The characters view: each Earth a circle, apart from the others, with
// its characters inside: the MCU's large in the middle, the rest around it.
// Everyone sits only in their own Earth's; those who crossed onto another
// on screen (src/data/crossings.ts) sit on the side facing it, and an
// arrow leads there.

export const CANVAS = { width: 1680, height: 1440 };
// Icons are placed by their centre, on an even triangular grid: each this
// far from its neighbours every way, wide enough for their names below.
export const ICON = 44;
export const SPACING = 76;

export interface Circle {
  earth: EarthId;
  x: number;
  y: number;
  r: number;
  // Where its name sits on its edge, in degrees (0 is right, 90 down).
  label: number;
}

const MCU_AT = { x: 830, y: 740, r: 420 };
// A circle `gap` beyond the MCU's edge, in the direction `angle`.
function around(earth: EarthId, angle: number, r: number, gap = 56): Circle {
  const d = MCU_AT.r + r + gap;
  const a = (angle * Math.PI) / 180;
  return {
    earth,
    x: Math.round(MCU_AT.x + d * Math.cos(a)),
    y: Math.round(MCU_AT.y + d * Math.sin(a)),
    r,
    label: angle,
  };
}

// Laid out by hand, every Earth the works are set on (but "multiverse",
// which is none): the MCU's in the middle, the others around it, the
// Spider-Men's Earths on the right, the Spider-Verse's in a row above,
// those with no characters yet small. A new Earth needs a place here; a
// test checks none overlap.
export const CIRCLES: Circle[] = [
  { earth: "616", ...MCU_AT, label: 90 },
  around("10005", -142, 160),
  around("96283", -36, 140),
  around("120703", 38, 130),
  around("688", 142, 100),
  around("838", 180, 70),
  around("89521", 163, 70),
  around("26320", 120, 70),
  around("701306", 100, 70),
  around("121698", 80, 70),
  around("828", 60, 70),
  around("86445", 0, 70),
  { earth: "1610", x: MCU_AT.x - 125, y: 165, r: 95, label: 180 },
  // Its name above, clear of Earth-42 beside it.
  { earth: "65", x: MCU_AT.x + 125, y: 165, r: 95, label: -90 },
  { earth: "42", x: MCU_AT.x + 390, y: 165, r: 70, label: 0 },
];

const CIRCLE_BY_EARTH = new Map(CIRCLES.map((c) => [c.earth, c]));

// Where an Earth's name sits: outside its edge, at its circle's label
// angle, clear of the icons inside: half the label's height beyond the edge,
// and half its width more as the angle turns sideways.
export const LABEL = { width: 220, height: 36 };
export function labelAnchor(circle: Circle) {
  const a = (circle.label * Math.PI) / 180;
  const r = circle.r + 22 + 64 * Math.abs(Math.cos(a));
  return { x: circle.x + Math.cos(a) * r, y: circle.y + Math.sin(a) * r };
}

// Where each corner of the MCU gathers in its circle: the Spider-Man's
// people toward the other Spider-Men's Earths, the Guardians up top, the
// streets low on the left, the Avengers in the middle.
const TEAM_ANCHORS: Record<Team, { x: number; y: number }> = {
  "spider-man": { x: MCU_AT.x + 250, y: MCU_AT.y + 20 },
  guardians: { x: MCU_AT.x, y: MCU_AT.y - 260 },
  street: { x: MCU_AT.x - 210, y: MCU_AT.y + 230 },
  avengers: { x: MCU_AT.x - 30, y: MCU_AT.y + 10 },
};

export interface Placed {
  character: Character;
  // Where they crossed to, if they did.
  crossing: Crossing | null;
  x: number;
  y: number;
}

// How far inside its circle an icon's centre must sit: its radius and a
// little, so the icon never straddles the edge.
const INSIDE = ICON / 2 + 8;

const distance = (x: number, y: number, c: { x: number; y: number }) =>
  Math.hypot(x - c.x, y - c.y);

// `count` points spread evenly over a circle: a triangular grid of icon
// centres, the same distance apart every way, as widely spaced as still
// fits that many inside, centred on the circle. If the
// widest grid holds a few more, the outermost go. They keep to the inner
// part of the circle, drawn toward its middle, and spread nearer its edge
// only when that many need the room.
export function evenSlots(circle: Circle, count: number): { x: number; y: number }[] {
  if (count === 0) return [];
  if (count === 1) return [{ x: circle.x, y: circle.y }];
  const gridOf = (room: number, scale: number, shift: number) => {
    const w = SPACING * scale;
    const h = ((SPACING * Math.sqrt(3)) / 2) * scale;
    const points: { x: number; y: number }[] = [];
    const rows = Math.ceil(room / h) + 1;
    for (let row = -rows; row <= rows; row++) {
      const y = (row + shift) * h;
      const offset = (row % 2 === 0 ? 0 : w / 2) + shift * w;
      const cols = Math.ceil(room / w) + 1;
      for (let col = -cols; col <= cols; col++) {
        const x = col * w + offset;
        if (Math.hypot(x, y) <= room) points.push({ x: circle.x + x, y: circle.y + y });
      }
    }
    return points;
  };
  const fitsAt = (room: number) =>
    [0, 0.25, 0.5].some((shift) => gridOf(room, 1, shift).length >= count);
  let room = Math.round(circle.r * 0.85) - INSIDE;
  while (!fitsAt(room) && room < circle.r - INSIDE) room += 4;
  room = Math.min(room, circle.r - INSIDE);
  const grid = (scale: number, shift: number) => gridOf(room, scale, shift);
  // The widest spacing (a few grid offsets tried at each) that still fits.
  let best = grid(1, 0);
  for (let scale = 1; scale < 4; scale += 0.01) {
    const fits = [0, 0.25, 0.5]
      .map((shift) => grid(scale, shift))
      .filter((points) => points.length >= count)
      .sort((p, q) => p.length - q.length)[0];
    if (!fits) break;
    best = fits;
  }
  if (best.length < count) throw new Error(`No room for ${count} on Earth-${circle.earth}`);
  return best
    .sort((p, q) => distance(p.x, p.y, circle) - distance(q.x, q.y, circle))
    .slice(0, count);
}

// Places every character with a circle on slots spread evenly over it (see
// evenSlots), in groups: those who crossed first, taking the slots on the
// side facing where they went; then each Earth's others and each of the
// MCU's teams, from fewest to most, the free slots nearest their team's
// anchor.
export function placeCharacters(): Placed[] {
  const crossingOf = new Map(CROSSINGS.map((c) => [c.character, c]));
  const groups = new Map<
    string,
    { circle: Circle; anchor: { x: number; y: number }; characters: Character[]; crossed: boolean }
  >();
  for (const character of CHARACTERS) {
    const circle = CIRCLE_BY_EARTH.get(character.earth);
    if (!circle) continue;
    const crossing = crossingOf.get(character.id);
    const target = crossing && CIRCLE_BY_EARTH.get(crossing.to);
    const key = target
      ? `${circle.earth}>${target.earth}`
      : `${circle.earth}:${character.team ?? ""}`;
    let anchor: { x: number; y: number } = circle;
    if (target) {
      const d = distance(target.x, target.y, circle);
      anchor = {
        x: circle.x + ((target.x - circle.x) / d) * circle.r,
        y: circle.y + ((target.y - circle.y) / d) * circle.r,
      };
    } else if (character.team && circle.earth === "616") {
      anchor = TEAM_ANCHORS[character.team];
    }
    const group = groups.get(key) ?? { circle, anchor, characters: [], crossed: !!target };
    group.characters.push(character);
    groups.set(key, group);
  }
  const ordered = [...groups.values()].sort(
    (a, b) => Number(b.crossed) - Number(a.crossed) || a.characters.length - b.characters.length,
  );

  // Each circle's slots, for as many as live there, handed out group by
  // group, each taking the free ones nearest its anchor. Where some crossed
  // to another Earth, the slots turn about the circle's middle to whichever
  // angle seats them nearest where they went, so a few icons face the right
  // way rather than keeping the grid's.
  const placed: Placed[] = [];
  for (const circle of CIRCLES) {
    const here = ordered.filter((g) => g.circle === circle);
    const count = here.reduce((n, g) => n + g.characters.length, 0);
    const slots = evenSlots(circle, count);
    const assign = (turned: { x: number; y: number }[]) => {
      const free = [...turned];
      const seats: Placed[] = [];
      let cost = 0;
      for (const { anchor, characters, crossed } of here) {
        for (const character of characters) {
          free.sort((p, q) => distance(p.x, p.y, anchor) - distance(q.x, q.y, anchor));
          const slot = free.shift()!;
          if (crossed) cost += distance(slot.x, slot.y, anchor);
          seats.push({ character, crossing: crossingOf.get(character.id) ?? null, ...slot });
        }
      }
      return { seats, cost };
    };
    const turn = (degrees: number) => {
      const a = (degrees * Math.PI) / 180;
      return slots.map(({ x, y }) => ({
        x: circle.x + (x - circle.x) * Math.cos(a) - (y - circle.y) * Math.sin(a),
        y: circle.y + (x - circle.x) * Math.sin(a) + (y - circle.y) * Math.cos(a),
      }));
    };
    const angles = here.some((g) => g.crossed) ? Array.from({ length: 72 }, (_, i) => i * 5) : [0];
    const best = angles
      .map((degrees) => assign(turn(degrees)))
      .reduce((a, b) => (b.cost < a.cost - 0.5 ? b : a));
    placed.push(...best.seats);
  }
  return placed;
}

// The arrow from a character to the Earth they crossed to: from the edge of
// their icon to the edge of that circle, bowed a little to one side.
export function crossingPath(from: { x: number; y: number }, to: Circle) {
  const d = distance(from.x, from.y, to);
  const ux = (to.x - from.x) / d;
  const uy = (to.y - from.y) / d;
  const start = { x: from.x + ux * 26, y: from.y + uy * 26 };
  const end = { x: to.x - ux * (to.r + 6), y: to.y - uy * (to.r + 6) };
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const bow = Math.min(40, length * 0.15);
  const control = {
    x: (start.x + end.x) / 2 - uy * bow,
    y: (start.y + end.y) / 2 + ux * bow,
  };
  return {
    d: `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
    // Halfway along the curve, for a label.
    middle: {
      x: (start.x + 2 * control.x + end.x) / 4,
      y: (start.y + 2 * control.y + end.y) / 4,
    },
  };
}
