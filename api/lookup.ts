import { getDomain } from "tldts";

/**
 * Live link lookup. The browser sends one link (never the message), and this
 * function finds out what a careful person would: how old the website is,
 * where the link really ends up, and whether that page asks for a password.
 * Nothing is stored.
 */

const UA = "UnbaitLinkCheck/1.0 (+https://unbait-app.vercel.app; scam checker)";
const T = (ms: number) => AbortSignal.timeout(ms);

function privateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:");
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

async function resolve(host: string, type: "A" | "AAAA" | "MX"): Promise<string[]> {
  try {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`, { headers: { accept: "application/dns-json" }, signal: T(3000) });
    const j = (await r.json()) as { Answer?: Array<{ type: number; data: string }> };
    const want = { A: 1, AAAA: 28, MX: 15 }[type];
    return (j.Answer ?? []).filter((x) => x.type === want).map((x) => x.data);
  } catch {
    return [];
  }
}

async function safeHost(host: string): Promise<{ ok: boolean; ips: string[] }> {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return { ok: !privateIp(host), ips: [host] };
  const ips = [...(await resolve(host, "A")), ...(await resolve(host, "AAAA"))];
  return { ok: ips.length > 0 && !ips.some(privateIp), ips };
}

async function rdap(domain: string): Promise<{ registered: string | null; registrar: string | null }> {
  try {
    const r = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, { headers: { accept: "application/rdap+json", "user-agent": UA }, signal: T(5000) });
    if (!r.ok) return { registered: null, registrar: null };
    const j = (await r.json()) as {
      events?: Array<{ eventAction: string; eventDate: string }>;
      entities?: Array<{ roles?: string[]; vcardArray?: [string, Array<[string, unknown, string, string]>] }>;
    };
    const reg = j.events?.find((e) => e.eventAction === "registration")?.eventDate ?? null;
    const ent = j.entities?.find((e) => e.roles?.includes("registrar"));
    const fn = ent?.vcardArray?.[1]?.find((v) => v[0] === "fn")?.[3] ?? null;
    return { registered: reg, registrar: typeof fn === "string" ? fn : null };
  } catch {
    return { registered: null, registrar: null };
  }
}

async function safeBrowsing(url: string): Promise<"clean" | "listed" | "not-checked"> {
  const key = process.env.GOOGLE_SAFE_BROWSING_KEY;
  if (!key) return "not-checked";
  try {
    const r = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${key}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client: { clientId: "unbait", clientVersion: "1.0" },
        threatInfo: { threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"], platformTypes: ["ANY_PLATFORM"], threatEntryTypes: ["URL"], threatEntries: [{ url }] },
      }),
      signal: T(3000),
    });
    const j = (await r.json()) as { matches?: unknown[] };
    return j.matches?.length ? "listed" : "clean";
  } catch {
    return "not-checked";
  }
}

/** Read the start of a page: title, password box, meta refresh. */
async function peek(res: Response): Promise<{ title: string | null; asksPassword: boolean; refresh: string | null }> {
  const type = res.headers.get("content-type") ?? "";
  if (!/html/i.test(type) || !res.body) {
    await res.body?.cancel();
    return { title: null, asksPassword: false, refresh: null };
  }
  const reader = res.body.getReader();
  let html = "";
  const dec = new TextDecoder();
  while (html.length < 96_000) {
    const { done, value } = await reader.read();
    if (done) break;
    html += dec.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => {});
  const title = html.match(/<title[^>]*>([\s\S]{0,200}?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() ?? null;
  const asksPassword = /<input[^>]+type=["']?password/i.test(html);
  const refresh = html.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["'][^"']*url=([^"'>\s]+)/i)?.[1] ?? null;
  return { title, asksPassword, refresh };
}

export async function POST(req: Request): Promise<Response> {
  let url: URL;
  try {
    const body = (await req.json()) as { url?: string };
    const raw = String(body.url ?? "").trim().slice(0, 2000);
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `http://${raw}`);
  } catch {
    return Response.json({ error: "Send a link as { url }." }, { status: 400 });
  }
  if (!/^https?:$/.test(url.protocol) || (url.port && !["80", "443"].includes(url.port)) || url.username || url.password) {
    return Response.json({ error: "Only ordinary web links can be looked up." }, { status: 400 });
  }
  const domain = getDomain(url.hostname) ?? url.hostname;
  const [who, mx, sb] = await Promise.all([rdap(domain), resolve(domain, "MX"), safeBrowsing(url.href)]);

  const hops: Array<{ url: string; status: number }> = [];
  let current = url;
  let final = { title: null as string | null, asksPassword: false };
  let resolves = false;
  let ips: string[] = [];
  let error: string | undefined;
  for (let i = 0; i < 6; i++) {
    const check = await safeHost(current.hostname);
    if (i === 0) {
      resolves = check.ips.length > 0;
      ips = check.ips.slice(0, 4);
    }
    if (!check.ok) {
      if (!check.ips.length) error = i === 0 ? "This website doesn't exist (its name doesn't resolve)." : "The link redirects to a website that doesn't exist.";
      else error = "The link points to a private network address, so it wasn't opened.";
      break;
    }
    let res: Response;
    try {
      res = await fetch(current.href, { redirect: "manual", headers: { "user-agent": UA, accept: "text/html,*/*" }, signal: T(5000) });
    } catch {
      error = "The website didn't answer in time.";
      break;
    }
    hops.push({ url: current.href, status: res.status });
    const loc = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && loc) {
      await res.body?.cancel();
      try {
        current = new URL(loc, current);
      } catch {
        break;
      }
      if (!/^https?:$/.test(current.protocol)) {
        hops.push({ url: current.href, status: 0 });
        break;
      }
      continue;
    }
    const p = await peek(res);
    final = { title: p.title, asksPassword: p.asksPassword };
    if (p.refresh && i < 5) {
      try {
        current = new URL(p.refresh, current);
        continue;
      } catch {
        /* stop */
      }
    }
    break;
  }
  const ageDays = who.registered ? Math.floor((Date.now() - Date.parse(who.registered)) / 86_400_000) : null;
  return Response.json(
    {
      domain,
      registered: who.registered,
      ageDays,
      registrar: who.registrar,
      resolves,
      ips,
      hasMail: mx.length > 0,
      hops,
      finalUrl: current.href,
      finalHost: current.hostname,
      https: current.protocol === "https:",
      title: final.title,
      asksPassword: final.asksPassword,
      safeBrowsing: sb,
      error,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
