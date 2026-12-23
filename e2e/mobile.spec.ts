import { expect, test } from "./test";

test("phone layout has no sideways scroll and bottom tabs work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Bijli bill/ }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Check another" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /Help/ }).click();
  await expect(page.getByRole("link", { name: /1930/ }).first()).toBeVisible();
});
