import { expect, test } from "@playwright/test";

test("the card comes in three sizes, keeping the selection, and keeps its size for the next", async ({
  page,
}) => {
  await page.goto("./?view=map&work=iron-man");
  const card = page.locator("[data-slot=detail-card]");
  const smaller = page.getByRole("button", { name: "Smaller card" });
  const larger = page.getByRole("button", { name: "Larger card" });
  await expect(card.getByText("Released")).toBeVisible();
  await expect(larger).toBeDisabled();

  // Medium: as tall as the poster, the facts left for the whole card, what
  // to do still there.
  await smaller.tap();
  await expect(card.getByText("Released")).toHaveCount(0);
  await expect(card.locator("[data-slot=detail-title]")).toHaveText("Iron Man");
  await expect(card.getByRole("button", { name: "Mark Iron Man as watched" })).toBeVisible();

  // Small: a bar; the work stays selected.
  await smaller.tap();
  await expect(smaller).toBeDisabled();
  await expect(card.locator("[data-slot=detail-title]")).toHaveText("Iron Man");
  await expect(page).toHaveURL(/work=iron-man(&|$)/);
  await expect(page.locator('[id="iron-man"]')).toBeInViewport();

  // Picking another work keeps the size.
  await page.locator('[id="iron-man-2"]').tap();
  await expect(card.locator("[data-slot=detail-title]")).toHaveText("Iron Man 2");
  await expect(card.getByText("Released")).toHaveCount(0);

  // Two steps up bring the whole card back.
  await larger.tap();
  await larger.tap();
  await expect(card.getByText("Released")).toBeVisible();
});

test("an open card leaves its selection in view below it", async ({ page }) => {
  await page.goto("./?view=map&work=iron-man");
  const poster = page.locator('[id="iron-man"]');
  await expect(poster).toBeInViewport();
  const cardBox = await page.locator("[data-slot=detail-card] > div").boundingBox();
  await expect
    .poll(async () => (await poster.boundingBox())!.y)
    .toBeGreaterThan(cardBox!.y + cardBox!.height);
});
