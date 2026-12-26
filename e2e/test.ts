import { test as base } from "@playwright/test";

/**
 * All end-to-end tests start offline from Hugging Face, so they test the
 * guaranteed path: everything must work with the rules alone.
 * Set HF_MOCK=/path/to/model-repo-copy to serve the AI model from disk.
 * The live link lookup is answered by a fixed fake, so tests never reach the web.
 * Each test starts in India unless it sets `region` with test.use().
 */
export const LOOKUP = {
  domain: "com-trackwrd.top",
  registered: "2026-12-19T10:00:00Z",
  ageDays: 6,
  registrar: "Example Registrar",
  resolves: true,
  ips: ["203.0.113.7"],
  hasMail: false,
  hops: [
    { url: "http://usps.com-trackwrd.top/update", status: 302 },
    { url: "https://usps-track-pay.top/login", status: 200 },
  ],
  finalUrl: "https://usps-track-pay.top/login",
  finalHost: "usps-track-pay.top",
  https: true,
  title: "USPS - Package Redelivery",
  asksPassword: true,
  safeBrowsing: "not-checked",
};

export const test = base.extend<{ region: string; theme: string }>({
  region: ["IN", { option: true }],
  theme: ["ink", { option: true }],
  page: async ({ page, region, theme }, provide) => {
    const mock = process.env.HF_MOCK;
    await page.route("https://huggingface.co/**", async (route) => {
      if (!mock) return route.abort();
      const m = new URL(route.request().url()).pathname.match(/^\/([^/]+\/[^/]+)\/resolve\/[^/]+\/(.+)$/);
      if (!m) return route.fulfill({ status: 404, body: "" });
      const fs = await import("node:fs");
      const file = `${mock}/${m[1]}/${m[2]}`;
      if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "" });
      await route.fulfill({ status: 200, body: fs.readFileSync(file), headers: { "access-control-allow-origin": "*" } });
    });
    await page.route("**/api/lookup", (route) => route.fulfill({ json: LOOKUP }));
    await page.route("**/api/feed**", (route) => route.fulfill({ json: { items: [] } }));
    await page.route("https://api.pwnedpasswords.com/range/**", (route) =>
      // SHA-1("password123") = CBFDAC6008F9CAB4083784CBD1874F76618D2A97
      route.fulfill({ body: "C6008F9CAB4083784CBD1874F76618D2A97:251682\nFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF:0\n" }),
    );
    await page.addInitScript(
      ([r, th]) => {
        if (!localStorage.getItem("unbait.v1")) localStorage.setItem("unbait.v1", JSON.stringify({ settings: { region: r, theme: th }, history: [] }));
      },
      [region, theme],
    );
    await provide(page);
  },
});
export { expect } from "@playwright/test";
