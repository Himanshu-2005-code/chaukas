import type { SenderReport } from "./types";

const BRAND_WORDS = /\b(bank|sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|gpay|upi|kyc|electricity|bijli|police|cbi|customs|courier|income ?tax|aadhaa?r|trai|irctc|epfo|india ?post)\b/i;

/**
 * Check who sent the message. Since May 2025, business SMS headers in India
 * end in a letter that tells you what kind of message it is:
 * -P promotional, -S service, -T transactional, -G government.
 */
export function checkSender(sender: string, text: string): SenderReport {
  const s = sender.trim();
  if (!s) return { kind: "none", label: "Not given", note: "Add the sender's number or name for a better check.", risk: "low" };
  const claimsBrand = BRAND_WORDS.test(text);
  const header = s.toUpperCase().match(/^(?:[A-Z]{2}-)?([A-Z0-9]{3,9})-([PSTG])$/);
  if (header) {
    const kind = { P: "promotional", S: "service", T: "transactional", G: "government" }[header[2] as "P" | "S" | "T" | "G"];
    const risky = header[2] === "P" && /\b(kyc|blocked|otp|refund|verify)\b/i.test(text);
    return {
      kind: "header",
      label: `Business sender “${header[1]}” (${kind})`,
      note: risky
        ? "A promotional (-P) sender should never send account warnings. Treat this as suspicious."
        : `Registered business senders end in -P, -S, -T or -G. “-${header[2]}” means ${kind}. Check the name is really your bank or company: scammers register look-alike names too.`,
      risk: risky ? "medium" : "low",
    };
  }
  if (/^[A-Z]{2}-[A-Z0-9]{3,9}$/i.test(s)) {
    return {
      kind: "header",
      label: `Business sender “${s.toUpperCase()}”`,
      note: "Business senders now end in -P, -S, -T or -G. A header without one is unusual for a new message.",
      risk: "low",
    };
  }
  const digits = s.replace(/[^\d+]/g, "");
  if (/^\+(?!91)\d{6,}/.test(digits)) {
    return {
      kind: "international",
      label: "International number",
      note: "Calls and messages “from your bank” or “from police” never come from foreign numbers.",
      risk: claimsBrand ? "high" : "medium",
    };
  }
  const local = digits.replace(/^\+?91/, "").replace(/^0/, "");
  if (/^1600\d{6}$/.test(local) || /^1601\d{6}$/.test(local)) {
    return { kind: "short", label: "1600-series number", note: "Banks and other regulated financial firms call from 1600-series numbers for service calls.", risk: "low" };
  }
  if (/^140\d{7}$/.test(local)) {
    return { kind: "short", label: "140-series number", note: "140-series numbers are for promotional calls, never account warnings.", risk: "low" };
  }
  if (/^[6-9]\d{9}$/.test(local)) {
    return {
      kind: "mobile",
      label: "Personal mobile number",
      note: claimsBrand
        ? "This message talks about a bank, KYC, power bill or police, but comes from an ordinary mobile number. Real ones come from a business sender ending in -S, -T or -G."
        : "An ordinary mobile number. Fine for friends; not how banks or the government message you.",
      risk: claimsBrand ? "high" : "low",
    };
  }
  return { kind: "unknown", label: s, note: "Could not tell what kind of sender this is.", risk: "low" };
}
