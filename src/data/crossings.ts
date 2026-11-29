import type { EarthId } from "./works.ts";

// Characters who crossed onto another Earth on screen, and the work where
// they first did. Compiled by hand: a work being set on several Earths
// doesn't mean everyone in it travelled between them. Left out until it's
// clear where someone went: Deadpool & Wolverine (the TVA and the Void, not
// another Earth) and Avengers: Doomsday (not out yet). An Earth with no
// circle in the characters view (Miles' trip to Nueva York) isn't listed.
export interface Crossing {
  character: string;
  to: EarthId;
  work: string;
}

export const CROSSINGS: Crossing[] = [
  // Brought to the MCU's Earth by Strange's spell.
  { character: "peter-parker-raimi", to: "616", work: "spider-man-no-way-home" },
  { character: "norman-osborn", to: "616", work: "spider-man-no-way-home" },
  { character: "otto-octavius", to: "616", work: "spider-man-no-way-home" },
  { character: "peter-parker-webb", to: "616", work: "spider-man-no-way-home" },
  { character: "max-dillon", to: "616", work: "spider-man-no-way-home" },
  { character: "flint-marko", to: "616", work: "spider-man-no-way-home" },
  { character: "curt-connors", to: "616", work: "spider-man-no-way-home" },
  // Arrested by the TVA, where he stays to the end.
  { character: "loki", to: "tva", work: "loki-s1" },
  // Pulled across in the credits scene.
  { character: "eddie-brock", to: "616", work: "venom-let-there-be-carnage" },
  // Drawn to Miles' Earth by the collider.
  { character: "gwen-stacy-65", to: "1610", work: "spider-man-into-the-spider-verse" },
];
