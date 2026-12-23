import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./test";

test("checks a KYC scam: scan, stamp, result with reasons", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /KYC link/ }).click();
  await expect(page.getByRole("status")).toContainText(/Checking/);
  await expect(page.getByTestId("verdict")).toHaveText("This is likely a scam");
  await expect(page.getByText("Contains a dangerous-looking link")).toBeVisible();
  await expect(page.locator(".highlighted mark").first()).toBeVisible();
  await page.getByRole("tab", { name: "Details" }).click();
  await expect(page.getByText("Personal mobile number.")).toBeVisible();
  await page.getByRole("button", { name: "Check another" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Scam hai");
});

test("a real bank OTP message is safe", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Real bank OTP/ }).click();
  await expect(page.getByTestId("verdict")).toHaveText("No red flags found");
});

test("typed message and what-to-do steps", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Message").fill("Install AnyDesk so our support team can process your refund, share the code");
  await page.getByRole("button", { name: "Check message" }).click();
  await expect(page.getByTestId("verdict")).toHaveText("This is likely a scam");
  await page.getByRole("tab", { name: "What to do" }).click();
  await page.getByRole("button", { name: "Yes", exact: true }).click();
  await expect(page.getByRole("link", { name: /Call 1930/ })).toHaveAttribute("href", "tel:1930");
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page.getByRole("link", { name: /sancharsaathi.gov.in/ })).toBeVisible();
});

test("works in Hindi", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "हिन्दी" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("स्कैम है");
  await page.getByRole("button", { name: /डिजिटल अरेस्ट/ }).click();
  await expect(page.getByTestId("verdict")).toHaveText("यह ठगी लगती है");
});

test("share target opens with the shared text checked", async ({ page }) => {
  await page.goto("/?text=" + encodeURIComponent("Scan this QR code to receive your Rs 2000 cashback"));
  await expect(page.getByTestId("verdict")).toHaveText("This is likely a scam");
});

test("library example opens in the checker", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("link", { name: /Digital arrest/ }).click();
  await page.locator(".example").first().click();
  await expect(page.getByTestId("verdict")).toHaveText("This is likely a scam");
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
  await page.getByRole("button", { name: /UPI refund/ }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  await page.goto("/#/settings");
  await page.getByRole("button", { name: /Raat/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "raat");
  await page.getByRole("switch", { name: /Large text/ }).check();
  await expect(page.locator("html")).toHaveClass(/big/);
  await expect(page.locator(".history li")).toHaveCount(1);
});

test("family set-up link opens in Hindi with big text", async ({ page }) => {
  await page.goto("/?setup=family");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("html")).toHaveClass(/big/);
  await expect(page.getByRole("status")).toContainText("परिवार");
});

test("share-as-picture makes a PNG alert card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /KYC link/ }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Share as picture/ }).click();
  expect((await download).suggestedFilename()).toBe("chaukas-scam-alert.png");
});

test("theme picker switches between all five looks", async ({ page }) => {
  await page.goto("/");
  for (const [name, id] of [["Akhbaar", "akhbaar"], ["Rangoli", "rangoli"], ["Neon", "neon"], ["Raat", "raat"], ["Stamp", "stamp"]]) {
    await page.getByRole("button", { name: "Choose a look" }).click();
    await page.getByRole("dialog").getByRole("button", { name: new RegExp("^" + name) }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    await page.keyboard.press("Escape");
  }
});

test("why and family pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Why Chaukas is different" }).click();
  await expect(page.getByRole("heading", { name: "Why Chaukas is different" })).toBeVisible();
  await page.goto("/#/family");
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /setup%3Dfamily/);
});

test("no serious accessibility problems on main pages, in every theme", async ({ page }) => {
  test.setTimeout(240_000);
  for (const theme of ["stamp", "raat", "akhbaar", "rangoli", "neon"])
  for (const path of ["/", "result", "/#/library", "/#/quiz", "/#/help", "/#/settings", "/#/why", "/#/family"]) {
    await page.addInitScript((th) => localStorage.setItem("chaukas.v1", JSON.stringify({ settings: { theme: th } })), theme);
    if (path === "result") {
      await page.goto("/");
      await page.getByRole("button", { name: /KYC link/ }).click();
      await expect(page.getByTestId("verdict")).toBeVisible();
    } else await page.goto(path);
    await page.waitForTimeout(700);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${theme} ${path}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
  }
});
