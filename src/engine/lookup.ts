import type { Flag, LookupReport, RegionId } from "./types";
import { checkLink, isOfficial, pretendsToBe } from "./links";
import { ALL_BRANDS, brandName } from "./regions";

function flag(id: string, weight: number, title: string, titleHi: string, why: string, whyHi: string): Flag {
  return { id, weight, title, titleHi, why, whyHi, spans: [] };
}

function ago(days: number): string {
  if (days < 1) return "today";
  if (days < 2) return "yesterday";
  if (days < 60) return `${days} days ago`;
  if (days < 730) return `${Math.round(days / 30)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

/** Turn a live lookup into red flags a person can read. */
export function lookupFlags(l: LookupReport, region: RegionId = "US"): Flag[] {
  const out: Flag[] = [];
  if (l.safeBrowsing === "listed") {
    out.push(flag("lookup-listed", 0.95, "Listed as dangerous by Google Safe Browsing", "Google Safe Browsing ने ख़तरनाक बताया", "Google's list of phishing and malware sites includes this link. Don't open it.", "यह लिंक फ़िशिंग या मैलवेयर साइटों की सूची में है। इसे न खोलें।"));
  }
  if (l.ageDays !== null && !isOfficial(l.domain)) {
    if (l.ageDays < 30)
      out.push(flag("lookup-new", 0.65, `The website was set up ${ago(l.ageDays)}`, `यह वेबसाइट ${l.ageDays} दिन पहले बनी`, "Scam sites are usually days or weeks old: they're thrown away once reported. Real banks, couriers and agencies have had their sites for years.", "ठगी वाली साइटें कुछ ही दिन पुरानी होती हैं। असली बैंक और विभागों की साइटें सालों पुरानी होती हैं।"));
    else if (l.ageDays < 180)
      out.push(flag("lookup-young", 0.3, `The website is only ${ago(l.ageDays).replace(" ago", "")} old`, `वेबसाइट सिर्फ़ ${Math.round(l.ageDays / 30)} महीने पुरानी है`, "Young websites aren't always bad, but a “bank” or “government” site this new is a warning sign.", "नई वेबसाइट हमेशा बुरी नहीं, पर इतनी नई “बैंक” साइट ख़तरे का संकेत है।"));
  }
  if (!l.resolves && !l.error?.includes("private")) {
    out.push(flag("lookup-gone", 0.3, "The website doesn't exist (any more)", "वेबसाइट मौजूद नहीं है", "Scam sites are often taken down within days. A link to a site that's gone is a sign the message was a scam.", "ठगी वाली साइटें जल्दी बंद हो जाती हैं।"));
  }
  const start = l.hops[0]?.url;
  if (start && l.finalHost && l.hops.length > 1) {
    let startHost = "";
    try {
      startHost = new URL(start).hostname;
    } catch {
      /* ignore */
    }
    if (startHost && startHost !== l.finalHost) {
      const final = checkLink(l.finalUrl, region);
      if (final.risk !== "low")
        out.push(flag("lookup-redirect", final.risk === "high" ? 0.7 : 0.4, `It really goes to ${l.finalHost}`, `यह असल में ${l.finalHost} पर जाता है`, `The link passes through ${l.hops.length - 1} redirect${l.hops.length > 2 ? "s" : ""} and lands on ${l.finalHost}. ${final.reasons[0]}`, `लिंक घूमकर ${l.finalHost} पर पहुँचता है।`));
    }
  }
  if (l.asksPassword && !isOfficial(l.finalHost)) {
    const brand = l.title ? Object.keys(ALL_BRANDS).find((b) => b.length >= 3 && new RegExp(`\\b${b}\\b`, "i").test(l.title!)) : undefined;
    const fake = pretendsToBe(l.finalHost);
    if (brand || fake)
      out.push(flag("lookup-fake-login", 0.85, `A sign-in page pretending to be ${brandName(brand ?? fake!.brand)}`, "नकली साइन-इन पेज", `The page asks for a password and is titled “${l.title ?? ""}”, but it isn't on the real site. This is a phishing page.`, "यह पेज पासवर्ड माँगता है पर असली साइट पर नहीं है। यह फ़िशिंग पेज है।"));
    else out.push(flag("lookup-login", 0.25, "The page asks for a password", "पेज पासवर्ड माँगता है", "Only type a password on a site you opened yourself, not one reached from a message.", "पासवर्ड सिर्फ़ उसी साइट पर डालें जो आपने खुद खोली हो।"));
  }
  if (l.asksPassword && !l.https) out.push(flag("lookup-no-https", 0.3, "Asks for a password without a secure connection", "बिना सुरक्षित कनेक्शन के पासवर्ड माँगता है", "The page isn't on HTTPS, so anything typed can be read on the way.", "पेज HTTPS पर नहीं है।"));
  return out;
}
