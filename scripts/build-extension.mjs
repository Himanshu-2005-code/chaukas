// Builds the browser extension into extension/dist and public/unbait-extension.zip.
import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const out = "extension/dist";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await build({
  entryPoints: { background: "extension/src/background.ts", content: "extension/src/content.ts", popup: "extension/src/popup.ts" },
  outdir: out,
  bundle: true,
  minify: true,
  format: "iife",
  target: "chrome110",
  legalComments: "none",
});
cpSync("extension/manifest.json", `${out}/manifest.json`);
cpSync("extension/popup.html", `${out}/popup.html`);
await sharp("public/pwa-512.png").resize(128).png().toFile(`${out}/icon-128.png`);
await sharp("public/pwa-512.png").resize(48).png().toFile(`${out}/icon-48.png`);
rmSync("public/unbait-extension.zip", { force: true });
execFileSync("zip", ["-qr", "../../public/unbait-extension.zip", "."], { cwd: out });
console.log("extension built");
