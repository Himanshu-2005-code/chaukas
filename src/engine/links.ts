import type { LinkReport } from "./types";

/** Official domains of brands that scammers copy most often in India. */
export const OFFICIAL: Record<string, string[]> = {
  sbi: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "yonosbi.com"],
  hdfc: ["hdfcbank.com", "hdfc.bank.in", "hdfcsec.com"],
  icici: ["icicibank.com", "icici.bank.in"],
  axis: ["axisbank.com", "axis.bank.in"],
  kotak: ["kotak.com", "kotak.bank.in"],
  pnb: ["pnbindia.in", "pnb.bank.in"],
  paytm: ["paytm.com", "paytmbank.com"],
  phonepe: ["phonepe.com"],
  gpay: ["pay.google.com", "google.com"],
  npci: ["npci.org.in", "bhimupi.org.in"],
  irctc: ["irctc.co.in"],
  indiapost: ["indiapost.gov.in"],
  aadhaar: ["uidai.gov.in", "myaadhaar.uidai.gov.in"],
  uidai: ["uidai.gov.in"],
  incometax: ["incometax.gov.in"],
  epfo: ["epfindia.gov.in"],
  amazon: ["amazon.in", "amazon.com"],
  flipkart: ["flipkart.com"],
  bescom: ["bescom.co.in"],
  tatapower: ["tatapower.com"],
  bses: ["bsesdelhi.com"],
  jio: ["jio.com"],
  airtel: ["airtel.in"],
  rbi: ["rbi.org.in"],
  parivahan: ["parivahan.gov.in"],
  echallan: ["echallan.parivahan.gov.in"],
};

const SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.ly", "cutt.ly", "is.gd", "rb.gy", "shorturl.at", "tiny.cc", "s.id", "ow.ly", "goo.su", "v.gd", "t.co", "rebrand.ly", "shrtco.de", "u.to",
];
const RISKY_TLDS = [
  "xyz", "top", "click", "icu", "vip", "live", "shop", "online", "site", "buzz", "cfd", "sbs", "rest", "monster", "fun", "work", "loan", "win", "bid", "cyou", "lat", "help", "support", "info", "cc", "ru", "tk", "ml", "ga", "cf", "gq",
];
const LURE_WORDS = ["kyc", "verify", "update", "refund", "reward", "bonus", "prize", "claim", "block", "unblock", "secure", "login", "pay", "bill", "challan", "customs", "redeem", "gift", "pan", "aadhar", "aadhaar"];

/** Find links, with or without "https://", in a message. */
export function findLinks(text: string): Array<{ url: string; start: number; end: number }> {
  const out: Array<{ url: string; start: number; end: number }> = [];
  const re = /\b((?:https?:\/\/|www\.)[^\s<>"')]+|(?:[a-z0-9-]+\.)+(?:[a-z]{2,24})(?:\/[^\s<>"')]*)?)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    let url = m[1].replace(/[.,;:!?]+$/, "");
    const bare = url.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
    const host = bare.split(/[/?#]/)[0].toLowerCase();
    const tld = host.split(".").pop() ?? "";
    // Skip things like "Rs.500" or "a.m." that look like domains but are not.
    if (!/^https?:\/\//i.test(url) && !/^www\./i.test(url)) {
      if (!host.includes(".") || /^\d+(\.\d+)*$/.test(host) || tld.length < 2 || /^(am|pm|no|rs|mr|dr|st|co)$/.test(tld)) continue;
      if (!/^(com|in|net|org|co|io|me|app|link|ly|gl|gd|to|at|de|id|su|xyz|top|click|icu|vip|live|shop|online|site|buzz|cfd|sbs|rest|monster|fun|work|loan|win|bid|cyou|lat|help|support|info|cc|ru|tk|ml|ga|cf|gq|sbi|bank|gov|ai|dev|tv|biz|us|uk|pw|apk)$/.test(tld)) continue;
    }
    if (!/^https?:\/\//i.test(url)) url = "http://" + url;
    out.push({ url, start: m.index, end: m.index + m[1].replace(/[.,;:!?]+$/, "").length });
  }
  return out;
}

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

const ALL_OFFICIAL = Object.values(OFFICIAL).flat();

function isOfficial(host: string): boolean {
  return ALL_OFFICIAL.some((d) => host === d || host.endsWith("." + d)) || host.endsWith(".gov.in") || host.endsWith(".nic.in") || host.endsWith(".bank.in");
}

/** Check one link the way a careful person would, and say why it is risky. */
export function checkLink(raw: string): LinkReport {
  let parsed: URL | null = null;
  try {
    parsed = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`);
  } catch {
    /* handled below */
  }
  const host = (parsed?.hostname ?? raw).toLowerCase();
  const path = (parsed ? parsed.pathname + parsed.search : "").toLowerCase();
  const reasons: string[] = [];
  let score = 0;

  if (isOfficial(host)) {
    return { url: raw, host, risk: "low", reasons: ["This is an official domain. Still, never share an OTP or PIN, even on a real site."] };
  }
  if (SHORTENERS.includes(host)) {
    score += 2;
    reasons.push("Short link: it hides where it really goes. Banks and the government do not send these for account actions.");
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    score += 3;
    reasons.push("The link is a bare number address, not a website name. Real services never do this.");
  }
  if (host.startsWith("xn--") || host.includes(".xn--") || /[^\x00-\x7f]/.test(host)) {
    score += 3;
    reasons.push("The address uses look-alike letters from other alphabets to copy a real name.");
  }
  const tld = host.split(".").pop() ?? "";
  if (RISKY_TLDS.includes(tld)) {
    score += 2;
    reasons.push(`It ends in “.${tld}”, an ending that is cheap and common in scam sites.`);
  }
  if (path.endsWith(".apk") || /\.apk\b/.test(path) || host.endsWith(".apk")) {
    score += 4;
    reasons.push("It downloads an Android app (.apk) from outside the Play Store. Fake “bank” or “challan” apps steal OTPs and money.");
  }
  const labels = host.replace(/^www\./, "").split(".");
  const name = labels.slice(0, -1).join(".");
  for (const [brand, domains] of Object.entries(OFFICIAL)) {
    const inName = name.includes(brand);
    const close = labels.some((l) => l.length >= 4 && l !== brand && levenshtein(l, brand) === 1 && brand.length >= 4);
    if (inName || close) {
      score += 4;
      reasons.push(
        `It uses the name “${brand.toUpperCase()}” but is not ${brand.toUpperCase()}'s real website (${domains[0]}).`,
      );
      break;
    }
  }
  if (/(gov|govt|police|cbi|court|customs|trai)/.test(name) && !host.endsWith(".gov.in")) {
    score += 4;
    reasons.push("It claims to be a government site, but real Indian government sites end in “.gov.in”.");
  }
  const lure = LURE_WORDS.filter((w) => host.includes(w) || path.includes(w));
  if (lure.length) {
    score += 1;
    reasons.push(`The address uses bait words: ${lure.slice(0, 3).join(", ")}.`);
  }
  if (labels.length > 4) {
    score += 1;
    reasons.push("The address has many parts, a trick to push the real site name out of view.");
  }
  if (parsed?.protocol === "http:" && /^https?:\/\//.test(raw) && raw.startsWith("http://") && !raw.startsWith("http://www.") && reasons.length) {
    score += 0.5;
  }
  if (!reasons.length) reasons.push("Nothing obviously wrong with the address, but check it is the site you expect before you sign in or pay.");
  return { url: raw, host, risk: score >= 4 ? "high" : score >= 2 ? "medium" : "low", reasons };
}
