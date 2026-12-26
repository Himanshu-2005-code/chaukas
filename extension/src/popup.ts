import { analyze } from "../../src/engine/analyze";
import { REGIONS, REGION_IDS, detectRegion } from "../../src/engine/regions";
import type { RegionId } from "../../src/engine/types";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const text = $<HTMLTextAreaElement>("text");
const out = $<HTMLDivElement>("out");
const select = $<HTMLSelectElement>("region");
const guard = $<HTMLInputElement>("guard");

for (const id of REGION_IDS) select.add(new Option(`${REGIONS[id].flag} ${REGIONS[id].name}`, id));
chrome.storage.sync.get({ region: detectRegion(), guard: true }, (s) => {
  select.value = String(s.region);
  guard.checked = s.guard !== false;
});
select.onchange = () => chrome.storage.sync.set({ region: select.value });
guard.onchange = () => chrome.storage.sync.set({ guard: guard.checked });

function el(tag: string, cls = "", txt = ""): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
}

$<HTMLButtonElement>("go").onclick = () => {
  const value = text.value.trim();
  out.replaceChildren();
  if (!value) return;
  const region = select.value as RegionId;
  const a = analyze(value, "", region);
  const head = { scam: "Likely a scam", careful: "Be careful", safe: "No red flags found" }[a.verdict];
  out.append(el("div", `v ${a.verdict}`, `${head} · risk ${a.risk}/100`));
  const reasons = [...a.flags.map((f) => f.title), ...a.links.filter((l) => l.risk !== "low").flatMap((l) => l.reasons)].slice(0, 5);
  if (reasons.length) {
    const ul = el("ul");
    for (const r of reasons) ul.append(el("li", "", r));
    out.append(ul);
  }
  const link = el("a", "", "See the full result and what to do →") as HTMLAnchorElement;
  link.href = `https://unbait-app.vercel.app/?text=${encodeURIComponent(value.slice(0, 4000))}`;
  link.target = "_blank";
  out.append(link);
};
