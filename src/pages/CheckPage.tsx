import { useEffect, useRef, useState } from "react";
import { Camera, ClipboardText as ClipboardPaste, LockKey as Lock, Translate as Languages, WifiSlash as WifiOff, UserCircle as UserRound, ShieldCheckered as ShieldCheck } from "@phosphor-icons/react";
import { runCheck } from "../state/check";
import { useAiStatus } from "../lib/ai";
import { useStore, useT } from "../state/store";
import { Link, navigate, useRoute } from "../state/router";
import { Scan } from "../components/Scan";

export const EXAMPLES = [
  { label: "KYC link", hi: "KYC लिंक", sender: "9812345670", text: "Dear customer your SBI account will be blocked today. Update your PAN card KYC immediately at sbi-kyc-update.in" },
  { label: "Digital arrest", hi: "डिजिटल अरेस्ट", sender: "+92 301 2345678", text: "This is Mumbai Police cyber cell. A parcel in your name with drugs was seized by customs. You are under digital arrest. Do not tell your family and stay on the video call." },
  { label: "Bijli bill", hi: "बिजली बिल", sender: "8123456789", text: "Dear consumer, your electricity power will be disconnected tonight at 9.30 pm because your previous month bill was not updated. Please contact our officer 8123456789 immediately." },
  { label: "UPI refund", hi: "UPI रिफ़ंड", sender: "", text: "Sir your refund of Rs 1499 is ready. Scan this QR code and enter UPI PIN to receive the money in your account." },
  { label: "Real bank OTP", hi: "असली बैंक OTP", sender: "AD-HDFCBK-T", text: "482910 is your OTP for a payment of Rs 1,250 at Swiggy. Do not share this OTP with anyone. -HDFC Bank" },
];

export function CheckPage() {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const ai = useAiStatus();
  const [text, setText] = useState("");
  const [sender, setSender] = useState("");
  const [showSender, setShowSender] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState("");
  const { query } = useRoute();
  const started = useRef(false);

  function start(body = text, from = sender) {
    if (!body.trim()) return;
    setText(body);
    setSender(from);
    runCheck(body, from);
    setScanning(true);
  }

  // Opened from the Share menu (?text=), the library or history (#/?m=).
  useEffect(() => {
    if (started.current) return;
    const q = new URLSearchParams(location.search);
    const shared = [q.get("title"), q.get("text"), q.get("url")].filter(Boolean).join(" ").trim();
    const m = query.get("m");
    if (shared || m) {
      started.current = true;
      if (shared) history.replaceState(null, "", location.pathname + location.hash);
      start(shared || m!, query.get("s") ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pasteAndCheck() {
    if (text.trim()) return start();
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) return start(clip, sender);
    } catch {
      /* clipboard blocked */
    }
    setMsg(t("Long-press the box and choose Paste, then press Check.", "बॉक्स को दबाकर रखें, पेस्ट चुनें, फिर जाँचें दबाएँ।"));
    document.getElementById("msg")?.focus();
  }

  async function onImage(file: File) {
    setMsg(t("Reading the screenshot…", "स्क्रीनशॉट पढ़ रहे हैं…"));
    try {
      const { ocr } = await import("../lib/ocr");
      const out = (await ocr(file, (m) => setMsg(m))).replace(/\s+\n/g, "\n").trim();
      if (out) {
        setMsg("");
        start(out, sender);
      } else setMsg(t("No text found in that picture. Paste the message instead.", "चित्र में टेक्स्ट नहीं मिला। संदेश पेस्ट करें।"));
    } catch {
      setMsg(t("Couldn't read the picture. Paste the message instead.", "चित्र नहीं पढ़ा जा सका। संदेश पेस्ट करें।"));
    }
  }

  return (
    <div className="home">
      {scanning && <Scan onDone={() => (setScanning(false), navigate("/result"))} />}
      <h1 className="display">
        {hi ? (
          <>
            स्कैम है
            <br />
            या सच?
          </>
        ) : (
          <>
            Scam hai
            <br />
            ya sach?
          </>
        )}
      </h1>
      <p className="lede">{t("Paste any SMS, WhatsApp or UPI message. Chaukas shows what's fake and what to do, in seconds.", "कोई भी SMS, WhatsApp या UPI संदेश पेस्ट करें। चौकस सेकंडों में बताएगा क्या नकली है और क्या करें।")}</p>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          pasteAndCheck();
        }}
      >
        <label htmlFor="msg" className="sr-only">
          {t("Message", "संदेश")}
        </label>
        <textarea id="msg" value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder={t("Paste the message here", "संदेश यहाँ पेस्ट करें")} />
        {showSender && (
          <div className="sender-field">
            <label htmlFor="sender">{t("Who sent it", "किसने भेजा")}</label>
            <input id="sender" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="98xxxxxx10 / AD-HDFCBK-S" />
          </div>
        )}
        <div className="composer-bar">
          <button type="button" className="icon-btn" onClick={() => setShowSender((v) => !v)} aria-expanded={showSender}>
            <UserRound size={24} aria-hidden="true" />
            <span>{t("Sender", "भेजने वाला")}</span>
          </button>
          <label className="icon-btn">
            <Camera size={24} aria-hidden="true" />
            <span>{t("Screenshot", "स्क्रीनशॉट")}</span>
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onImage(e.target.files[0])} />
          </label>
          <button className="go" type="submit">
            {text.trim() ? <ShieldCheck size={24} weight="fill" aria-hidden="true" /> : <ClipboardPaste size={24} weight="fill" aria-hidden="true" />}
            {text.trim() ? t("Check message", "संदेश जाँचें") : t("Paste & check", "पेस्ट करके जाँचें")}
          </button>
        </div>
      </form>
      {msg && <p className="hint">{msg}</p>}
      {settings.ai && ai.state === "loading" && (
        <p className="hint">
          {t("Getting the on-device AI ready (once, about 23 MB)", "AI तैयार हो रहा है (एक बार, लगभग 23 MB)")}
          {ai.total > 0 && ` ${Math.round((ai.loaded / ai.total) * 100)}%`}
        </p>
      )}

      <section className="tries" aria-label={t("Examples", "उदाहरण")}>
        <p>{t("Or try a real-looking one:", "या कोई उदाहरण आज़माएँ:")}</p>
        <div className="try-strip">
          {EXAMPLES.map((ex) => (
            <button key={ex.label} className="try" onClick={() => start(ex.text, ex.sender)}>
              <strong>{hi ? ex.hi : ex.label}</strong>
              <span>{ex.text}</span>
            </button>
          ))}
        </div>
      </section>

      <ul className="proof">
        <li>
          <Lock size={22} aria-hidden="true" /> {t("Checked on your phone. The message is never uploaded.", "आपके फ़ोन पर जाँच। संदेश कभी अपलोड नहीं होता।")}
        </li>
        <li>
          <Languages size={22} aria-hidden="true" /> {t("Understands English, Hindi and Hinglish.", "English, हिन्दी और Hinglish समझता है।")}
        </li>
        <li>
          <WifiOff size={22} aria-hidden="true" /> {t("Free, no sign-up, works offline.", "मुफ़्त, बिना साइन-अप, ऑफ़लाइन भी।")}
        </li>
      </ul>
      <p className="more-links">
        <Link to="/why">{t("Why Chaukas is different", "चौकस अलग क्यों है")}</Link>
        <Link to="/family">{t("Set it up for your parents", "माता-पिता के लिए सेट करें")}</Link>
      </p>
    </div>
  );
}
