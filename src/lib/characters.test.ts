import { describe, expect, it } from "vitest";

import { APPEARANCES } from "@/data/appearances";
import { CHARACTERS } from "@/data/characters";
import { WORK_BY_ID } from "@/lib/graph/relations";

import { characterWorks, charactersIn } from "./characters";

describe("characters", () => {
  it("have unique ids, and every appearance is a work on the map", () => {
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(CHARACTERS.length);
    for (const { main, cameo = [] } of Object.values(APPEARANCES)) {
      expect([...main, ...cameo].filter((id) => !WORK_BY_ID.has(id))).toEqual([]);
    }
  });

  it("lists a character's works in watch order, with cameos marked", () => {
    const tony = characterWorks("tony-stark");
    const ids = tony.map((a) => a.work.id);
    expect(ids.indexOf("iron-man")).toBeLessThan(ids.indexOf("avengers"));
    expect(tony.find((a) => a.work.id === "incredible-hulk")?.appearance).toBe("cameo");
  });

  it("lists a work's characters, credited first", () => {
    const cast = charactersIn("incredible-hulk");
    expect(cast[0].character.id).toBe("bruce-banner");
    // Tony Stark's scene at the end is a cameo, listed last.
    expect(cast.at(-1)).toMatchObject({ appearance: "cameo", character: { id: "tony-stark" } });
  });
});
