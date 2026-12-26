import { get, list, put } from "@vercel/blob";
import { REGION_IDS, analyze, redact, scamKey } from "./_lib/engine.js";

type RegionId = (typeof REGION_IDS)[number];

/**
 * Community scam feed. People choose to share a scam they received; the server
 * strips personal details again, checks it really looks like a scam, and keeps
 * one record per scam with a count of how often it was seen.
 * Stored in a private Vercel Blob store; no IP address or account is kept.
 */

export interface FeedItem {
  id: string;
  text: string;
  type: string | null;
  region: RegionId;
  risk: number;
  count: number;
  first: string;
  last: string;
}

const PREFIX = "feed/";
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...extra } });

async function read(pathname: string): Promise<FeedItem | null> {
  try {
    const r = await get(pathname, { access: "private", useCache: false });
    if (!r || r.statusCode !== 200) return null;
    return (await new Response(r.stream).json()) as FeedItem;
  } catch {
    return null;
  }
}

// Best effort: a few shares per minute from one visitor (per warm instance).
const recent = new Map<string, number[]>();
function tooMany(key: string): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > 5;
}

export async function GET(req: Request): Promise<Response> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ items: [], off: true });
  const region = new URL(req.url).searchParams.get("region");
  const { blobs } = await list({ prefix: PREFIX, limit: 200 });
  const newest = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(0, 60);
  const items = (await Promise.all(newest.map((b) => read(b.pathname)))).filter((x): x is FeedItem => !!x);
  const pick = region ? [...items.filter((i) => i.region === region), ...items.filter((i) => i.region !== region)] : items;
  return json({ items: pick.slice(0, 40) }, 200, { "cache-control": "public, s-maxage=30, stale-while-revalidate=120" });
}

export async function POST(req: Request): Promise<Response> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ error: "The community feed is not set up." }, 503);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "?";
  if (tooMany(ip)) return json({ error: "Too many shares in a minute. Try again soon." }, 429);
  let body: { text?: unknown; region?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Send JSON." }, 400);
  }
  const raw = typeof body.text === "string" ? body.text : "";
  const region = (REGION_IDS as string[]).includes(String(body.region)) ? (body.region as RegionId) : "US";
  if (raw.trim().length < 20) return json({ error: "That message is too short to share." }, 400);

  // Judge the cleaned text, so nothing personal decides what gets in.
  const text = redact(raw).slice(0, 700);
  const a = analyze(text, "", region);
  if (a.risk < 40) return json({ error: "Unbait doesn't see enough scam signs in this to share it. Only scams go in the feed." }, 422);

  const id = scamKey(raw);
  const pathname = `${PREFIX}${id}.json`;
  const now = new Date().toISOString();
  const old = await read(pathname);
  const item: FeedItem = old
    ? { ...old, count: old.count + 1, last: now, risk: Math.max(old.risk, a.risk) }
    : { id, text, type: a.type, region, risk: a.risk, count: 1, first: now, last: now };
  await put(pathname, JSON.stringify(item), { access: "private", allowOverwrite: true, contentType: "application/json", addRandomSuffix: false });
  return json({ item });
}
