import { expect, test } from "@playwright/test";

test("the card folds to a bar, keeping the selection, and stays folded for the next one", async ({
  page,
}) => {
  await page.goto("./?view=map&work=iron-man");
  const card = page.locator("[data-slot=detail-card]");
  await expect(card.getByText("Released")).toBeVisible();

  await page.getByRole("button", { name: "Minimize the card" }).tap();
  // Folded: just the title and its controls; the work stays selected.
  await expect(card.getByText("Released")).toHaveCount(0);
  await expect(card.locator("[data-slot=detail-title]")).toHaveText("Iron Man");
  await expect(page).toHaveURL(/work=iron-man(&|$)/);
  await expect(page.locator('[id="iron-man"]')).toBeInViewport();

  // Picking another work keeps the card folded.
  await page.locator('[id="iron-man-2"]').tap();
  await expect(card.locator("[data-slot=detail-title]")).toHaveText("Iron Man 2");
  await expect(card.getByText("Released")).toHaveCount(0);

  // Unfolding brings the whole card back.
  await page.getByRole("button", { name: "Show the whole card" }).tap();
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
