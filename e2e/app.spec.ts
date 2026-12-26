import AxeBuilder from "@axe-core/playwright";
import QRCode from "qrcode";
import { expect, test } from "./test";

test.describe("India", () => {
  test("checks a KYC scam: scan, stamp, result with reasons", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /KYC link/ }).click();
    await expect(page.getByRole("status")).toContainText(/Checking/);
    await expect(page.getByTestId("verdict")).toHaveText("This message is likely a scam");
    await expect(page.getByText("Contains a dangerous-looking link")).toBeVisible();
    await expect(page.locator(".highlighted mark").first()).toBeVisible();
    await page.getByRole("tab", { name: "Details" }).click();
    await expect(page.getByText("Personal phone number.")).toBeVisible();
    await page.getByRole("button", { name: "Check another" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Is it bait?");
  });

  test("a real bank OTP message is safe", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Real bank OTP/ }).click();
    await expect(page.getByTestId("verdict")).toHaveText("No red flags found");
  });

  test("what-to-do steps point to 1930 and Chakshu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("textbox", { name: "Message" }).fill("Install AnyDesk so our support team can process your refund, share the code");
    await page.getByRole("button", { name: "Check message" }).click();
    await expect(page.getByTestId("verdict")).toHaveText("This message is likely a scam");
    await page.getByRole("tab", { name: "What to do" }).click();
    await page.getByRole("button", { name: "Yes", exact: true }).click();
    await expect(page.getByRole("link", { name: /Call 1930/ })).toHaveAttribute("href", "tel:1930");
    await page.getByRole("button", { name: "No", exact: true }).click();
    await expect(page.getByRole("link", { name: /sancharsaathi.gov.in/ })).toBeVisible();
  });

  test("works in Hindi", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("combobox", { name: "Language" }).selectOption("hi");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("चारा");
    await page.getByRole("button", { name: /डिजिटल अरेस्ट/ }).click();
    await expect(page.getByTestId("verdict")).toContainText("ठगी लगता है");
  });

  test("share target opens with the shared text checked", async ({ page }) => {
    await page.goto("/?text=" + encodeURIComponent("Scan this QR code to receive your Rs 2000 cashback"));
    await expect(page.getByTestId("verdict")).toHaveText("This message is likely a scam");
  });
});

test.describe("United States", () => {
  test.use({ region: "US" });

  test("toll text from an e-mail address", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Unpaid toll/ }).click();
    await expect(page.getByTestId("verdict")).toHaveText("This message is likely a scam");
    await expect(page.getByText("Says you owe a toll or a traffic fine")).toBeVisible();
    await page.getByRole("tab", { name: "What to do" }).click();
    await page.getByRole("button", { name: "No", exact: true }).click();
    await expect(page.getByText(/7726/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /reportfraud.ftc.gov/ })).toBeVisible();
  });

  test("link check with live lookup finds a fake sign-in page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /Link/ }).click();
    await page.getByLabel("Paste the link").fill("usps.com-trackwrd.top/update");
    await page.getByRole("button", { name: "Check link" }).click();
    await expect(page.getByTestId("verdict")).toHaveText("This link is likely a scam");
    await expect(page.getByText("Pretends to be USPS")).toBeVisible();
    await expect(page.getByTestId("lookup")).toContainText("6 days ago");
    await expect(page.getByText("A sign-in page pretending to be USPS")).toBeVisible();
  });

  test("spoofed e-mail with headers", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /E-mail/ }).click();
    await page.getByRole("button", { name: /PayPal/ }).click();
    await expect(page.getByTestId("verdict")).toHaveText("This e-mail is likely a scam");
    await expect(page.getByText(/The name says “PayPal Service”/)).toBeVisible();
    await expect(page.getByText(/Risky attachment/)).toBeVisible();
    await page.getByRole("tab", { name: "Details" }).click();
    await expect(page.locator(".auth-chip.bad", { hasText: "DMARC" })).toContainText("DMARC fail");
  });

  test("QR code from a photo: a refund QR that really pays", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /QR code/ }).click();
    await page.getByText("Someone sent it to me").click();
    const png = await QRCode.toBuffer("upi://pay?pa=refund.desk@ybl&pn=Refund%20Desk&am=4999", { width: 400, margin: 4 });
    await page.getByTestId("qr-file").setInputFiles({ name: "qr.png", mimeType: "image/png", buffer: png });
    await expect(page.getByTestId("verdict")).toHaveText("This QR code is likely a scam");
    await expect(page.getByTestId("qr-card")).toContainText("sends money");
  });

  test("phone number: one-ring missed call", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /Phone/ }).click();
    await page.getByRole("button", { name: /missed call/ }).click();
    await expect(page.getByTestId("verdict")).toHaveText("This number is likely a scam");
    await expect(page.getByTestId("phone-card")).toContainText("Mauritania");
  });

  test("password: strength, leak check and a passphrase", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /Password/ }).click();
    await page.getByLabel("Type a password to test").fill("password123");
    await expect(page.getByTestId("pw-meter")).toContainText("Very weak");
    await page.getByRole("button", { name: "Check if it leaked" }).click();
    await expect(page.getByTestId("pw-breach")).toContainText("251,682");
    await page.getByRole("button", { name: "Make one" }).click();
    await expect(page.getByTestId("phrase")).toHaveText(/^[A-Z][a-z]+\d?(-[a-z]+\d?){4}$/);
    await page.goto("/#/settings");
    await expect(page.locator(".history")).toHaveCount(0);
  });

  test("evidence report: PDF and text", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await page.getByRole("button", { name: /“Your bank” code/ }).click();
    await expect(page.getByTestId("verdict")).toBeVisible();
    await page.getByRole("button", { name: "Report pack" }).click();
    await page.getByLabel("Money lost").fill("900");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Save PDF" }).click();
    expect((await download).suggestedFilename()).toBe("unbait-evidence-report.pdf");
    await page.getByRole("button", { name: "Copy report text" }).click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain("SCAM EVIDENCE REPORT");
    expect(text).toContain("USD 900");
    expect(text).toContain("reportfraud.ftc.gov");
  });

  test("share-as-picture makes a PNG alert card", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /USPS parcel/ }).click();
    await expect(page.getByTestId("verdict")).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: /Share picture/ }).click();
    expect((await download).suggestedFilename()).toBe("unbait-scam-alert.png");
  });
});

test("switching region changes examples, rules and helplines", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Region: India/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Australia/ }).click();
  await expect(page.getByRole("button", { name: /Linkt toll/ })).toBeVisible();
  await page.getByRole("button", { name: /Linkt toll/ }).click();
  await page.getByRole("tab", { name: "Details" }).click();
  await expect(page.getByText(/“Unverified”/).first()).toBeVisible();
  await page.goto("/#/help");
  await expect(page.getByRole("link", { name: /IDCARE/ })).toHaveAttribute("href", "tel:1800595160");
});

test("library example opens in the checker", async ({ page }) => {
  await page.goto("/#/library");
  await page.getByRole("link", { name: /Fake police/ }).click();
  await page.locator(".example").first().click();
  await expect(page.getByTestId("verdict")).toHaveText("This message is likely a scam");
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

test("settings: theme, text size, motion, history", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /UPI refund/ }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  await page.goto("/#/settings");
  await page.getByRole("button", { name: /^Night/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
  await page.getByRole("radio", { name: "Extra large" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-text", "xl");
  await page.getByRole("radio", { name: "Off", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(page.locator(".history li")).toHaveCount(1);
});

test("family set-up link opens in Hindi with big text", async ({ page }) => {
  await page.goto("/?setup=family&lang=hi&region=IN");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.locator("html")).toHaveClass(/big/);
  await expect(page.getByRole("status")).toContainText("परिवार");
});

test("theme picker switches between all five looks", async ({ page }) => {
  await page.goto("/");
  for (const [name, id] of [["Print", "print"], ["Festival", "festival"], ["Neon", "neon"], ["Night", "night"], ["Ink", "ink"]]) {
    await page.getByRole("button", { name: "Choose a look" }).click();
    await page.getByRole("dialog").getByRole("button", { name: new RegExp("^" + name) }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    await page.keyboard.press("Escape");
  }
});

test("why and family pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Why Unbait is different" }).click();
  await expect(page.getByRole("heading", { name: "Why Unbait is different" })).toBeVisible();
  await page.goto("/#/family");
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /setup%3Dfamily/);
});

test("Spanish, French and Arabic interfaces, with right-to-left Arabic", async ({ page }) => {
  await page.goto("/");
  const pick = page.getByRole("combobox", { name: "Language" });
  await pick.selectOption("es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Es un anzuelo?");
  await pick.selectOption("fr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Est-ce un appât ?");
  await pick.selectOption("ar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("هل هذا طُعم؟");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("call coach: typed words and ticks say hang up", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /On a call right now/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Ready" })).toBeVisible();
  await page.getByLabel("Or type what they said").fill("This is the bank fraud team. Please read me the code we just sent, and don't hang up.");
  await expect(page.getByRole("heading", { level: 2, name: "Hang up now" })).toBeVisible();
  await expect(page.locator(".call-say")).toContainText("They want a code");
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByLabel("Scare about your account").check();
  await expect(page.getByRole("heading", { level: 2, name: "Be careful" })).toBeVisible();
});

test("community feed: share a scam after a preview, then see it in the feed", async ({ page }) => {
  const stored: unknown[] = [];
  await page.route("**/api/feed**", async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      const item = { id: "k1", text: body.text.replace(/\d{6,}/g, "[number]"), type: "kyc", region: body.region, risk: 92, count: 1, first: new Date().toISOString(), last: new Date().toISOString() };
      stored.push(item);
      return route.fulfill({ json: { item } });
    }
    return route.fulfill({ json: { items: stored } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /KYC link/ }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  await page.getByRole("button", { name: "Preview what's shared" }).click();
  await expect(page.locator(".feed-preview")).not.toContainText(/\d{7,}/);
  await page.getByRole("button", { name: "Share to the feed" }).click();
  await expect(page.getByText("Others can now see this scam")).toBeVisible();
  await page.getByRole("link", { name: "See the community feed" }).click();
  await expect(page.locator(".feed-list li")).toHaveCount(1);
});

test("extension page offers the download", async ({ page }) => {
  await page.goto("/#/extension");
  await expect(page.getByRole("link", { name: /Download the extension/ })).toHaveAttribute("href", "/unbait-extension.zip");
});

for (const theme of ["ink", "night", "print", "festival", "neon"]) {
  test.describe(`accessibility in ${theme}`, () => {
    test.use({ theme, region: "US" });
    test(`no serious accessibility problems (${theme})`, async ({ page }) => {
      test.setTimeout(120_000);
      for (const path of ["/", "result", "email", "report", "/#/library", "/#/quiz", "/#/help", "/#/settings", "/#/why", "/#/family", "/#/accuracy", "/#/call", "/#/feed", "/#/extension"]) {
        if (path === "result" || path === "report") {
          await page.goto("/");
          await page.getByRole("button", { name: /Unpaid toll/ }).click();
          await expect(page.getByTestId("verdict")).toBeVisible();
          if (path === "report") await page.getByRole("button", { name: "Report pack" }).click();
        } else if (path === "email") {
          await page.goto("/");
          await page.getByRole("tab", { name: /E-mail/ }).click();
          await page.getByRole("button", { name: /PayPal/ }).click();
          await expect(page.getByTestId("verdict")).toBeVisible();
        } else await page.goto(path);
        await page.waitForTimeout(600);
        const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
        const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${theme} ${path}: ${v.id} ${v.nodes[0]?.target} ${v.nodes[0]?.failureSummary?.slice(0, 120)}`)).toEqual([]);
      }
    });
  });
}
