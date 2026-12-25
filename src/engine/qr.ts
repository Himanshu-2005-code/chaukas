import type { Analysis, Flag, QrReport, RegionId } from "./types";
import { addFlags, analyze } from "./analyze";

function flag(id: string, weight: number, title: string, titleHi: string, why: string, whyHi: string): Flag {
  return { id, weight, title, titleHi, why, whyHi, spans: [] };
}

/** EMVCo QR payloads are tag-length-value pairs: "59" + "08" + "SHOPNAME". */
function tlv(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  while (i + 4 <= s.length) {
    const id = s.slice(i, i + 2);
    const len = Number(s.slice(i + 2, i + 4));
    if (!Number.isFinite(len)) break;
    out[id] = s.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
}

/** Read what a QR code really does when you scan it. */
export function describeQr(raw: string): QrReport {
  const s = raw.trim();
  if (/^upi:\/\/(pay|collect|mandate)/i.test(s)) {
    let q = new URLSearchParams();
    try {
      q = new URL(s.replace(/^upi:\/\//i, "https://upi/")).searchParams;
    } catch {
      /* keep empty */
    }
    const fields: Array<[string, string]> = [];
    if (q.get("pa")) fields.push(["Pays to (UPI ID)", q.get("pa")!]);
    if (q.get("pn")) fields.push(["Name shown", q.get("pn")!]);
    if (q.get("am")) fields.push(["Amount", `₹${q.get("am")}`]);
    if (q.get("tn")) fields.push(["Note", q.get("tn")!]);
    const am = q.get("am");
    return {
      kind: "upi",
      raw: s,
      summary: `Scanning this opens a UPI payment${am ? ` of ₹${am}` : ""} from your account to ${q.get("pn") || q.get("pa") || "someone"}. It sends money; it can never receive it.`,
      fields,
    };
  }
  if (/^000201/.test(s) && /6304[0-9A-F]{4}$/i.test(s)) {
    // EMVCo merchant-presented QR: SGQR/PayNow, DuitNow, Pix, PromptPay, UPI…
    const t = tlv(s);
    const name = t["59"] ?? "";
    const am = t["54"] ?? "";
    const fields: Array<[string, string]> = [];
    if (name) fields.push(["Pays to", name]);
    if (am && /^\d+(\.\d+)?$/.test(am)) fields.push(["Amount", am]);
    return { kind: "payment", raw: s, summary: `A bank payment QR code (such as PayNow or SGQR).${name ? ` It pays “${name}”.` : ""} Scanning it sends money from your account.`, fields };
  }
  if (/^(bitcoin|ethereum|litecoin|tron|solana|usdt|bitcoincash):/i.test(s) || /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(s) || /^0x[a-fA-F0-9]{40}$/.test(s) || /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(s)) {
    return { kind: "crypto", raw: s, summary: "A crypto wallet address. Anything you send to it is gone for good: crypto payments can't be reversed.", fields: [["Wallet", s.replace(/^[a-z]+:/i, "").split("?")[0]]] };
  }
  if (/^WIFI:/i.test(s)) {
    const ssid = s.match(/S:([^;]*)/i)?.[1] ?? "";
    return { kind: "wifi", raw: s, summary: `Joins the Wi-Fi network “${ssid}”. On public Wi-Fi from a sticker, avoid banking or signing in.`, fields: [["Network", ssid]] };
  }
  if (/^BEGIN:VCARD/i.test(s) || /^MECARD:/i.test(s)) {
    const name = s.match(/\nFN:([^\n]+)/i)?.[1] ?? s.match(/N:([^;]+)/i)?.[1] ?? "";
    return { kind: "contact", raw: s, summary: `Adds a contact${name ? ` (“${name}”)` : ""}. A “bank” or “support” contact from a QR code may be a scammer's number.`, fields: name ? [["Name", name]] : [] };
  }
  if (/^tel:/i.test(s)) return { kind: "phone", raw: s, summary: `Calls ${s.slice(4)}.`, fields: [["Number", s.slice(4)]] };
  if (/^(smsto|sms):/i.test(s)) {
    const [, num = "", body = ""] = s.split(":");
    return { kind: "sms", raw: s, summary: `Writes a text to ${num}. Premium-rate numbers can charge you.`, fields: [["Number", num], ...(body ? ([["Text", body]] as Array<[string, string]>) : [])] };
  }
  if (/^mailto:/i.test(s)) return { kind: "email", raw: s, summary: `Writes an e-mail to ${s.slice(7).split("?")[0]}.`, fields: [["To", s.slice(7).split("?")[0]]] };
  if (/^(https?:\/\/|www\.)/i.test(s) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s)) {
    let host = s;
    try {
      host = new URL(/^https?:/i.test(s) ? s : "http://" + s).hostname;
    } catch {
      /* keep */
    }
    return { kind: "url", raw: s, summary: `Opens the website ${host}.`, fields: [["Website", host]] };
  }
  return { kind: "text", raw: s, summary: "Plain text, not a link or payment.", fields: [] };
}

/**
 * Check a decoded QR code. `context` is where it was found (a parking meter,
 * a letter, an e-mail), which changes the risk a lot.
 */
export function analyzeQr(raw: string, region: RegionId = "US", context: "public" | "message" | "unknown" = "unknown"): Analysis {
  const qr = describeQr(raw);
  const textForRules = qr.kind === "url" ? raw : qr.kind === "text" ? raw : qr.fields.map((f) => f[1]).join(" ");
  let a = analyze(textForRules, "", region, "qr");
  const extra: Flag[] = [];
  if (qr.kind === "upi" || qr.kind === "payment") {
    extra.push(
      flag(
        "qr-pays",
        context === "message" ? 0.75 : 0.3,
        "Scanning this QR code pays money out",
        "यह QR स्कैन करने से पैसे जाते हैं",
        context === "message"
          ? "Someone sent you a payment QR. If they said it's to “receive” money, a refund or a prize, it's a scam: scanning a payment QR only ever sends money."
          : "Only pay if you're at the shop or bill you meant to pay, and the name shown is right.",
        "पेमेंट QR स्कैन करने से पैसे सिर्फ़ जाते हैं, आते नहीं। “पैसे पाने” के लिए QR भेजा गया हो तो यह ठगी है।",
      ),
    );
  }
  if (qr.kind === "crypto") {
    extra.push(flag("qr-crypto", context === "message" ? 0.7 : 0.45, "This QR code is a crypto wallet", "यह QR कोड एक क्रिप्टो वॉलेट है", "Crypto payments can't be reversed. Government offices, police and real companies never ask to be paid in crypto.", "क्रिप्टो भुगतान वापस नहीं होता। सरकार या असली कंपनी क्रिप्टो में भुगतान नहीं माँगती।"));
  }
  if (qr.kind === "url" && context === "public") {
    const risky = a.links.some((l) => l.risk !== "low");
    extra.push(
      flag(
        "qr-sticker",
        risky ? 0.45 : 0.2,
        "QR code on a parking meter, poster or table",
        "पार्किंग मीटर, पोस्टर या टेबल पर लगा QR",
        "Scammers stick fake QR codes over real ones on meters and chargers. Pay through the official app, or type the address yourself.",
        "ठग असली QR पर नकली QR चिपका देते हैं। आधिकारिक ऐप से भुगतान करें।",
      ),
    );
  }
  if (qr.kind === "sms" && /^(\+44)?0?9|^(\+1)?900|^(\+61)?19/.test(qr.fields[0]?.[1] ?? "")) {
    extra.push(flag("qr-premium", 0.6, "Texts a premium-rate number", "महँगे (प्रीमियम) नंबर पर संदेश", "Texting this number can add charges to your phone bill.", "इस नंबर पर संदेश भेजने से बिल में पैसे जुड़ सकते हैं।"));
  }
  a = addFlags(a, extra);
  return { ...a, kind: "qr", qr };
}
