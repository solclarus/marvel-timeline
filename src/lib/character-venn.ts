import { APPEARANCES } from "@/data/appearances";
import { CHARACTERS, type Character, type Team } from "@/data/characters";
import { earthsOf, type EarthId } from "@/data/works";
import { WORK_BY_ID } from "@/lib/graph/relations";

// The characters view as a Venn diagram: each Earth a circle, the MCU's
// large in the middle with the others overlapping it, and each character
// an icon in their Earth's circle. Someone who crossed into another Earth's
// story sits where the two circles overlap: the MCU's, if they came there
// (Fox's X-Men in Deadpool & Wolverine, the Spider-Men of No Way Home),
// else the Earth they visited most (Miles and Gwen, in each other's films).
// The MCU's own stay in its circle: its multiverse films list other Earths
// because visitors came to it.

export const CANVAS = { width: 1184, height: 1332 };
// An icon and its name below take one slot.
export const SLOT = { width: 76, height: 70 };

export interface Circle {
  earth: EarthId;
  x: number;
  y: number;
  r: number;
}

// Laid out by hand: the MCU's in the middle; around it, overlapping it, the
// Earths whose people came to it; Miles' and Gwen's apart, overlapping each
// other. An Earth not listed here gets no circle (and its characters none):
// add it when its first character is.
export const CIRCLES: Circle[] = [
  { earth: "616", x: 613, y: 810, r: 420 },
  { earth: "10005", x: 280, y: 530, r: 190 },
  { earth: "96283", x: 935, y: 540, r: 160 },
  { earth: "120703", x: 939, y: 1083, r: 150 },
  { earth: "688", x: 291, y: 1080, r: 120 },
  { earth: "1610", x: 573, y: 200, r: 110 },
  { earth: "65", x: 653, y: 200, r: 110 },
];

const CIRCLE_BY_EARTH = new Map(CIRCLES.map((c) => [c.earth, c]));

// Where each corner of the MCU gathers in its circle: the Spider-Man's
// people toward the other Spider-Men's Earths, the Guardians up top, the
// streets low on the left, the Avengers in the middle.
const MCU = CIRCLE_BY_EARTH.get("616")!;
const TEAM_ANCHORS: Record<Team, { x: number; y: number }> = {
  "spider-man": { x: MCU.x + 250, y: MCU.y + 60 },
  guardians: { x: MCU.x, y: MCU.y - 260 },
  street: { x: MCU.x - 210, y: MCU.y + 230 },
  avengers: { x: MCU.x - 30, y: MCU.y + 10 },
};

// The other Earth a character sits in, if any.
export function visitedEarth(character: Character): EarthId | null {
  if (character.earth === "616") return null;
  const { main = [], cameo = [] } = APPEARANCES[character.id] ?? {};
  const counts = new Map<EarthId, number>();
  for (const id of [...main, ...cameo]) {
    for (const earth of earthsOf(WORK_BY_ID.get(id)!)) {
      if (earth !== character.earth && CIRCLE_BY_EARTH.has(earth)) {
        counts.set(earth, (counts.get(earth) ?? 0) + 1);
      }
    }
  }
  if (counts.has("616")) return "616";
  const [top] = [...counts].sort((a, b) => b[1] - a[1]);
  return top?.[0] ?? null;
}

export interface Placed {
  character: Character;
  visited: EarthId | null;
  x: number;
  y: number;
}

// How far inside a circle an icon's centre must sit, and how far outside
// one it doesn't belong to, so it never straddles an edge.
const INSIDE = 28;
const OUTSIDE = 26;
// Candidate points, this far apart.
const STEP = 6;

const distance = (x: number, y: number, c: { x: number; y: number }) =>
  Math.hypot(x - c.x, y - c.y);

// Places every character with a circle. Each region (one Earth's circle
// alone, or two overlapping) takes points inside it and outside the rest,
// nearest its middle first, each clear of every icon placed so far: the
// overlaps first (they're the smallest), then the Earths and the MCU's
// teams from fewest people to most, each gathering round its anchor.
export function placeCharacters(): Placed[] {
  // A region, and for the MCU's circle each team in it, gathering around
  // its own anchor.
  const regions = new Map<
    string,
    { earths: EarthId[]; characters: Character[]; anchor?: { x: number; y: number } }
  >();
  for (const character of CHARACTERS) {
    if (!CIRCLE_BY_EARTH.has(character.earth)) continue;
    const visited = visitedEarth(character);
    const earths = visited ? [character.earth, visited].sort() : [character.earth];
    const team = !visited && character.team;
    const key = [...earths, team || ""].join("&");
    const region = regions.get(key) ?? {
      earths,
      characters: [],
      anchor: team ? TEAM_ANCHORS[team] : undefined,
    };
    region.characters.push(character);
    regions.set(key, region);
  }
  const ordered = [...regions.values()].sort(
    (a, b) => b.earths.length - a.earths.length || a.characters.length - b.characters.length,
  );

  const placed: Placed[] = [];
  const clear = (x: number, y: number) =>
    placed.every((q) => Math.abs(x - q.x) >= SLOT.width || Math.abs(y - q.y) >= SLOT.height);
  for (const { earths, characters, anchor } of ordered) {
    const inside = earths.map((e) => CIRCLE_BY_EARTH.get(e)!);
    const outside = CIRCLES.filter((c) => !earths.includes(c.earth));
    // The middle of the region; for an overlap, the middle of the lens
    // along the line between the centres.
    const [a, b] = inside;
    const t = b ? (distance(a.x, a.y, b) + a.r - b.r) / (2 * distance(a.x, a.y, b)) : 0;
    const middle = anchor ?? (b ? { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t } : a);
    const candidates: { x: number; y: number }[] = [];
    for (let x = 0; x < CANVAS.width; x += STEP) {
      for (let y = 0; y < CANVAS.height; y += STEP) {
        if (
          inside.every((c) => distance(x, y, c) <= c.r - INSIDE) &&
          outside.every((c) => distance(x, y, c) >= c.r + OUTSIDE)
        ) {
          candidates.push({ x, y });
        }
      }
    }
    candidates.sort((p, q) => distance(p.x, p.y, middle) - distance(q.x, q.y, middle));
    let next = 0;
    for (const character of characters) {
      while (next < candidates.length && !clear(candidates[next].x, candidates[next].y)) next++;
      const slot = candidates[next];
      if (!slot) throw new Error(`No room for ${character.id} in ${earths.join(" & ")}`);
      placed.push({
        character,
        visited: earths.find((e) => e !== character.earth) ?? null,
        x: slot.x,
        y: slot.y,
      });
    }
  }
  return placed;
}
