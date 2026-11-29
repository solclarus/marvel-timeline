import { CHARACTERS, type Character, type Team } from "@/data/characters";
import { CROSSINGS, type Crossing } from "@/data/crossings";
import type { EarthId } from "@/data/works";

// The characters view: each Earth a circle, apart from the others, with
// its characters inside: the MCU's large in the middle, the rest around it.
// Everyone sits only in their own Earth's; those who crossed onto another
// on screen (src/data/crossings.ts) sit on the side facing it, and an
// arrow leads there.

// Icons are placed by their centre, on an even triangular grid: each this
// far from its neighbours every way, wide enough for their names below.
export const ICON = 44;
export const SPACING = 76;
// How far inside its circle an icon's centre must sit: its radius and a
// little, so the icon never straddles the edge.
const INSIDE = ICON / 2 + 8;

export interface Circle {
  earth: EarthId;
  x: number;
  y: number;
  r: number;
  // Where its name sits on its edge, in degrees (0 is right, 90 down).
  label: number;
}

// A circle big enough for `count` icons on the grid, spread over its inner
// part (see evenSlots), with room to spare.
function radiusFor(count: number) {
  if (count <= 1) return 64;
  const perIcon = (SPACING * SPACING * Math.sqrt(3)) / 2;
  const room = Math.sqrt((count * perIcon) / Math.PI) * 1.1 + SPACING * 0.4;
  return Math.ceil((room + INSIDE) / 0.85);
}

// Where each Earth goes round the MCU's, by direction (degrees, 0 right,
// 90 down): Fox's X-Men and the TVA up on the left, the Spider-Verse up on
// the right, then the other Spider-Men's Earths down the right side, the
// Fantastic Fours, Blade's and Daredevil's below, Sony's and the zombies'
// and the Illuminati's up the left. A new Earth needs a direction here; a
// test checks every Earth the works are set on has one.
const DIRECTIONS: [EarthId, number][] = [
  ["10005", -135],
  ["tva", -98],
  ["65", -72],
  ["1610", -55],
  ["42", -40],
  ["96283", -22],
  ["86445", 4],
  ["120703", 30],
  ["828", 56],
  ["121698", 80],
  ["701306", 104],
  ["26320", 128],
  ["688", 150],
  ["89521", 174],
  ["838", 200],
];

const GAP = 40;

// The MCU's circle in the middle, sized for its people; each other Earth's
// in its direction, sized for theirs, as close as it can be without
// touching any placed before it; then all moved so the diagram, names and
// all, starts at the canvas's corner.
function layOut(): { circles: Circle[]; canvas: { width: number; height: number } } {
  const count = (earth: EarthId) => CHARACTERS.filter((c) => c.earth === earth).length;
  const mcu: Circle = { earth: "616", x: 0, y: 0, r: radiusFor(count("616")), label: 90 };
  const circles: Circle[] = [mcu];
  for (const [earth, angle] of DIRECTIONS) {
    const r = radiusFor(count(earth));
    const a = (angle * Math.PI) / 180;
    for (let d = mcu.r + r + GAP; ; d += 6) {
      const at = { x: Math.cos(a) * d, y: Math.sin(a) * d };
      if (circles.every((c) => Math.hypot(c.x - at.x, c.y - at.y) >= c.r + r + GAP)) {
        circles.push({ earth, ...at, r, label: angle });
        break;
      }
    }
  }
  const boxes = circles.flatMap((c) => {
    const at = labelAnchor(c);
    return [
      { left: c.x - c.r, right: c.x + c.r, top: c.y - c.r, bottom: c.y + c.r },
      {
        left: at.x - LABEL.width / 2,
        right: at.x + LABEL.width / 2,
        top: at.y - LABEL.height / 2,
        bottom: at.y + LABEL.height / 2,
      },
    ];
  });
  const margin = 24;
  const left = Math.min(...boxes.map((b) => b.left)) - margin;
  const top = Math.min(...boxes.map((b) => b.top)) - margin;
  const right = Math.max(...boxes.map((b) => b.right)) + margin;
  const bottom = Math.max(...boxes.map((b) => b.bottom)) + margin;
  return {
    circles: circles.map((c) => ({ ...c, x: Math.round(c.x - left), y: Math.round(c.y - top) })),
    canvas: { width: Math.ceil(right - left), height: Math.ceil(bottom - top) },
  };
}

// Where an Earth's name sits: outside its edge, at its circle's label
// angle, clear of the icons inside: half the label's height beyond the edge,
// and half its width more as the angle turns sideways.
export const LABEL = { width: 220, height: 36 };
export function labelAnchor(circle: Circle) {
  const a = (circle.label * Math.PI) / 180;
  const r = circle.r + 22 + 64 * Math.abs(Math.cos(a));
  return { x: circle.x + Math.cos(a) * r, y: circle.y + Math.sin(a) * r };
}

const LAYOUT = layOut();
export const CIRCLES = LAYOUT.circles;
export const CANVAS = LAYOUT.canvas;
const CIRCLE_BY_EARTH = new Map(CIRCLES.map((c) => [c.earth, c]));
const MCU = CIRCLE_BY_EARTH.get("616")!;

// Where each corner of the MCU gathers in its circle: the Spider-Man's
// people toward the other Spider-Men's Earths, the Guardians up top, the
// streets low on the left, the Avengers in the middle.
const TEAM_ANCHORS: Record<Team, { x: number; y: number }> = {
  "spider-man": { x: MCU.x + MCU.r * 0.6, y: MCU.y + MCU.r * 0.05 },
  guardians: { x: MCU.x, y: MCU.y - MCU.r * 0.62 },
  street: { x: MCU.x - MCU.r * 0.5, y: MCU.y + MCU.r * 0.55 },
  avengers: { x: MCU.x - MCU.r * 0.07, y: MCU.y + MCU.r * 0.02 },
};

export interface Placed {
  character: Character;
  // Where they crossed to, if they did.
  crossing: Crossing | null;
  x: number;
  y: number;
}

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
