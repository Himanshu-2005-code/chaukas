import type { Flag } from "../engine/types";

/** The message with every red-flag phrase marked, so users learn what to look for. */
export function Highlighted({ text, flags }: { text: string; flags: Flag[] }) {
  const marks: Array<{ s: number; e: number; strong: boolean; title: string }> = [];
  for (const f of flags) for (const [s, e] of f.spans) marks.push({ s, e, strong: f.weight >= 0.6, title: f.title });
  marks.sort((a, b) => a.s - b.s || b.e - a.e);
  // Merge overlapping phrases into one mark, so no part of a red flag is left unmarked.
  const merged: typeof marks = [];
  for (const m of marks) {
    const last = merged[merged.length - 1];
    if (last && m.s < last.e) {
      last.e = Math.max(last.e, m.e);
      last.strong ||= m.strong;
    } else merged.push({ ...m });
  }
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const m of merged) {
    if (m.s > at) parts.push(text.slice(at, m.s));
    parts.push(
      <mark key={m.s} className={m.strong ? "strong" : ""} title={m.title}>
        {text.slice(m.s, m.e)}
      </mark>,
    );
    at = m.e;
  }
  parts.push(text.slice(at));
  return <blockquote className="highlighted">{parts}</blockquote>;
}
