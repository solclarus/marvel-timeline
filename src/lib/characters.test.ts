import { describe, expect, it } from "vitest";

import { APPEARANCES } from "@/data/appearances";
import { CHARACTERS } from "@/data/characters";
import { WORK_BY_ID } from "@/lib/graph/relations";

import { characterWorks, charactersIn, versionsOf } from "./characters";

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
    expect(cast.map((c) => c.character.id)).toEqual(["bruce-banner", "tony-stark"]);
    expect(cast.at(-1)?.appearance).toBe("cameo");
  });

  it("finds the same person on other Earths", () => {
    expect(
      versionsOf("peter-parker")
        .map((c) => c.earth)
        .sort(),
    ).toEqual(["120703", "96283"]);
    expect(versionsOf("tony-stark")).toEqual([]);
  });
});
