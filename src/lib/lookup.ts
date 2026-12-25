import type { LookupReport } from "../engine/types";

/** Ask the server to look up one link live. Only the link is sent, never the message. */
export async function lookupLink(url: string): Promise<LookupReport> {
  const r = await fetch("/api/lookup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
  const j = (await r.json()) as LookupReport & { error?: string };
  if (!r.ok) throw new Error(j.error ?? "Lookup failed");
  return j;
}
