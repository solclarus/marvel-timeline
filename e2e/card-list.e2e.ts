import { expect, test, type Page } from "@playwright/test";

const cardOf = (page: Page) =>
  page
    .locator("[data-slot=detail-title]")
    .first()
    .locator("xpath=ancestor::*[contains(@class,'pointer-events-auto')][1]");

// The card's list scrolls (and on a short screen the card's contents with
// it); its last work shows in full, and the card stays clear of the command
// bar.
async function lastRowFits(page: Page) {
  await page.goto("./?work=avengers-endgame&list=before:avengers-endgame");
  const list = page.getByRole("list", { name: "Before Avengers: Endgame" });
  await expect(list.locator("li")).toHaveCount(21);
  const last = list.locator("li").last();
  await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  const card = await cardOf(page).boundingBox();
  const row = await last.boundingBox();
  expect(row!.y + row!.height).toBeLessThanOrEqual(card!.y + card!.height + 0.5);
  return card!;
}

test("the card's list shows its last work in full (wide screen)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await lastRowFits(page);
});

test("on a short phone the card stays clear of the command bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  const card = await lastRowFits(page);
  const bar = await page
    .getByPlaceholder("Search")
    .locator("xpath=ancestor::*[contains(@class,'rounded-full') and contains(@class,'border')][1]")
    .boundingBox();
  expect(card.y + card.height).toBeLessThan(bar!.y);
  // The work's details stay put; nothing spills past the card's edge.
  const spill = await cardOf(page).evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(spill).toBeLessThanOrEqual(1);
});
