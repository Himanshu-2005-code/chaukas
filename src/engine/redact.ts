/**
 * Strip personal details from a scam message before it is shared with
 * other people. The scam's shape stays (the pitch, the fake brand, the link's
 * website); the victim's details go.
 */
export function redact(text: string): string {
  let s = text.slice(0, 1200);
  // E-mail addresses → [email]
  s = s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]");
  // Links keep only their website, so readers learn the fake domain but no tracking token.
  s = s.replace(/\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,})(\/[^\s)]*)?/gi, (m, host: string, path?: string) => {
    if (!/\./.test(host) || /^\d+(\.\d+)+$/.test(host)) return m;
    return path && path.length > 1 ? `${host.replace(/^https?:\/\//i, "")}/…` : host.replace(/^https?:\/\//i, "");
  });
  // Card, account, phone, ID and code numbers: keep the last two digits at most.
  s = s.replace(/(?:\+?\d[\d\s-]{6,}\d)/g, (m) => {
    const d = m.replace(/\D/g, "");
    return d.length >= 7 ? `[number …${d.slice(-2)}]` : m;
  });
  s = s.replace(/\b\d{4,6}\b/g, (m) => (/^(19|20)\d\d$/.test(m) ? m : "[code]"));
  // Names after a greeting: "Dear Priya Sharma," → "Dear [name],"
  s = s.replace(/\b([Dd]ear|[Hh]i|[Hh]ello|[Hh]ey|[Nn]amaste|[Hh]ola|[Bb]onjour)\s+([A-Z][a-z]+)(\s+[A-Z][a-z]+)?/g, "$1 [name]");
  // Indian IDs and US SSNs written with letters
  s = s.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[ID]");
  return s.replace(/\s{2,}/g, " ").trim();
}

/** A stable short id for the same scam seen again (ignores numbers and spacing). */
export function scamKey(text: string): string {
  const norm = redact(text)
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[^\p{L}\p{M}]+/gu, " ")
    .trim()
    .slice(0, 400);
  let h = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
