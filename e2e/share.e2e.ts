import { expect, test } from "@playwright/test";

test("Your watching shares a picture of the progress, with a line and the site's address", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() =>
    localStorage.setItem("marvel-timeline:watched", JSON.stringify(["iron-man", "thor"])),
  );
  await page.goto("./?list=progress");
  await page.getByRole("button", { name: "Share your progress" }).click();

  // On a computer, a preview to save or copy.
  const dialog = page.getByRole("dialog", { name: "Share your progress" });
  const image = dialog.getByRole("img");
  await expect(image).toBeVisible();
  expect(
    await image.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]),
  ).toEqual([1200, 630]);
  await expect(dialog.getByRole("link", { name: "Save image" })).toHaveAttribute(
    "download",
    "marvel-timeline.png",
  );

  await dialog.getByRole("button", { name: "Copy text" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toMatch(
    /^I've watched 2 of the \d+ Marvel works out so far \(\d+%, .+\)\. http:\/\/localhost:4173\/$/,
  );

  // A work's card has no share button.
  await page.keyboard.press("Escape");
  await page.goto("./?work=thor");
  await expect(page.getByRole("button", { name: /^Share/ })).toHaveCount(0);
});
