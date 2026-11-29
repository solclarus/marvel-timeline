import { describe, expect, it } from "vitest";

import { appearanceIn, creditNames } from "./credits";

describe("creditNames", () => {
  it("splits names and drops notes", () => {
    expect(creditNames("Tony Stark / Iron Man (voice)")).toEqual({
      names: ["Tony Stark", "Iron Man"],
      uncredited: false,
      archive: false,
    });
  });

  it("splits a series' roles", () => {
    expect(
      creditNames("Steve Rogers (voice) | Steve Rogers / Captain America (voice)").names,
    ).toEqual(["Steve Rogers", "Steve Rogers", "Captain America"]);
  });

  it("marks uncredited and archive footage only when every role is", () => {
    expect(creditNames("Loki (uncredited)").uncredited).toBe(true);
    expect(creditNames("Loki (uncredited) | Loki").uncredited).toBe(false);
    expect(creditNames("Wanda Maximoff (archive footage) (uncredited)").archive).toBe(true);
    expect(creditNames("Wanda (archive footage) | Wanda Maximoff").archive).toBe(false);
  });
});

describe("appearanceIn", () => {
  const tony = { actors: ["Robert Downey Jr."], credits: ["Tony Stark", "Iron Man"] };

  it("needs both the actor and a whole name", () => {
    expect(appearanceIn([{ actor: "Robert Downey Jr.", character: "Tony Stark" }], tony)).toBe(
      "main",
    );
    expect(appearanceIn([{ actor: "Davin Ransom", character: "Young Tony Stark" }], tony)).toBe(
      null,
    );
    expect(
      appearanceIn(
        [{ actor: "Robert Downey Jr.", character: "Victor von Doom / Doctor Doom" }],
        tony,
      ),
    ).toBe(null);
  });

  it("calls uncredited a cameo and skips archive footage", () => {
    expect(
      appearanceIn([{ actor: "Robert Downey Jr.", character: "Tony Stark (uncredited)" }], tony),
    ).toBe("cameo");
    expect(
      appearanceIn(
        [{ actor: "Robert Downey Jr.", character: "Tony Stark (archive footage)" }],
        tony,
      ),
    ).toBe(null);
  });
});
