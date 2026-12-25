import type { Analysis, CheckKind, Flag, RegionId, ScamType, Verdict } from "./types";
import { findFlags, findSafeSignals } from "./rules";
import { checkLink, findLinks } from "./links";
import { checkSender } from "./sender";
import { SAFE_EXAMPLES, SCAMS } from "../data/scams";

export const SCAM_AT = 60;
export const CAREFUL_AT = 30;

export function verdictFor(risk: number): Verdict {
  return risk >= SCAM_AT ? "scam" : risk >= CAREFUL_AT ? "careful" : "safe";
}

/**
 * Check a message with the explainable rules only. Every point of risk comes
 * from a red flag the user can see, so the result is never a black box.
 */
export function analyze(text: string, sender = "", region: RegionId = "US", kind: CheckKind = "message"): Analysis {
  const flags = findFlags(text);
  const found = findLinks(text);
  const links = found.map((l) => checkLink(l.url, region));
  const senderReport = checkSender(sender, text, region);
  const safeSignals = findSafeSignals(text);

  const extra: Flag[] = [];
  const worst = links.find((l) => l.risk === "high") ?? links.find((l) => l.risk === "medium");
  if (worst) {
    const pos = found[links.indexOf(worst)];
    extra.push({
      id: "bad-link",
      weight: worst.risk === "high" ? 0.75 : 0.35,
      title: worst.risk === "high" ? "Contains a dangerous-looking link" : "Contains a link worth checking",
      titleHi: worst.risk === "high" ? "ख़तरनाक दिखने वाला लिंक" : "जाँचने लायक लिंक",
      why: worst.reasons.join(" "),
      whyHi: "यह लिंक असली बैंक, कंपनी या सरकारी वेबसाइट का नहीं लगता। इसे न खोलें।",
      spans: [[pos.start, pos.end]],
    });
  }
  if (senderReport.risk !== "low") {
    extra.push({
      id: "bad-sender",
      weight: senderReport.risk === "high" ? 0.5 : 0.25,
      title: "The sender doesn't match who it claims to be",
      titleHi: "भेजने वाला वह नहीं लगता जो होने का दावा करता है",
      why: senderReport.note,
      whyHi: "बैंक और सरकार निजी या विदेशी नंबर या ईमेल पते से संदेश नहीं भेजते।",
      spans: [],
    });
  }
  const all = [...flags, ...extra].sort((a, b) => b.weight - a.weight);
  // Noisy-OR: each independent red flag raises the chance of a scam.
  let p = 1 - all.reduce((acc, f) => acc * (1 - f.weight), 1);
  // Genuine notifications (masked account, "do not share your OTP") lower it.
  if (safeSignals.length && !all.some((f) => f.weight >= 0.7)) p *= 0.5;
  const risk = Math.round(p * 100);
  return {
    kind,
    region,
    verdict: verdictFor(risk),
    risk,
    type: pickType(all),
    semantic: null,
    flags: all,
    words: text,
    links,
    sender: senderReport,
    safeSignals,
  };
}

function pickType(flags: Flag[]): ScamType | null {
  return flags.find((f) => f.type)?.type ?? null;
}

/* ---------- On-device AI: compare with known scam patterns ---------- */

export interface Pattern {
  text: string;
  label: ScamType | "safe";
}
export const PATTERNS: Pattern[] = [
  ...SCAMS.flatMap((s) => s.examples.map((text) => ({ text, label: s.type as ScamType }))),
  ...SAFE_EXAMPLES.map((text) => ({ text, label: "safe" as const })),
];

export function cosine(a: number[], b: number[]): number {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na * nb) || 1);
}

/**
 * k-nearest-neighbour vote over the pattern library. Returns how scam-like
 * the message is (0..1), the closest pattern, and its type.
 */
export function semanticVote(vec: number[], library: Array<Pattern & { vec: number[] }>, k = 5) {
  const scored = library.map((p) => ({ p, s: cosine(vec, p.vec) })).sort((a, b) => b.s - a.s);
  const top = scored.slice(0, k);
  let scam = 0,
    total = 0;
  const byType = new Map<string, number>();
  for (const { p, s } of top) {
    const w = Math.max(0, s - 0.15) ** 2;
    total += w;
    if (p.label !== "safe") {
      scam += w;
      byType.set(p.label, (byType.get(p.label) ?? 0) + w);
    }
  }
  const scamShare = total ? scam / total : 0;
  const best = top[0];
  const type = [...byType.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] as ScamType | undefined;
  // Confidence grows with how close the nearest pattern is.
  const closeness = Math.min(1, Math.max(0, (best.s - 0.25) / 0.45));
  return { scamShare, closeness, similarity: best.s, example: best.p.text, type: scamShare >= 0.5 ? (type ?? null) : null };
}

/**
 * Combine the rules with the AI's pattern match. The AI can raise the risk of
 * a message whose wording is new (no rule fired), and lower it a little for a
 * message that looks like ordinary genuine traffic. Strong red flags stay.
 */
export function fuse(base: Analysis, vote: ReturnType<typeof semanticVote>): Analysis {
  const p0 = base.risk / 100;
  const aiScam = vote.scamShare * vote.closeness;
  const aiSafe = (1 - vote.scamShare) * vote.closeness;
  let p = 1 - (1 - p0) * (1 - 0.65 * aiScam);
  const strongest = base.flags[0]?.weight ?? 0;
  if (strongest < 0.7) p *= 1 - 0.45 * aiSafe;
  const risk = Math.round(Math.min(1, Math.max(0, p)) * 100);
  const flags = [...base.flags];
  // When the AI, not a rule, raised the alarm, say so as a red flag the user can read.
  if (verdictFor(risk) !== "safe" && aiScam >= 0.3 && !base.flags.some((f) => f.weight >= 0.45)) {
    flags.push({
      id: "ai-similar",
      weight: Math.round(aiScam * 100) / 100,
      title: "Reads like known scam messages",
      titleHi: "जानी-पहचानी ठगी वाले संदेशों जैसा लगता है",
      why: `The on-device AI found it ${Math.round(vote.similarity * 100)}% similar in meaning to: “${vote.example}” Treat it with care even though no single keyword gave it away.`,
      whyHi: `AI को यह इस ठगी संदेश से ${Math.round(vote.similarity * 100)}% मिलता लगा: “${vote.example}” कोई साफ़ शब्द न होने पर भी सावधान रहें।`,
      spans: [],
    });
  }
  return {
    ...base,
    flags,
    risk,
    verdict: verdictFor(risk),
    // Only name a scam type from the AI when it is confident.
    type: base.type ?? (aiScam >= 0.45 ? vote.type : null),
    semantic: { type: vote.type ?? "safe", similarity: vote.similarity, example: vote.example },
  };
}

/**
 * Add more red flags (from an e-mail's headers, a QR code or a live lookup)
 * to an existing result, keeping what the rules and AI already found.
 */
export function addFlags(a: Analysis, extra: Flag[]): Analysis {
  const fresh = extra.filter((e) => !a.flags.some((f) => f.id === e.id));
  if (!fresh.length) return a;
  const p0 = a.risk / 100;
  const p = 1 - (1 - p0) * fresh.reduce((acc, f) => acc * (1 - f.weight), 1);
  const risk = Math.round(Math.min(1, p) * 100);
  const flags = [...a.flags, ...fresh].sort((x, y) => y.weight - x.weight);
  return { ...a, flags, risk, verdict: verdictFor(risk), type: a.type ?? flags.find((f) => f.type)?.type ?? null };
}
