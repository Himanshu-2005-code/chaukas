import { checkLink } from "../../src/engine/links";
import { detectRegion } from "../../src/engine/regions";

/*
 * Link guard. When you click a link that pretends to be a bank, a brand or a
 * government site, Unbait stops and asks first. Nothing leaves the page.
 */
const region = detectRegion();
let on = true;
chrome.storage?.sync.get({ guard: true }, (s) => (on = s.guard !== false));
chrome.storage?.onChanged.addListener((c) => {
  if (c.guard) on = c.guard.newValue !== false;
});

function warn(a: HTMLAnchorElement, host: string, reasons: string[]): Promise<boolean> {
  return new Promise((done) => {
    const host$ = document.createElement("div");
    const root = host$.attachShadow({ mode: "closed" });
    root.innerHTML = `
      <style>
        .back{position:fixed;inset:0;background:rgba(10,15,30,.55);z-index:2147483647;display:grid;place-items:center;font:16px/1.45 system-ui,sans-serif}
        .card{background:#fff;color:#14213d;max-width:420px;margin:16px;padding:20px 22px;border-radius:14px;border-top:6px solid #c8102e;box-shadow:0 20px 60px rgba(0,0,0,.35)}
        h2{margin:0 0 6px;font-size:20px;color:#c8102e}
        code{background:#fde8eb;padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}
        ul{padding-left:20px;margin:10px 0}
        .row{display:flex;gap:10px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
        button{font:inherit;border-radius:10px;padding:9px 14px;cursor:pointer;border:1.5px solid #14213d;background:#fff;color:#14213d;min-height:44px}
        button.go{background:#14213d;color:#fff}
      </style>
      <div class="back" role="alertdialog" aria-modal="true" aria-labelledby="h">
        <div class="card">
          <h2 id="h">This link looks fake</h2>
          <div>It goes to <code></code></div>
          <ul></ul>
          <div class="row"><button class="stay">Don't open it</button><button class="go">Open anyway</button></div>
        </div>
      </div>`;
    root.querySelector("code")!.textContent = host;
    const ul = root.querySelector("ul")!;
    for (const r of reasons.slice(0, 3)) {
      const li = document.createElement("li");
      li.textContent = r;
      ul.append(li);
    }
    const close = (go: boolean) => (host$.remove(), done(go));
    root.querySelector<HTMLButtonElement>(".go")!.onclick = () => close(true);
    root.querySelector<HTMLButtonElement>(".stay")!.onclick = () => close(false);
    root.addEventListener("keydown", (e) => (e as KeyboardEvent).key === "Escape" && close(false));
    document.documentElement.append(host$);
    root.querySelector<HTMLButtonElement>(".stay")!.focus();
    void a;
  });
}

document.addEventListener(
  "click",
  (e) => {
    if (!on || e.defaultPrevented || e.button > 1) return;
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || !/^https?:/i.test(a.href)) return;
    if (a.hostname === location.hostname) return;
    const report = checkLink(a.href, region);
    if (report.risk !== "high") return;
    // A download from a normal website alone is not enough to interrupt the click.
    if (report.reasons.every((r) => /downloads an app/.test(r))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    void warn(a, report.host, report.reasons).then((go) => {
      if (go) window.open(a.href, a.target === "_blank" || e.button === 1 || e.ctrlKey || e.metaKey ? "_blank" : "_self", "noopener");
    });
  },
  true,
);
