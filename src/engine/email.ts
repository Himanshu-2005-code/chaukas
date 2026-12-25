import { getDomain } from "tldts";
import type { Analysis, EmailReport, Flag, RegionId } from "./types";
import { addFlags, analyze } from "./analyze";
import { checkLink, isOfficial, pretendsToBe } from "./links";
import { ALL_BRANDS, brandName } from "./regions";

const FREEMAIL = [
  "gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "msn.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "ymail.com", "aol.com", "icloud.com",
  "me.com", "proton.me", "protonmail.com", "gmx.com", "gmx.de", "web.de", "mail.com", "mail.ru", "yandex.com", "yandex.ru", "zoho.com", "rediffmail.com", "qq.com",
  "163.com", "tutanota.com", "hushmail.com", "inbox.com",
];
const ORG_WORDS = /\b(bank|banking|security|account|billing|support|service|team|help ?desk|customer|payments?|refunds?|invoice|delivery|post|tax|revenue|government|police|irs|hmrc|cra|ato|admin|it department|hr department|payroll|microsoft|apple|paypal|amazon|netflix|docusign|dhl|fedex|ups|usps)\b/i;
const RISKY_ATTACH = /\.(html?|shtml|svg|iso|img|vhd|exe|scr|com|bat|cmd|js|jse|vbs|vbe|wsf|hta|lnk|msi|jar|ps1|docm|xlsm|pptm|one|xll|apk|zip|rar|7z|ace|gz|cab|z)$/i;
const ARCHIVE = /\.(zip|rar|7z|ace|gz|cab|z)$/i;

interface Parsed {
  headers: Record<string, string[]>;
  body: string;
  html: string;
  attachments: string[];
  hasHeaders: boolean;
}

function unfold(block: string): string[] {
  return block.replace(/\r\n/g, "\n").replace(/\n[ \t]+/g, " ").split("\n");
}

function decodeQP(s: string): string {
  return s.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function decodeB64(s: string): string {
  try {
    const bin = atob(s.replace(/\s+/g, ""));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

/** "=?UTF-8?B?…?=" header words. */
function decodeWords(s: string): string {
  return s.replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (_, _cs, enc, txt) => (enc.toUpperCase() === "B" ? decodeB64(txt) : decodeQP(txt.replace(/_/g, " "))));
}

/** Parse a pasted e-mail: a full "Show original" source, or just the visible text. */
export function parseEmail(raw: string): Parsed {
  const text = raw.replace(/\r\n/g, "\n");
  const split = text.search(/\n\s*\n/);
  const head = split > 0 ? text.slice(0, split) : "";
  const headerLines = unfold(head).filter(Boolean);
  const looksLikeHeaders = headerLines.length >= 2 && headerLines.filter((l) => /^[A-Za-z][A-Za-z0-9-]*:\s/.test(l)).length >= Math.min(3, headerLines.length) && /^(from|to|subject|received|return-path|delivered-to|date|message-id|mime-version|reply-to|authentication-results|dkim-signature|x-[\w-]+):/im.test(head);
  const headers: Record<string, string[]> = {};
  let rest = text;
  if (looksLikeHeaders) {
    for (const line of headerLines) {
      const m = line.match(/^([A-Za-z][A-Za-z0-9-]*):\s*(.*)$/);
      if (m) (headers[m[1].toLowerCase()] ??= []).push(decodeWords(m[2]));
    }
    rest = text.slice(split).trim();
  } else {
    // Copied from a mail app: "From: Name <a@b.com>" lines near the top.
    for (const line of text.split("\n").slice(0, 15)) {
      const m = line.match(/^\s*(from|reply-to|subject|to)\s*:\s*(.+)$/i);
      if (m) (headers[m[1].toLowerCase()] ??= []).push(m[2].trim());
    }
  }

  const attachments: string[] = [];
  let body = "";
  let html = "";
  const ctype = headers["content-type"]?.[0] ?? "";
  const boundary = ctype.match(/boundary="?([^";]+)"?/i)?.[1];
  if (looksLikeHeaders && boundary) {
    const parts = rest.split("--" + boundary);
    for (const part of parts) {
      const blank = part.search(/\n\s*\n/);
      if (blank < 0) continue;
      const ph = part.slice(0, blank);
      let pb = part.slice(blank).trim();
      const name = ph.match(/(?:file)?name\*?="?([^";\n]+)"?/i)?.[1];
      if (name && /attachment|inline|name=/i.test(ph) && !/text\/(plain|html)/i.test(ph.split("\n")[0] ?? "")) attachments.push(decodeWords(name.trim()));
      else if (name && /attachment/i.test(ph)) attachments.push(decodeWords(name.trim()));
      if (/content-transfer-encoding:\s*base64/i.test(ph)) pb = decodeB64(pb);
      else if (/quoted-printable/i.test(ph)) pb = decodeQP(pb);
      if (/content-type:\s*text\/plain/i.test(ph) && !name) body += pb + "\n";
      else if (/content-type:\s*text\/html/i.test(ph) && !name) html += pb + "\n";
      else if (/content-type:\s*multipart/i.test(ph)) {
        const inner = ph.match(/boundary="?([^";]+)"?/i)?.[1];
        if (inner) {
          const sub = parseEmail(`Content-Type: multipart/alternative; boundary="${inner}"\nFrom: x\nTo: y\nSubject: z\n\n${pb}`);
          body += sub.body;
          html += sub.html;
          attachments.push(...sub.attachments);
        }
      }
    }
  } else if (looksLikeHeaders) {
    const enc = headers["content-transfer-encoding"]?.[0] ?? "";
    let b = rest;
    if (/base64/i.test(enc)) b = decodeB64(b);
    else if (/quoted-printable/i.test(enc)) b = decodeQP(b);
    if (/text\/html/i.test(ctype)) html = b;
    else body = b;
  } else {
    body = text;
  }
  if (!body.trim() && html) body = htmlToText(html);
  // Attachment names a mail app shows as plain text: "invoice.html (12 KB)".
  for (const m of `${text}\n${htmlToText(html)}`.matchAll(/\b([\w ()[\]-]{1,60}\.(?:html?|svg|iso|img|exe|scr|js|vbs|lnk|zip|rar|7z|docm|xlsm|one|apk|pdf|docx|xlsx))\b(?=\s*(?:\(\d|$|\n))/gim)) {
    if (!attachments.includes(m[1].trim())) attachments.push(m[1].trim());
  }
  return { headers, body: body.trim(), html, attachments, hasHeaders: looksLikeHeaders };
}

export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => ` ${label.replace(/<[^>]+>/g, "")} (${href}) `)
    .replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

function addressOf(v: string): { name: string; address: string } {
  const m = v.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>/);
  if (m) return { name: m[1].trim(), address: m[2].trim().toLowerCase() };
  const a = v.match(/[^\s<>"]+@[^\s<>"]+/)?.[0] ?? "";
  return { name: v.replace(a, "").replace(/[<>"]/g, "").trim(), address: a.toLowerCase() };
}

function domainOf(address: string): string {
  return (address.split("@")[1] ?? "").replace(/>$/, "").toLowerCase();
}

function reg(d: string): string {
  return getDomain(d) ?? d;
}

function authResult(headers: Record<string, string[]>, key: "spf" | "dkim" | "dmarc"): string {
  const all = [...(headers["authentication-results"] ?? []), ...(headers["arc-authentication-results"] ?? [])].join(" ");
  const m = all.match(new RegExp(`\\b${key}=(pass|fail|softfail|neutral|none|temperror|permerror|bestguesspass)`, "i"));
  if (m) return m[1].toLowerCase();
  if (key === "spf") {
    const r = headers["received-spf"]?.[0]?.match(/^(pass|fail|softfail|neutral|none)/i);
    if (r) return r[1].toLowerCase();
  }
  return "";
}

/** Links whose visible text names one site but which open another. */
function mismatchedAnchors(html: string): Array<{ text: string; href: string }> {
  const out: Array<{ text: string; href: string }> = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = m[1];
    const label = m[2].replace(/<[^>]+>/g, "").trim();
    const shown = label.match(/(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})/i)?.[1]?.toLowerCase();
    if (!shown || !/^https?:/i.test(href)) continue;
    let real = "";
    try {
      real = new URL(href).hostname.toLowerCase();
    } catch {
      continue;
    }
    if (reg(shown) !== reg(real)) out.push({ text: label, href });
  }
  return out;
}

function flag(id: string, weight: number, title: string, titleHi: string, why: string, whyHi: string): Flag {
  return { id, weight, title, titleHi, why, whyHi, spans: [] };
}

/** Check a pasted e-mail: who really sent it, whether it passed checks, and what it asks. */
export function analyzeEmail(raw: string, region: RegionId = "US"): Analysis {
  const p = parseEmail(raw);
  const from = addressOf(p.headers["from"]?.[0] ?? "");
  const replyTo = addressOf(p.headers["reply-to"]?.[0] ?? "").address;
  const returnPath = (p.headers["return-path"]?.[0] ?? "").replace(/[<>]/g, "").trim().toLowerCase();
  const subject = p.headers["subject"]?.[0] ?? "";
  const fromDomain = domainOf(from.address);
  const report: EmailReport = {
    fromName: from.name,
    fromAddress: from.address,
    fromDomain,
    replyTo,
    returnPath,
    subject,
    auth: { spf: authResult(p.headers, "spf"), dkim: authResult(p.headers, "dkim"), dmarc: authResult(p.headers, "dmarc") },
    attachments: p.attachments,
    hasHeaders: p.hasHeaders,
  };

  // The words: subject, body, and the real addresses of links inside the HTML.
  const words = [subject, p.body].filter(Boolean).join("\n\n");
  let a = analyze(words || raw, "", region, "email");
  const extra: Flag[] = [];

  if (fromDomain) {
    const nameBrand = Object.keys(ALL_BRANDS).find((b) => b.length >= 3 && new RegExp(`\\b${b}\\b`, "i").test(from.name.replace(/\s+/g, "")) || new RegExp(`\\b${b}\\b`, "i").test(from.name));
    const free = FREEMAIL.includes(fromDomain);
    const lookalike = pretendsToBe(fromDomain);
    const official = isOfficial(fromDomain);
    if (nameBrand && !ALL_BRANDS[nameBrand].some((d) => fromDomain === d || fromDomain.endsWith("." + d))) {
      extra.push(
        flag(
          "display-name",
          0.75,
          `The name says “${from.name}”, but the address doesn't`,
          `नाम “${from.name}” है, पर पता उसका नहीं`,
          `Anyone can type any name. The real address is ${from.address}, which isn't ${brandName(nameBrand)}'s (${ALL_BRANDS[nameBrand][0]}).`,
          `कोई भी कोई भी नाम लिख सकता है। असली पता ${from.address} है, जो ${nameBrand} का नहीं है।`,
        ),
      );
    } else if (lookalike && !official) {
      extra.push(
        flag(
          "lookalike-sender",
          0.75,
          "Sent from a look-alike address",
          "मिलते-जुलते नकली पते से भेजा गया",
          `${fromDomain} copies ${brandName(lookalike.brand)} (real: ${lookalike.real}). Scammers register names like this to look real at a glance.`,
          `${fromDomain} असली ${lookalike.brand} (${lookalike.real}) की नकल है।`,
        ),
      );
    } else if (free && (ORG_WORDS.test(from.name) || ORG_WORDS.test(subject) || a.flags.some((f) => f.weight >= 0.5))) {
      extra.push(
        flag(
          "freemail",
          0.6,
          `A company or office writing from a free ${fromDomain} address`,
          `कंपनी या दफ़्तर मुफ़्त ${fromDomain} पते से लिख रहा है`,
          "Banks, couriers, tax offices and IT departments use their own domain, not Gmail, Outlook or Yahoo.",
          "बैंक, कूरियर और सरकारी दफ़्तर अपने डोमेन से ईमेल भेजते हैं, Gmail या Yahoo से नहीं।",
        ),
      );
    } else if (!official) {
      const lr = checkLink("http://" + fromDomain, region);
      if (lr.risk === "high") extra.push(flag("bad-sender-domain", 0.6, "The sender's domain looks risky", "भेजने वाले का डोमेन ख़तरनाक लगता है", lr.reasons.join(" "), "यह डोमेन भरोसेमंद नहीं लगता।"));
    }
  }

  if (replyTo && fromDomain && reg(domainOf(replyTo)) !== reg(fromDomain)) {
    extra.push(
      flag(
        "reply-to",
        0.45,
        "Replies go to a different address",
        "जवाब किसी दूसरे पते पर जाएगा",
        `It's sent from ${fromDomain}, but if you press Reply it goes to ${replyTo}. This is how invoice and “CEO” scams catch your answer.`,
        `ईमेल ${fromDomain} से आया है, पर जवाब ${replyTo} पर जाएगा।`,
      ),
    );
  }
  if (returnPath && fromDomain && returnPath.includes("@") && reg(domainOf(returnPath)) !== reg(fromDomain) && extra.length) {
    extra.push(flag("return-path", 0.15, "Bounced mail goes somewhere else", "लौटने वाली मेल कहीं और जाती है", `The technical return address is ${returnPath}, not ${fromDomain}. On its own this is common for mailing services.`, "तकनीकी पता भेजने वाले से अलग है।"));
  }
  const { spf, dkim, dmarc } = report.auth;
  if (dmarc === "fail") extra.push(flag("dmarc-fail", 0.7, "Failed the sender check (DMARC)", "भेजने वाले की जाँच (DMARC) में फ़ेल", "The receiving server checked and found this wasn't really sent by the domain in the From line.", "सर्वर ने पाया कि यह ईमेल सच में उस डोमेन से नहीं आया।"));
  else if (spf === "fail" || dkim === "fail")
    extra.push(flag("auth-fail", 0.45, `Failed a sender check (${spf === "fail" ? "SPF" : "DKIM"})`, "भेजने वाले की एक जाँच में फ़ेल", "The server that sent it isn't allowed to send for that domain, or the message was changed on the way.", "ईमेल भेजने वाला सर्वर उस डोमेन के लिए मान्य नहीं है।"));
  else if (spf === "softfail") extra.push(flag("auth-soft", 0.2, "Weak sender check result (SPF softfail)", "भेजने वाले की जाँच कमज़ोर", "The domain says this server probably shouldn't send its mail.", "डोमेन के हिसाब से यह सर्वर शायद मान्य नहीं।"));

  const risky = p.attachments.filter((n) => RISKY_ATTACH.test(n));
  if (risky.length) {
    extra.push(
      flag(
        "risky-attachment",
        0.7,
        `Risky attachment: ${risky.slice(0, 2).join(", ")}`,
        `ख़तरनाक अटैचमेंट: ${risky.slice(0, 2).join(", ")}`,
        "HTML, SVG, disk images, scripts and archives are the usual way to deliver fake sign-in pages and malware. Don't open it.",
        "HTML, SVG, स्क्रिप्ट या ज़िप फ़ाइलें नकली लॉगिन पेज और मैलवेयर लाती हैं। इसे न खोलें।",
      ),
    );
    if (risky.some((n) => ARCHIVE.test(n)) && /\bpassword\b[^.\n]{0,30}\b(is|:)\b/i.test(p.body))
      extra.push(flag("locked-archive", 0.4, "Gives a password for the attached file", "अटैचमेंट के लिए पासवर्ड दिया गया", "Password-locked archives hide malware from virus scanners.", "पासवर्ड वाली फ़ाइलें वायरस स्कैनर से मैलवेयर छुपाती हैं।"));
  }
  const anchors = mismatchedAnchors(p.html);
  if (anchors.length) {
    const x = anchors[0];
    extra.push(flag("link-mismatch", 0.7, "A link shows one address but opens another", "लिंक एक पता दिखाता है, खुलता दूसरा है", `It shows “${x.text.slice(0, 60)}” but really opens ${x.href.slice(0, 80)}.`, `यह “${x.text.slice(0, 60)}” दिखाता है पर असल में ${x.href.slice(0, 80)} खोलता है।`));
  }
  if (/\b(qr code|scan (the|this) (code|qr))\b/i.test(p.body) && /\b(account|password|sign[- ]?in|verify|mfa|2fa|payroll|benefits)\b/i.test(p.body)) {
    extra.push(flag("quishing", 0.45, "Asks you to scan a QR code to sign in or verify", "साइन इन के लिए QR स्कैन करने को कहा गया", "QR codes in e-mails hide the real link from your mail filter. Sign in only by typing the address yourself.", "ईमेल में QR कोड असली लिंक छुपाते हैं। पता खुद टाइप करें।"));
  }

  a = addFlags(a, extra);
  const official = fromDomain && isOfficial(fromDomain);
  a = {
    ...a,
    kind: "email",
    email: report,
    sender: fromDomain
      ? {
          kind: "email",
          label: from.address,
          note: official
            ? `${fromDomain} is a real domain${report.auth.dmarc === "pass" ? " and the message passed DMARC" : ""}. Still sign in only by typing the address yourself.`
            : FREEMAIL.includes(fromDomain)
              ? `A free e-mail address (${fromDomain}). Fine for a person, not for a company.`
              : `Sent from ${fromDomain}.`,
          risk: extra.some((f) => ["display-name", "lookalike-sender", "freemail", "dmarc-fail"].includes(f.id)) ? "high" : "low",
        }
      : a.sender,
  };
  return a;
}
