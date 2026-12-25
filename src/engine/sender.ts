import type { RegionId, SenderReport } from "./types";
import { REGIONS } from "./regions";

const CLAIMS =
  /\b(bank|banco|banque|sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|gpay|upi|kyc|electricity|bijli|police|cbi|customs|courier|income ?tax|aadhaa?r|trai|irctc|epfo|india ?post|usps|irs|ssa|social security|e-?zpass|sunpass|fastrak|toll|dmv|chase|wells ?fargo|paypal|amazon|apple|microsoft|netflix|royal ?mail|evri|hmrc|dvla|nhs|barclays|hsbc|lloyds|natwest|santander|monzo|canada ?post|cra|interac|auspost|australia ?post|mygov|ato|linkt|medicare|commbank|westpac|anz|nab|singpost|singpass|dbs|posb|ocbc|uob|lta|iras|emirates ?post|uae ?pass|icp|salik|rta|dewa|dhl|fedex|ups|parcel|package|delivery|tax|refund|fine|penalty)\b/i;

/** Local mobile number shapes, after the country code is removed. */
const MOBILE: Partial<Record<RegionId, RegExp>> = {
  IN: /^[6-9]\d{9}$/,
  US: /^[2-9]\d{9}$/,
  CA: /^[2-9]\d{9}$/,
  GB: /^7\d{9}$/,
  AU: /^4\d{8}$/,
  SG: /^[89]\d{7}$/,
  AE: /^5\d{8}$/,
};

/**
 * Check who sent the message, using the sender rules of the user's region.
 * Every region gets the global checks (e-mail-to-text, foreign numbers).
 */
export function checkSender(sender: string, text: string, region: RegionId = "US"): SenderReport {
  const s = sender.trim();
  const r = REGIONS[region];
  if (!s) return { kind: "none", label: "Not given", note: "Add the sender's number, name or e-mail for a better check.", risk: "low" };
  const claimsBrand = CLAIMS.test(text);

  // Labels the phone network itself adds to unregistered senders.
  if (/^likely[- ]?scam$/i.test(s)) {
    return { kind: "label", label: "“Likely-SCAM”", note: "Singapore's network labels texts from unregistered senders “Likely-SCAM”. It is not from the brand it names.", risk: "high" };
  }
  if (/^unverified$/i.test(s)) {
    return { kind: "label", label: "“Unverified”", note: "Australia labels texts from unregistered brand names “Unverified” (since 1 July 2026). Treat it as a likely scam.", risk: "high" };
  }
  if (/^gov\.sg$/i.test(s)) {
    return { kind: "header", label: "gov.sg", note: "Singapore government texts come from the “gov.sg” sender. Check it really shows as gov.sg and still don't share codes.", risk: "low" };
  }
  // A text that arrives from an e-mail address (iMessage / e-mail-to-text).
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s)) {
    return {
      kind: "email",
      label: "An e-mail address",
      note: claimsBrand
        ? "This text came from an e-mail address. Toll agencies, post offices and banks don't text from e-mail addresses. This is a common scam route."
        : "This text came from an e-mail address, which companies rarely use for texts.",
      risk: claimsBrand ? "high" : "medium",
    };
  }

  // India's business headers: AD-HDFCBK-T etc.
  const header = s.toUpperCase().match(/^(?:[A-Z]{2}-)?([A-Z0-9]{3,9})-([PSTG])$/);
  if (header) {
    const kind = { P: "promotional", S: "service", T: "transactional", G: "government" }[header[2] as "P" | "S" | "T" | "G"];
    const risky = header[2] === "P" && /\b(kyc|blocked|otp|refund|verify)\b/i.test(text);
    return {
      kind: "header",
      label: `Business sender “${header[1]}” (${kind})`,
      note: risky
        ? "A promotional (-P) sender should never send account warnings. Treat this as suspicious."
        : `In India, registered business senders end in -P, -S, -T or -G. “-${header[2]}” means ${kind}. Check the name is really your bank or company: scammers register look-alike names too.`,
      risk: risky ? "medium" : "low",
    };
  }

  const digits = s.replace(/[^\d+]/g, "");
  const intl = digits.match(/^\+(\d{1,3})/);
  if (/^\d{4,6}$/.test(digits) && !/^1930$|^7726$/.test(digits)) {
    return {
      kind: "short",
      label: `Short code ${digits}`,
      note: "Short codes are used by businesses and governments. That's a good sign, but scammers can't always be ruled out: never share a code or pay through a text link.",
      risk: "low",
    };
  }
  if (intl) {
    const cc = digits.slice(1);
    const local = r.callingCodes.some((c) => cc.startsWith(c));
    if (!local) {
      return {
        kind: "international",
        label: "International number",
        note: claimsBrand
          ? `This message claims to be from a company or agency, but comes from a foreign number (not ${r.name}). Real ones don't do this.`
          : `A number from outside ${r.name}. Be careful if you don't know the person.`,
        risk: claimsBrand ? "high" : "medium",
      };
    }
  }

  // India's special series.
  if (region === "IN") {
    const local = digits.replace(/^\+?91/, "").replace(/^0/, "");
    if (/^160[01]\d{6}$/.test(local)) return { kind: "short", label: "1600-series number", note: "Banks and other regulated financial firms in India call from 1600-series numbers for service calls.", risk: "low" };
    if (/^140\d{7}$/.test(local)) return { kind: "short", label: "140-series number", note: "140-series numbers are for promotional calls, never account warnings.", risk: "low" };
  }

  const cc = r.callingCodes[0];
  const local = digits.replace(new RegExp(`^\\+?${cc}`), "").replace(/^0/, "");
  const mobile = MOBILE[region];
  if ((mobile && mobile.test(local)) || (!mobile && /^\+?\d{9,13}$/.test(digits))) {
    return {
      kind: "mobile",
      label: "Personal phone number",
      note: claimsBrand
        ? `This message talks about a bank, parcel, toll, tax or the police, but comes from an ordinary phone number. ${r.senderRule}`
        : "An ordinary phone number. Fine for friends; not how banks or the government text you.",
      risk: claimsBrand ? "high" : "low",
    };
  }
  if (/^[A-Za-z][A-Za-z0-9 .&-]{2,11}$/.test(s)) {
    return {
      kind: "header",
      label: `Named sender “${s}”`,
      note: `A named sender. ${r.senderRule} Scammers can sometimes fake names too, so judge the message itself.`,
      risk: "low",
    };
  }
  return { kind: "unknown", label: s, note: "Couldn't tell what kind of sender this is.", risk: "low" };
}
