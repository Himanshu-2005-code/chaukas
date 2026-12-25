import { expect, test } from "./test";

// Runs the real on-device model. Needs HF_MOCK (a local copy of the model repo).
test.skip(!process.env.HF_MOCK, "set HF_MOCK to run the AI tests");
test.setTimeout(180_000);

test("AI refines a check and the AI accuracy test runs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Message" }).fill("Hello sir, kal aapke phone par ek code aaya tha, wo bata do toh aapka gift voucher activate ho jayega");
  await page.getByRole("button", { name: "Check message" }).click();
  await expect(page.locator(".ai-note")).not.toContainText("now comparing", { timeout: 150_000 });
  console.log("AI note:", await page.locator(".ai-note").innerText(), "| verdict:", await page.getByTestId("verdict").innerText(), await page.getByTestId("risk").innerText());
  await page.goto("/#/accuracy");
  await page.getByRole("button", { name: "Run the AI test" }).click();
  await expect(page.getByTestId("stat")).toHaveCount(2, { timeout: 150_000 });
  console.log("AI stat:", await page.getByTestId("stat").nth(1).innerText());
  for (const row of await page.locator("tbody tr").all()) {
    const cells = await row.locator("td").allInnerTexts();
    console.log("ROW", cells[1], "rules", cells[2], "ai", cells[3], "|", cells[0].slice(0, 70));
  }
});
