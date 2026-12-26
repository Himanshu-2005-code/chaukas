// Loads the built extension in Chromium and checks the link warning and the popup.
import { chromium } from "@playwright/test";
import http from "node:http";
const srv = http.createServer((q, r) => { r.setHeader("content-type","text/html"); r.end(`<a id=bad href="https://paypa1-secure.com/login">pay</a> <a id=ok href="https://github.com/vercel/next.js">gh</a>`); }).listen(8765);
const ctx = await chromium.launchPersistentContext("/tmp/extprof", { headless: true, ...(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {}), args: ["--no-sandbox", "--disable-extensions-except=/home/claude/chaukas/extension/dist", "--load-extension=/home/claude/chaukas/extension/dist"] });
let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent("serviceworker", { timeout: 10000 });
const id = sw.url().split("/")[2]; console.log("ext id", id);
const p = await ctx.newPage(); await p.goto("http://localhost:8765/"); await p.waitForTimeout(800);
await p.click("#bad"); await p.waitForTimeout(500);
console.log("warning shown:", await p.evaluate(() => [...document.documentElement.children].some(e => e.shadowRoot === null && e.tagName === "DIV")), "url", p.url());
const pop = await ctx.newPage(); await pop.goto(`chrome-extension://${id}/popup.html`);
await pop.fill("#text", "Your parcel is held. Pay the $1.99 fee today at https://usps-redeliver.top/pay or it will be returned");
await pop.click("#go"); console.log("popup:", (await pop.textContent("#out")).slice(0, 160));
await pop.screenshot({ path: "/tmp/popup.png" });
await ctx.close(); srv.close();
