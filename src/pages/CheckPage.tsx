import { useEffect, useRef, useState } from "react";
import { analyze } from "../engine/analyze";
import type { Analysis } from "../engine/types";
import { checkWithAi } from "../lib/check";
import { useAiStatus } from "../lib/ai";
import { addHistory, useStore, useT } from "../state/store";
import { Result } from "../components/Result";
import { useRoute } from "../state/router";
import { WhyChaukas } from "../components/WhyChaukas";

export const EXAMPLES = [
  { label: "KYC link", sender: "9812345670", text: "Dear customer your SBI account will be blocked today. Update your PAN card KYC immediately at sbi-kyc-update.in" },
  { label: "Digital arrest", sender: "+92 301 2345678", text: "This is Mumbai Police cyber cell. A parcel in your name with drugs was seized by customs. You are under digital arrest. Do not tell your family and stay on the video call." },
  { label: "Bijli bill", sender: "8123456789", text: "Dear consumer, your electricity power will be disconnected tonight at 9.30 pm because your previous month bill was not updated. Please contact our officer 8123456789 immediately." },
  { label: "UPI refund", sender: "", text: "Sir your refund of Rs 1499 is ready. Scan this QR code and enter UPI PIN to receive the money in your account." },
  { label: "Real bank OTP", sender: "AD-HDFCBK-T", text: "482910 is your OTP for a payment of Rs 1,250 at Swiggy. Do not share this OTP with anyone. -HDFC Bank" },
];

export function CheckPage() {
  const t = useT();
  const { settings } = useStore();
  const ai = useAiStatus();
  const [text, setText] = useState("");
  const [sender, setSender] = useState("");
  const [result, setResult] = useState<{ a: Analysis; text: string; note: string } | null>(null);
  const [ocrMsg, setOcrMsg] = useState("");
  const run = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const { query } = useRoute();
  const qm = query.get("m");
  const qs = query.get("s") ?? "";

  // Opened from the scam library or history with a message to check.
  useEffect(() => {
    if (qm) {
      setText(qm);
      setSender(qs);
      check(qm, qs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qm, qs]);

  // Opened from the phone's Share menu (PWA share target) or a link with ?text=
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const shared = [q.get("title"), q.get("text"), q.get("url")].filter(Boolean).join(" ").trim();
    if (shared) {
      setText(shared);
      history.replaceState(null, "", location.pathname + location.hash);
      check(shared, "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function check(msg = text, from = sender) {
    const body = msg.trim();
    if (!body) return;
    const id = ++run.current;
    const base = analyze(body, from);
    const aiOn = settings.ai;
    setResult({
      a: base,
      text: body,
      note: aiOn ? t("Checked with red-flag rules. On-device AI is now comparing it with known scams…", "नियमों से जाँचा गया। अब AI इसे जानी-पहचानी ठगी से मिला रहा है…") : t("Checked with red-flag rules (AI is off in Settings).", "नियमों से जाँचा गया (AI सेटिंग में बंद है)।"),
    });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    let final = base;
    let note = "";
    if (aiOn) {
      const fused = await checkWithAi(body, from).catch(() => null);
      if (id !== run.current) return;
      if (fused?.semantic) {
        final = fused;
        const sim = Math.round(fused.semantic.similarity * 100);
        note =
          fused.semantic.type === "safe"
            ? t(`On-device AI: closest to genuine messages it knows (${sim}% similar).`, `AI: यह असली संदेशों जैसा है (${sim}% समान)।`)
            : t(`On-device AI: ${sim}% similar to a known scam: “${short(fused.semantic.example)}”`, `AI: एक जानी-पहचानी ठगी से ${sim}% मिलता है: “${short(fused.semantic.example)}”`);
      } else {
        note = t("Checked with red-flag rules only (the AI model isn't available right now).", "केवल नियमों से जाँचा गया (AI अभी उपलब्ध नहीं)।");
      }
      setResult({ a: final, text: body, note });
    }
    addHistory({ text: body, sender: from, verdict: final.verdict, risk: final.risk });
  }

  async function onImage(file: File) {
    setOcrMsg(t("Reading the screenshot…", "स्क्रीनशॉट पढ़ रहे हैं…"));
    try {
      const { ocr } = await import("../lib/ocr");
      const out = (await ocr(file, (m) => setOcrMsg(m))).replace(/\s+\n/g, "\n").trim();
      setText(out);
      setOcrMsg(out ? t("Text read from the screenshot. Check it, then press Check.", "स्क्रीनशॉट से टेक्स्ट पढ़ा गया। देखकर “जाँचें” दबाएँ।") : t("No text found in that image.", "चित्र में कोई टेक्स्ट नहीं मिला।"));
    } catch {
      setOcrMsg(t("Couldn't read the image. Please paste the text instead.", "चित्र नहीं पढ़ा जा सका। कृपया टेक्स्ट पेस्ट करें।"));
    }
  }

  async function paste() {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setText(clip);
    } catch {
      /* permission denied: user can long-press to paste */
    }
  }

  return (
    <div className="check">
      <header className="hero">
        <p className="kicker">{t("Scam hai ya sach?", "स्कैम है या सच?")}</p>
        <h1>
          {t("Is this message a scam?", "क्या यह संदेश ठगी है?")}
        </h1>
        <p>{t("Paste any SMS, WhatsApp message or UPI request. In seconds, Chaukas shows what's fake, explains why in English or Hindi, and tells you exactly what to do.", "कोई भी SMS, WhatsApp या UPI संदेश पेस्ट करें। चौकस कुछ ही सेकंड में बताता है क्या नकली है, क्यों, और अब क्या करना है।")}</p>
        <ul className="badges">
          <li>🔒 {t("Never uploaded", "कभी अपलोड नहीं")}</li>
          <li>🗣️ {t("English · हिन्दी · Hinglish", "हिन्दी · English · Hinglish")}</li>
          <li>📴 {t("Works offline", "ऑफ़लाइन भी")}</li>
          <li>₹0 {t("Free, no sign-up", "मुफ़्त, बिना साइन-अप")}</li>
        </ul>
      </header>

      <form
        className="card form"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <label htmlFor="msg">{t("Message", "संदेश")}</label>
        <textarea
          id="msg"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder={t("Paste the message here…", "संदेश यहाँ पेस्ट करें…")}
        />
        <div className="row tools">
          <button type="button" className="btn ghost" onClick={paste}>
            📋 {t("Paste", "पेस्ट")}
          </button>
          <label className="btn ghost file">
            🖼️ {t("Screenshot", "स्क्रीनशॉट")}
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onImage(e.target.files[0])} />
          </label>
          {text && (
            <button type="button" className="btn ghost" onClick={() => (setText(""), setResult(null))}>
              ✕ {t("Clear", "साफ़")}
            </button>
          )}
        </div>
        {ocrMsg && <p className="hint">{ocrMsg}</p>}
        <label htmlFor="sender">
          {t("Sender (optional)", "भेजने वाला (वैकल्पिक)")} <span className="muted">{t("number or name, e.g. AD-HDFCBK-S", "नंबर या नाम, जैसे AD-HDFCBK-S")}</span>
        </label>
        <input id="sender" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="98xxxxxx10 / VM-SBIBNK-S" />
        <button className="btn primary big" type="submit" disabled={!text.trim()}>
          {t("Check message", "संदेश जाँचें")}
        </button>
        {settings.ai && ai.state === "loading" && (
          <p className="hint">
            {t("Downloading the on-device AI model (once, about 23 MB)…", "AI मॉडल डाउनलोड हो रहा है (एक बार, लगभग 23 MB)…")}
            {ai.total > 0 && ` ${Math.round((ai.loaded / ai.total) * 100)}%`}
          </p>
        )}
      </form>

      <div className="examples">
        <span className="muted">{t("Try an example:", "उदाहरण आज़माएँ:")}</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            className="chip"
            onClick={() => {
              setText(ex.text);
              setSender(ex.sender);
              check(ex.text, ex.sender);
            }}
          >
            {ex.label}
          </button>
        ))}
      </div>

      <div ref={resultRef}>{result && <Result a={result.a} text={result.text} aiNote={result.note} />}</div>
      {!result && <WhyChaukas />}
    </div>
  );
}

function short(s: string) {
  return s.length > 70 ? s.slice(0, 68) + "…" : s;
}
