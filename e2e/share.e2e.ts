import { expect, test } from "@playwright/test";

test("Your watching shares how much has been watched, with the site's address", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() =>
    localStorage.setItem("marvel-timeline:watched", JSON.stringify(["iron-man", "thor"])),
  );
  await page.goto("./?list=progress");
  await page.getByRole("button", { name: "Share your progress" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toMatch(
    /^I've watched 2 of the \d+ Marvel works out so far \(\d+%, .+\)\. http:\/\/localhost:4173\/$/,
  );

  // A work's card has no share button.
  await page.goto("./?work=thor");
  await expect(page.getByRole("button", { name: /^Share/ })).toHaveCount(0);
});
