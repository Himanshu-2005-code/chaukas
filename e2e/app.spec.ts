import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./test";

test("checks a KYC scam and explains why", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "KYC link" }).click();
  await expect(page.getByTestId("verdict")).toHaveText("Likely a scam");
  await expect(page.getByText("Contains a dangerous-looking link")).toBeVisible();
  await expect(page.getByText("Personal mobile number.")).toBeVisible();
  await expect(page.locator("mark").first()).toBeVisible();
});

test("a real bank OTP message is safe", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Real bank OTP" }).click();
  await expect(page.getByTestId("verdict")).toHaveText("No red flags found");
});

test("typed message, sender and what-to-do steps", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Message").fill("Install AnyDesk so our support team can process your refund, share the code");
  await page.getByRole("button", { name: "Check message" }).click();
  await expect(page.getByTestId("verdict")).toHaveText("Likely a scam");
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(page.getByRole("link", { name: /Call 1930/ })).toHaveAttribute("href", "tel:1930");
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page.getByRole("link", { name: "sancharsaathi.gov.in" })).toBeVisible();
});

test("works in Hindi", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "हिन्दी" }).click();
  await expect(page.getByRole("heading", { name: "क्या यह संदेश ठगी है?" })).toBeVisible();
  await page.getByRole("button", { name: "Digital arrest" }).click();
  await expect(page.getByTestId("verdict")).toHaveText("यह ठगी लगती है");
});

test("share target opens with the shared text checked", async ({ page }) => {
  await page.goto("/?text=" + encodeURIComponent("Scan this QR code to receive your Rs 2000 cashback"));
  await expect(page.getByTestId("verdict")).toHaveText("Likely a scam");
});

test("library example opens in the checker", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("link", { name: /Digital arrest/ }).click();
  await page.locator(".example").first().click();
  await expect(page.getByTestId("verdict")).toHaveText("Likely a scam");
});

test("quiz runs to the end", async ({ page }) => {
  await page.goto("/#/quiz");
  for (let i = 0; i < 8; i++) {
    await page.getByRole("button", { name: /Scam/ }).first().click();
    await expect(page.getByTestId("quiz-feedback")).toBeVisible();
    await page.getByRole("button", { name: /Next/ }).click();
  }
  await expect(page.getByRole("heading", { name: /You scored/ })).toBeVisible();
});

test("accuracy page shows measured rules accuracy", async ({ page }) => {
  await page.goto("/#/accuracy");
  await expect(page.getByTestId("stat").first()).toContainText("%");
});

test("settings: dark mode, big text and history", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "UPI refund" }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  await page.goto("/#/settings");
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("switch", { name: /Large text/ }).check();
  await expect(page.locator("html")).toHaveClass(/big/);
  await expect(page.locator(".history li")).toHaveCount(1);
});

test("no serious accessibility problems on main pages", async ({ page }) => {
  for (const path of ["/", "/#/library", "/#/quiz", "/#/help", "/#/settings"]) {
    await page.goto(path);
    if (path === "/") await page.getByRole("button", { name: "KYC link" }).click();
    await page.waitForTimeout(600); // let entry animations finish
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${path}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
  }
});

test("family set-up link opens in Hindi with big text", async ({ page }) => {
  await page.goto("/?setup=family");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("html")).toHaveClass(/big/);
  await expect(page.getByRole("status")).toContainText("परिवार");
  await expect(page).toHaveURL(/\/$/);
});

test("share-as-picture makes a PNG alert card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "KYC link" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Share as picture/ }).click();
  const d = await download;
  expect(d.suggestedFilename()).toBe("chaukas-scam-alert.png");
});

test("home page explains why to use Chaukas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Why Chaukas/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /setup%3Dfamily/);
});
