import { expect, test } from "@playwright/test";

import { opacityOf } from "./helpers";

test("a work's characters open their own card, which lights their works and leads back", async ({
  page,
}) => {
  await page.goto("./?view=map&work=avengers");
  // The characters fold out like the watch-first list, one tab at a time.
  await page.getByRole("button", { name: /^Show the characters in The Avengers: \d+$/ }).click();
  await expect(page.getByRole("button", { name: /^Hide the characters: \d+$/ })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const characters = page.getByRole("list", { name: "The characters in The Avengers" });
  await page.getByRole("button", { name: /^Show what to watch before The Avengers/ }).click();
  await expect(characters).toHaveCount(0);
  await page.getByRole("button", { name: /^Show the characters in The Avengers/ }).click();
  await characters.getByRole("button", { name: /^Tony Stark \/ Iron Man/ }).click();

  const title = page.locator("[data-slot=detail-title]");
  await expect(title).toHaveText("Tony Stark / Iron Man");
  await expect(page).toHaveURL(/list=character(:|%3A)tony-stark/);
  const list = page.getByRole("list", { name: "Tony Stark / Iron Man" });
  await expect(list.getByRole("button", { name: /^Iron Man\b/ }).first()).toBeVisible();
  // A cameo says so.
  await expect(list.getByRole("listitem").filter({ hasText: "The Incredible Hulk" })).toContainText(
    "Cameo",
  );
  // His works light up; others dim.
  await expect.poll(() => opacityOf(page, "iron-man-3")).toBe(1);
  await expect.poll(() => opacityOf(page, "thor")).toBeLessThan(0.5);

  await page.getByRole("button", { name: "Back to The Avengers" }).click();
  await expect(title).toHaveText("The Avengers");
});

test("the command palette finds a character by an actor's name", async ({ page }) => {
  await page.goto("./?view=map");
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("Hugh Jackman");
  await page.getByRole("option", { name: /Logan \/ Wolverine/ }).click();
  await expect(page.locator("[data-slot=detail-title]")).toHaveText("Logan / Wolverine");
});

test("a shared link opens a character's card", async ({ page }) => {
  await page.goto("./?view=map&list=character:peggy-carter");
  await expect(page.locator("[data-slot=detail-title]")).toHaveText("Peggy Carter");
});

test("the characters view shows who lives on which Earth, and opens their cards", async ({
  page,
}) => {
  await page.goto("./?view=characters");
  const view = page.getByRole("main", { name: "Characters" });
  await expect(view).toContainText("Sam Raimi's Spider-Man");
  // Each Earth's Peter Parker is a character of their own.
  const raimi = view.getByRole("button", { name: "Peter Parker / Spider-Man, Earth-96283" });
  await raimi.click();
  await expect(page.locator("[data-slot=detail-title]")).toHaveText("Peter Parker / Spider-Man");
  await expect(raimi).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/view=characters/);
});

test("the characters view zooms with the map's controls, and fits back", async ({ page }) => {
  await page.goto("./?view=characters");
  const fit = page.getByRole("button", { name: /^Fit to view: \d+%$/ }).first();
  const percent = async () => Number((await fit.getAttribute("aria-label"))!.match(/(\d+)%/)![1]);
  const start = await percent();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(percent).toBeGreaterThan(start);
  await fit.click();
  await expect.poll(percent).toBe(start);
});
