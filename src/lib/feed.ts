import type { RegionId } from "../engine/types";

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

export async function fetchFeed(region: RegionId): Promise<{ items: FeedItem[]; off?: boolean }> {
  const r = await fetch(`/api/feed?region=${region}`, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export async function shareToFeed(text: string, region: RegionId): Promise<FeedItem> {
  const r = await fetch("/api/feed", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, region }),
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `Error ${r.status}`);
  return j.item;
}
