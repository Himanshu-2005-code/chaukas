import { parse } from "tldts";
import type { LinkReport, RegionId } from "./types";
import { ALL_BRANDS, ALL_GOV, REGIONS, brandName, govRegionOf } from "./regions";

export const SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.ly", "cutt.ly", "is.gd", "rb.gy", "shorturl.at", "tiny.cc", "s.id", "ow.ly", "goo.su", "v.gd", "t.co", "rebrand.ly",
  "shrtco.de", "u.to", "qrco.de", "bit.do", "lnkd.in", "buff.ly", "tr.ee", "short.gy", "urlz.fr", "l.ead.me", "me-qr.com", "linktr.ee",
];
/** Official short links that are fine. */
const OFFICIAL_SHORT = ["go.gov.sg", "amzn.to", "a.co", "g.co", "goo.gl", "wa.me", "t.me", "paypal.me"];

const RISKY_TLDS = [
  "xyz", "top", "click", "icu", "vip", "live", "shop", "online", "site", "buzz", "cfd", "sbs", "rest", "monster", "fun", "work", "loan", "win", "bid", "cyou",
  "lat", "help", "support", "info", "cc", "ru", "tk", "ml", "ga", "cf", "gq", "pw", "cn", "su", "zip", "mov", "bond", "qpon", "ink", "today", "life", "world",
];
const LURE_WORDS = [
  "kyc", "verify", "verification", "update", "refund", "reward", "bonus", "prize", "claim", "block", "unblock", "secure", "security", "login", "signin", "logon",
  "pay", "payment", "bill", "challan", "customs", "redeem", "gift", "pan", "aadhar", "aadhaar", "toll", "fine", "penalty", "parcel", "package", "delivery",
  "redelivery", "track", "tracking", "account", "support", "helpdesk", "wallet", "unlock", "confirm", "suspend", "recover", "tax", "rebate", "invoice",
];
/** Real, well-known domains whose names happen to contain a brand. */
const KNOWN_OK = ["amazonaws.com", "googleapis.com", "googleusercontent.com", "cloudfront.net", "linktr.ee", "applebees.com", "pineapple.com", "steamboat.com"];

/** Ends that look like a domain in ordinary text ("Rs.500", "a.m.") but are not links. */
const NOT_A_TLD = new Set(["am", "pm", "no", "rs", "mr", "dr", "st", "co", "eg", "ie", "ok", "id", "is", "it", "me", "at", "in", "to", "be", "so", "as", "us", "de", "my"]);

/** Find links, with or without "https://", in a message. */
export function findLinks(text: string): Array<{ url: string; start: number; end: number }> {
  const out: Array<{ url: string; start: number; end: number }> = [];
  const re = /\b((?:https?:\/\/|www\.)[^\s<>"')\]]+|(?:[a-z0-9-]+\.)+[a-z]{2,24}(?:\/[^\s<>"')\]]*)?)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const clean = m[1].replace(/[.,;:!?]+$/, "");
    // Part of an e-mail address: not a link.
    if (text[m.index - 1] === "@") continue;
    const explicit = /^(https?:\/\/|www\.)/i.test(clean);
    const host = clean.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#:]/)[0].toLowerCase();
    if (!explicit) {
      const p = parse(host);
      if (!p.domain || !p.isIcann || /^\d+(\.\d+)*$/.test(host)) continue;
      const labels = host.split(".");
      // "Rs.500", "i.e.", "No.5": a short word then a two-letter "ending" is almost never a link.
      if (labels.length === 2 && NOT_A_TLD.has(p.publicSuffix ?? "") && !/\//.test(clean) && labels[0].length < 4) continue;
      if (labels.length === 2 && /^(am|pm|rs|no|mr|dr)$/i.test(p.publicSuffix ?? "")) continue;
    }
    const url = /^https?:\/\//i.test(clean) ? clean : "http://" + clean;
    out.push({ url, start: m.index, end: m.index + clean.length });
  }
  return out;
}

export function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Undo the usual look-alike swaps: paypa1 → paypal, rnicrosoft → microsoft. */
export function unconfuse(s: string): string {
  return s.replace(/rn/g, "m").replace(/vv/g, "w").replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s").replace(/\$/g, "s").replace(/@/g, "a");
}

function onDomain(host: string, d: string) {
  return host === d || host.endsWith("." + d);
}

export function isOfficial(host: string): boolean {
  if (ALL_GOV.some((g) => onDomain(host, g))) return true;
  return Object.values(ALL_BRANDS).some((ds) => ds.some((d) => onDomain(host, d)));
}

/** Which brand a host pretends to be, if any. */
export function pretendsToBe(host: string): { brand: string; real: string; how: "name" | "lookalike" | "decoy" } | null {
  const p = parse(host);
  const reg = p.domain ?? host;
  if (KNOWN_OK.includes(reg)) return null;
  // "paypal.com.account-verify.top": the real name sits in front as a decoy.
  for (const [brand, domains] of Object.entries(ALL_BRANDS)) {
    for (const d of domains) {
      if (!onDomain(host, d) && (host.startsWith(d + ".") || host.includes("." + d + ".") || host.startsWith(d + "-") || host.includes("-" + d + "."))) {
        return { brand, real: domains[0], how: "decoy" };
      }
    }
  }
  const name = (p.domainWithoutSuffix ?? reg.split(".")[0]) + (p.subdomain ? "." + p.subdomain : "");
  const tokens = name.toLowerCase().split(/[.-]/).filter(Boolean);
  const lure = new RegExp(`^(${LURE_WORDS.join("|")}|online|net|web|app|my|in|uk|us|au|sg|ae|ca|eu|official|service|services|team|center|centre|care|help|\\d+)+$`);
  for (const [brand, domains] of Object.entries(ALL_BRANDS)) {
    for (const tok of tokens) {
      const t = tok;
      const exact = t === brand;
      const startGlued = t.length > brand.length && t.startsWith(brand) && lure.test(t.slice(brand.length));
      const endGlued = brand.length >= 4 && t.length > brand.length && t.endsWith(brand) && lure.test(t.slice(0, -brand.length));
      const glued = startGlued || endGlued;
      const contains = brand.length >= 6 && t.includes(brand);
      if (exact || glued || contains) return { brand, real: domains[0], how: "name" };
      if (brand.length >= 5 && t.length >= 5) {
        const u = unconfuse(t);
        if (u === brand && t !== brand) return { brand, real: domains[0], how: "lookalike" };
        if (Math.abs(t.length - brand.length) <= 1 && levenshtein(t, brand) === 1) return { brand, real: domains[0], how: "lookalike" };
      }
    }
  }
  return null;
}

const GOV_WORDS = /(^|[.-])(gov|govt|government|police|cbi|court|customs|trai|irs|hmrc|dvla|cra|arc|ato|mygov|iras|icp|interpol|europol|fbi|ssa|medicare|immigration|tax|refund|fines?|penalty)([.-]|$)/;

/** Check one link the way a careful person would, and say why it is risky. */
export function checkLink(raw: string, region: RegionId = "US"): LinkReport {
  let parsed: URL | null = null;
  try {
    parsed = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`);
  } catch {
    /* handled below */
  }
  const host = (parsed?.hostname ?? raw).toLowerCase().replace(/\.$/, "");
  const path = (parsed ? decodeSafe(parsed.pathname + parsed.search) : "").toLowerCase();
  const reasons: string[] = [];
  let score = 0;
  let pretends: string | undefined;
  const r = REGIONS[region];

  if (isOfficial(host)) {
    const gr = govRegionOf(host);
    return {
      url: raw,
      host,
      risk: "low",
      reasons: [
        gr ? `This is a real government domain (${REGIONS[gr].name}).` : "This is the company's real domain.",
        "Even on a real site, never type a code someone sent you to “confirm” or “cancel” something.",
      ],
    };
  }
  if (OFFICIAL_SHORT.includes(host)) {
    return { url: raw, host, risk: "low", reasons: ["An official short link. Check where it opens before you sign in or pay."] };
  }
  if (SHORTENERS.includes(host)) {
    score += 2;
    reasons.push("Short link: it hides where it really goes. Banks, post offices and governments don't use these for account or payment messages.");
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(":")) {
    score += 3;
    reasons.push("The link is a bare number address, not a website name. Real services never do this.");
  }
  if (host.startsWith("xn--") || host.includes(".xn--") || /[^\u0021-\u007e]/.test(host)) {
    score += 3;
    reasons.push("The address uses look-alike letters from other alphabets to copy a real name.");
  }
  const p = parse(host);
  const tld = p.publicSuffix ?? host.split(".").pop() ?? "";
  const lastLabel = tld.split(".").pop() ?? "";
  if (RISKY_TLDS.includes(lastLabel)) {
    score += 2;
    reasons.push(`It ends in “.${lastLabel}”, an ending that is cheap and common on scam sites.`);
  }
  if (/\.(apk|exe|scr|msi|bat|cmd|js|vbs|jar|ipa|dmg|pkg|mobileconfig)(\?|$)/.test(path) || /\.apk$/.test(host)) {
    score += 4;
    reasons.push("It downloads an app or program from outside the official app stores. These steal codes, passwords and money.");
  }
  const fake = pretendsToBe(host);
  if (fake) {
    score += 4;
    const B = brandName(fake.brand);
    pretends = B;
    reasons.push(
      fake.how === "decoy"
        ? `It puts “${fake.real}” at the start as a decoy. The real site name is at the end: ${p.domain ?? host}.`
        : fake.how === "lookalike"
          ? `It's a look-alike of “${B}” with a letter changed. ${B}'s real site is ${fake.real}.`
          : `It uses the name “${B}” but isn't ${B}'s real website (${fake.real}).`,
    );
  }
  const name = host.replace(/^www\./, "");
  if (GOV_WORDS.test(name) && !govRegionOf(host)) {
    score += 4;
    reasons.push(`It looks like a government or tax site, but isn't on a real government domain. In ${r.name}, those end in ${r.govLabel}.`);
  }
  if (/-gc-ca|-gov-uk|-gov-au|-gov-in|-gov-sg|-gov-ae|-gouv-fr/.test(name)) {
    score += 2;
    reasons.push("It swaps the dots of a government address for hyphens, a known trick.");
  }
  const lure = LURE_WORDS.filter((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(host) || new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(path));
  if (lure.length && !fake) {
    score += 1;
    reasons.push(`The address uses bait words: ${lure.slice(0, 3).join(", ")}.`);
  } else if (lure.length) {
    score += 0.5;
  }
  if (host.split(".").length > 4) {
    score += 1;
    reasons.push("The address has many parts, a trick to push the real site name out of view.");
  }
  if (/@/.test(raw.replace(/^https?:\/\//i, "").split("/")[0])) {
    score += 3;
    reasons.push("Everything before the “@” is ignored by your browser. The real site is what comes after it.");
  }
  if (!reasons.length) reasons.push("Nothing obviously wrong with the address. Still check it's the site you expect before you sign in or pay.");
  return { url: raw, host, risk: score >= 4 ? "high" : score >= 2 ? "medium" : "low", reasons, pretends };
}

function decodeSafe(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
