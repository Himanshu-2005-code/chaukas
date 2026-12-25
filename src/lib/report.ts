import type { Analysis } from "../engine/types";
import { REGIONS } from "../engine/regions";

export interface Incident {
  when: string;
  channel: string;
  claimed: string;
  lost: string;
  currency: string;
  method: string;
  reference: string;
  notes: string;
}

export const EMPTY_INCIDENT: Incident = { when: "", channel: "", claimed: "", lost: "", currency: "", method: "", reference: "", notes: "" };

export async function sha256(text: string): Promise<string> {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
}

const VERDICT = { scam: "Likely a scam", careful: "Suspicious: be careful", safe: "No red flags found" } as const;

/** The report as plain text, for pasting into a police or bank form. */
export async function reportText(a: Analysis, message: string, sender: string, inc: Incident): Promise<string> {
  const r = REGIONS[a.region];
  const hash = await sha256(message);
  const L: string[] = [];
  L.push("SCAM EVIDENCE REPORT", `Prepared ${new Date().toLocaleString()} with Unbait (unbait-app.vercel.app)`, `Region: ${r.name}`, "");
  L.push("WHAT HAPPENED");
  if (inc.when) L.push(`When: ${inc.when}`);
  if (inc.channel) L.push(`How they contacted me: ${inc.channel}`);
  if (inc.claimed) L.push(`They said they were: ${inc.claimed}`);
  if (inc.lost) L.push(`Money lost: ${inc.currency} ${inc.lost}`.trim());
  if (inc.method) L.push(`Paid by: ${inc.method}`);
  if (inc.reference) L.push(`Transaction reference: ${inc.reference}`);
  if (inc.notes) L.push(`Notes: ${inc.notes}`);
  L.push("", "THE MESSAGE");
  if (sender) L.push(`From: ${sender}`);
  if (a.email) {
    L.push(`From address: ${a.email.fromAddress}`);
    if (a.email.replyTo) L.push(`Reply-To: ${a.email.replyTo}`);
    if (a.email.subject) L.push(`Subject: ${a.email.subject}`);
    L.push(`Sender checks: SPF ${a.email.auth.spf || "n/a"}, DKIM ${a.email.auth.dkim || "n/a"}, DMARC ${a.email.auth.dmarc || "n/a"}`);
  }
  if (a.phone) L.push(`Phone number: ${a.phone.e164 || a.phone.input} (${a.phone.countryName}, ${a.phone.type})`);
  if (a.qr) L.push(`QR code content: ${a.qr.raw}`);
  L.push(message, `SHA-256 of the message text: ${hash}`, "");
  L.push(`ASSESSMENT: ${VERDICT[a.verdict]} (risk ${a.risk}/100)`);
  for (const f of a.flags) L.push(`- ${f.title}: ${f.why}`);
  if (a.links.length) {
    L.push("", "LINKS");
    for (const l of a.links) L.push(`- ${l.url} [${l.risk}] ${l.reasons.join(" ")}`);
  }
  if (a.lookup) {
    const k = a.lookup;
    L.push("", "LIVE LINK LOOKUP");
    L.push(`Domain: ${k.domain}${k.registered ? `, registered ${k.registered.slice(0, 10)}` : ""}${k.registrar ? ` via ${k.registrar}` : ""}`);
    if (k.hops.length > 1) L.push(`Redirects: ${k.hops.map((h) => `${h.url} (${h.status})`).join(" -> ")}`);
    L.push(`Final page: ${k.finalUrl}${k.title ? ` "${k.title}"` : ""}${k.asksPassword ? " (asks for a password)" : ""}`);
  }
  L.push("", `WHERE TO REPORT (${r.name})`);
  for (const s of [...r.lost, ...r.notLost]) L.push(`- ${s.en}${s.url && !s.en.includes(s.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) ? ` ${s.url}` : ""}`);
  L.push("", "This assessment is automated guidance, not legal proof. Keep the original messages and screenshots.");
  return L.join("\n");
}

/** Latin-1 only: the built-in PDF fonts can't draw other scripts. */
function latin(s: string): string {
  return s
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/₹/g, "Rs ")
    .replace(/[^\t\n\r\u0020-\u00ff]/g, "?");
}

/** A tidy PDF evidence pack to attach to a police report or send to the bank. */
export async function reportPdf(a: Analysis, message: string, sender: string, inc: Incident, screenshot?: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = M;
  const r = REGIONS[a.region];
  const color = { scam: [200, 16, 46], careful: [161, 92, 0], safe: [23, 115, 74] }[a.verdict] as [number, number, number];

  const need = (h: number) => {
    if (y + h > H - M) {
      doc.addPage();
      y = M;
    }
  };
  const text = (s: string, size = 10.5, bold = false, gap = 4, rgb: [number, number, number] = [20, 33, 61]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...rgb);
    const lines = doc.splitTextToSize(latin(s), W - 2 * M) as string[];
    for (const ln of lines) {
      need(size * 1.35);
      doc.text(ln, M, y + size);
      y += size * 1.35;
    }
    y += gap;
  };
  const heading = (s: string) => {
    y += 8;
    need(30);
    doc.setDrawColor(212, 217, 230);
    doc.line(M, y, W - M, y);
    y += 10;
    text(s, 12.5, true, 6);
  };
  const row = (k: string, v: string) => v && text(`${k}: ${v}`, 10.5, false, 2);

  // Header band
  doc.setFillColor(...color);
  doc.rect(0, 0, W, 92, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Scam evidence report", M, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(latin(`${VERDICT[a.verdict]} · risk ${a.risk}/100 · ${r.name} · prepared ${new Date().toLocaleString()}`), M, 70);
  y = 120;

  heading("What happened");
  row("When", inc.when);
  row("How they contacted me", inc.channel);
  row("They said they were", inc.claimed);
  row("Money lost", inc.lost ? `${inc.currency} ${inc.lost}`.trim() : "");
  row("Paid by", inc.method);
  row("Transaction reference", inc.reference);
  row("Notes", inc.notes);
  if (!inc.when && !inc.channel && !inc.lost && !inc.notes) text("(Not filled in.)", 10, false, 2, [90, 100, 120]);

  heading("The message");
  row("From", sender);
  if (a.email) {
    row("From address", a.email.fromAddress);
    row("Reply-To", a.email.replyTo);
    row("Subject", a.email.subject);
    row("Sender checks", `SPF ${a.email.auth.spf || "n/a"}, DKIM ${a.email.auth.dkim || "n/a"}, DMARC ${a.email.auth.dmarc || "n/a"}`);
    if (a.email.attachments.length) row("Attachments", a.email.attachments.join(", "));
  }
  if (a.phone) row("Phone number", `${a.phone.e164 || a.phone.input} (${a.phone.countryName}, ${a.phone.type})`);
  if (a.qr) row("QR code content", a.qr.raw);
  const nonLatin = /[^\t\n\r\u0020-\u00ff“”‘’–—…₹]/.test(message);
  doc.setFillColor(244, 246, 250);
  const msgLines = doc.splitTextToSize(latin(message.slice(0, 3000)), W - 2 * M - 20) as string[];
  const boxH = Math.min(msgLines.length, 40) * 14 + 16;
  need(boxH + 8);
  doc.rect(M, y, W - 2 * M, boxH, "F");
  doc.setFont("courier", "normal");
  doc.setFontSize(10);
  doc.setTextColor(20, 33, 61);
  msgLines.slice(0, 40).forEach((ln, i) => doc.text(ln, M + 10, y + 18 + i * 14));
  y += boxH + 8;
  if (nonLatin) text("Some characters in other scripts can't be shown in this PDF. The text copy (Copy report text) keeps them exactly.", 9, false, 2, [90, 100, 120]);
  text(`Fingerprint (SHA-256 of the message text): ${await sha256(message)}`, 8.5, false, 2, [90, 100, 120]);

  if (screenshot) {
    try {
      const img = new Image();
      img.src = screenshot;
      await img.decode();
      const maxW = W - 2 * M;
      const w = Math.min(maxW, img.width);
      const h = (img.height / img.width) * w;
      const hh = Math.min(h, 420);
      const ww = (hh / h) * w;
      need(hh + 20);
      doc.addImage(screenshot, "JPEG", M, y, ww, hh);
      y += hh + 12;
    } catch {
      /* skip the picture */
    }
  }

  heading(`Assessment: ${VERDICT[a.verdict]} (risk ${a.risk}/100)`);
  if (!a.flags.length) text("No red flags were found.");
  for (const f of a.flags) {
    text(`• ${f.title}`, 10.5, true, 0);
    text(f.why, 10, false, 6, [74, 85, 116]);
  }
  if (a.links.length) {
    heading("Links");
    for (const l of a.links) text(`• ${l.url} — ${l.risk === "high" ? "dangerous" : l.risk === "medium" ? "suspicious" : "no known problem"}. ${l.reasons.join(" ")}`, 10);
  }
  if (a.lookup) {
    const k = a.lookup;
    heading("Live link lookup");
    row("Domain", `${k.domain}${k.registered ? `, registered ${k.registered.slice(0, 10)}${k.ageDays !== null ? ` (${k.ageDays} days ago)` : ""}` : ""}`);
    row("Registrar", k.registrar ?? "");
    if (k.hops.length > 1) row("Redirects", k.hops.map((h) => `${h.url} (${h.status})`).join(" -> "));
    row("Final page", `${k.finalUrl}${k.title ? ` "${k.title}"` : ""}${k.asksPassword ? " (asks for a password)" : ""}`);
  }

  heading(`Where to report in ${r.name}`);
  for (const s of [...r.lost, ...r.notLost]) text(`• ${s.en}${s.url && !/^mailto:/.test(s.url) ? `  ${s.url}` : ""}`, 10);

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 128, 150);
    doc.text(`Made with Unbait (unbait-app.vercel.app). Automated guidance, not legal proof. Page ${i} of ${pages}`, M, H - 24);
  }
  return doc.output("blob");
}
