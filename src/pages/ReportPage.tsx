import { useEffect, useState } from "react";
import { ArrowLeft, Copy, FilePdf, ShareNetwork } from "@phosphor-icons/react";
import { useCheck } from "../state/check";
import { useStore, useT } from "../state/store";
import { navigate } from "../state/router";
import { REGIONS } from "../engine/regions";
import { Steps } from "./ResultPage";
import { EMPTY_INCIDENT, reportPdf, reportText, type Incident } from "../lib/report";

const CURRENCY: Record<string, string> = { IN: "INR", US: "USD", GB: "GBP", EU: "EUR", CA: "CAD", AU: "AUD", SG: "SGD", AE: "AED" };

/** Evidence pack: what happened, the message, the red flags and where to report, as a PDF or text. */
export function ReportPage() {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const { a, text, sender, image } = useCheck();
  const [inc, setInc] = useState<Incident>(() => ({ ...EMPTY_INCIDENT, currency: CURRENCY[settings.region] ?? "", when: new Date().toLocaleString() }));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!a) navigate("/");
  }, [a]);
  if (!a) return null;
  const r = REGIONS[a.region];
  const set = (k: keyof Incident) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setInc({ ...inc, [k]: e.target.value });

  async function pdf() {
    setBusy(true);
    try {
      const blob = await reportPdf(a!, text, sender, inc, image);
      const file = new File([blob], "unbait-evidence-report.pdf", { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const el = document.createElement("a");
      el.href = url;
      el.download = file.name;
      el.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      setNote(t("PDF saved. Attach it to your report, or show it at the bank or police station.", "PDF सेव हुई। इसे शिकायत के साथ लगाएँ या बैंक/पुलिस को दिखाएँ।"));
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    const blob = await reportPdf(a!, text, sender, inc, image);
    const file = new File([blob], "unbait-evidence-report.pdf", { type: "application/pdf" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Scam evidence report" });
        return;
      } catch {
        /* cancelled */
      }
    }
    await pdf();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(await reportText(a!, text, sender, inc));
      setNote(t("Copied. Paste it into the police or bank form.", "कॉपी हुआ। पुलिस या बैंक के फ़ॉर्म में पेस्ट करें।"));
    } catch {
      setNote(t("Couldn't copy. Use the PDF instead.", "कॉपी नहीं हुआ। PDF इस्तेमाल करें।"));
    }
  }

  return (
    <div className="page report-page">
      <button className="back" onClick={() => navigate("/result")}>
        <ArrowLeft size={20} weight="bold" aria-hidden="true" /> {t("Back to the result", "परिणाम पर वापस")}
      </button>
      <h1>{t("Evidence report", "सबूत रिपोर्ट")}</h1>
      <p className="lead">
        {t(
          "Police and banks act faster with the facts in one place. Fill in what you know, then save the PDF or copy the text into their form. Nothing leaves your device until you send it.",
          "सारी जानकारी एक जगह हो तो पुलिस और बैंक जल्दी कदम उठाते हैं। जो पता है भरें, फिर PDF सेव करें। भेजने तक कुछ भी आपके डिवाइस से बाहर नहीं जाता।",
        )}
      </p>
      <form className="card report-form" onSubmit={(e) => (e.preventDefault(), void pdf())}>
        <label>
          {t("When did it happen?", "कब हुआ?")}
          <input value={inc.when} onChange={set("when")} />
        </label>
        <label>
          {t("How did they contact you?", "उन्होंने कैसे संपर्क किया?")}
          <select value={inc.channel} onChange={set("channel")}>
            <option value="">—</option>
            {["Text message (SMS)", "WhatsApp", "Phone call", "E-mail", "Social media", "Website or app", "QR code", "In person"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          {t("Who did they say they were?", "उन्होंने खुद को कौन बताया?")}
          <input value={inc.claimed} onChange={set("claimed")} placeholder={t("e.g. my bank, the post office, police", "जैसे मेरा बैंक, डाक विभाग, पुलिस")} />
        </label>
        <div className="row2">
          <label>
            {t("Money lost", "कितने पैसे गए")}
            <input value={inc.lost} onChange={set("lost")} inputMode="decimal" placeholder="0" />
          </label>
          <label>
            {t("Currency", "मुद्रा")}
            <input value={inc.currency} onChange={set("currency")} />
          </label>
        </div>
        <label>
          {t("How did you pay?", "भुगतान कैसे किया?")}
          <input value={inc.method} onChange={set("method")} placeholder={t("card, bank transfer, UPI, gift card, crypto…", "कार्ड, बैंक ट्रांसफ़र, UPI, गिफ़्ट कार्ड…")} />
        </label>
        <label>
          {t("Transaction reference", "ट्रांज़ैक्शन नंबर")}
          <input value={inc.reference} onChange={set("reference")} />
        </label>
        <label>
          {t("Anything else", "और कुछ")}
          <textarea rows={3} value={inc.notes} onChange={set("notes")} />
        </label>
        <div className="report-actions">
          <button className="btn primary big" type="submit" disabled={busy}>
            <FilePdf size={22} weight="fill" aria-hidden="true" /> {busy ? t("Making the PDF…", "PDF बन रही है…") : t("Save PDF", "PDF सेव करें")}
          </button>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <button className="btn big" type="button" onClick={() => void share()}>
              <ShareNetwork size={22} aria-hidden="true" /> {t("Share", "शेयर")}
            </button>
          )}
          <button className="btn big" type="button" onClick={() => void copy()}>
            <Copy size={22} aria-hidden="true" /> {t("Copy report text", "रिपोर्ट टेक्स्ट कॉपी करें")}
          </button>
        </div>
        {note && (
          <p className="hint" role="status">
            {note}
          </p>
        )}
      </form>
      <h2>
        <span aria-hidden="true">{r.flag}</span> {t(`Where to report in ${r.name}`, `${r.nameHi} में कहाँ शिकायत करें`)}
      </h2>
      <Steps steps={[...r.lost, ...r.notLost]} hi={hi} />
      <p className="muted small">{t("The report includes the message, a fingerprint (SHA-256) of its text, every red flag, any live link lookup and your screenshot if you used one.", "रिपोर्ट में संदेश, उसका फ़िंगरप्रिंट, सारे संकेत और स्क्रीनशॉट होते हैं।")}</p>
    </div>
  );
}
