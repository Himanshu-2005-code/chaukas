/**
 * Has this password appeared in a data breach? Uses Have I Been Pwned's
 * k-anonymity range search: only the first 5 characters of the password's
 * SHA-1 hash leave the device, padded so the answer size gives nothing away.
 */
export async function pwnedCount(password: string): Promise<number> {
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
  const hex = Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  const prefix = hex.slice(0, 5);
  const suffix = hex.slice(5);
  const r = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, { headers: { "Add-Padding": "true" } });
  if (!r.ok) throw new Error("Breach check unavailable");
  const text = await r.text();
  for (const line of text.split("\n")) {
    const [s, c] = line.trim().split(":");
    if (s === suffix) return Number(c) || 0;
  }
  return 0;
}
