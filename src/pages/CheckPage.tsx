import { useEffect, useRef, useState } from "react";
import {
  PhoneCall,
  Camera,
  ChatText,
  ClipboardText as ClipboardPaste,
  EnvelopeSimple,
  LinkSimple,
  LockKey as Lock,
  Password,
  Phone,
  QrCode,
  ShieldCheckered as ShieldCheck,
  Translate as Languages,
  UserCircle as UserRound,
  WifiSlash as WifiOff,
  GlobeHemisphereWest,
  ImageSquare,
  X,
} from "@phosphor-icons/react";
import { runCheck, type CheckInput } from "../state/check";
import { useAiStatus } from "../lib/ai";
import { useStore, useT } from "../state/store";
import { Link, navigate, useRoute } from "../state/router";
import { Scan } from "../components/Scan";
import { Hero3D } from "../three/Hero3D";
import { PasswordPanel } from "../components/PasswordPanel";
import { EMAIL_EXAMPLES, EXAMPLES, PHONE_EXAMPLES, QR_EXAMPLES } from "../data/examples";
import { REGIONS } from "../engine/regions";
import type { PhoneContext } from "../engine/phone";

export type Mode = "message" | "email" | "link" | "qr" | "phone" | "password";
const MODES: Mode[] = ["message", "email", "link", "qr", "phone", "password"];

export function CheckPage({ onRegion }: { onRegion: () => void }) {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const ai = useAiStatus();
  const { query } = useRoute();
  const [mode, setMode] = useState<Mode>(() => (MODES.includes(query.get("k") as Mode) ? (query.get("k") as Mode) : "message"));
  const [text, setText] = useState("");
  const [sender, setSender] = useState("");
  const [showSender, setShowSender] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState("");
  const [qrContext, setQrContext] = useState<"public" | "message" | "unknown">("unknown");
  const [phoneContext, setPhoneContext] = useState<PhoneContext>("unknown");
  const [camera, setCamera] = useState(false);
  const started = useRef(false);
  const region = REGIONS[settings.region];

  async function start(input: CheckInput) {
    if (!input.text.trim()) return;
    setText(input.text);
    if (input.sender !== undefined) setSender(input.sender);
    await runCheck(input);
    setScanning(true);
  }

  // Opened from the Share menu (?text=), the library or history (#/?m=&k=).
  useEffect(() => {
    if (started.current) return;
    const q = new URLSearchParams(location.search);
    const shared = [q.get("title"), q.get("text"), q.get("url")].filter(Boolean).join(" ").trim();
    const m = query.get("m");
    if (shared || m) {
      started.current = true;
      if (shared) history.replaceState(null, "", location.pathname + location.hash);
      const k = (query.get("k") as Mode) ?? "message";
      setTimeout(() => void start({ kind: k === "password" ? "message" : k, text: shared || m!, sender: query.get("s") ?? "" }), 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pasteAndCheck() {
    if (text.trim()) return start({ kind: mode === "password" ? "message" : mode, text, sender, qrContext, phoneContext });
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) return start({ kind: mode === "password" ? "message" : mode, text: clip, sender, qrContext, phoneContext });
    } catch {
      /* clipboard blocked */
    }
    setMsg(t("Long-press the box and choose Paste, then press Check.", "बॉक्स को दबाकर रखें, पेस्ट चुनें, फिर जाँचें दबाएँ।"));
    document.getElementById("msg")?.focus();
  }

  async function onImage(file: File) {
    setMsg(t("Reading the screenshot…", "स्क्रीनशॉट पढ़ रहे हैं…"));
    try {
      const [{ ocr }, image] = await Promise.all([import("../lib/ocr"), toJpeg(file)]);
      const out = (await ocr(file, (m) => setMsg(m))).replace(/\s+\n/g, "\n").trim();
      if (out) {
        setMsg("");
        void start({ kind: "message", text: out, sender, image });
      } else setMsg(t("No text found in that picture. Paste the message instead.", "चित्र में टेक्स्ट नहीं मिला। संदेश पेस्ट करें।"));
    } catch {
      setMsg(t("Couldn't read the picture. Paste the message instead.", "चित्र नहीं पढ़ा जा सका। संदेश पेस्ट करें।"));
    }
  }

  async function onQrImage(file: File) {
    setMsg(t("Looking for a QR code…", "QR कोड खोज रहे हैं…"));
    try {
      const [{ decodeQrFile }, image] = await Promise.all([import("../lib/qrdecode"), toJpeg(file)]);
      const raw = await decodeQrFile(file);
      if (raw) {
        setMsg("");
        void start({ kind: "qr", text: raw, qrContext, image });
      } else setMsg(t("No QR code found. Try a sharper photo, closer to the code.", "कोई QR कोड नहीं मिला। कोड के पास से साफ़ फ़ोटो लें।"));
    } catch {
      setMsg(t("Couldn't read that picture.", "चित्र नहीं पढ़ा जा सका।"));
    }
  }

  const modeLabel: Record<Mode, [string, string]> = {
    message: [t("Message", "संदेश"), t("SMS, WhatsApp, DM", "SMS, WhatsApp")],
    email: [t("E-mail", "ईमेल"), t("Spoofed senders", "नकली भेजने वाले")],
    link: [t("Link", "लिंक"), t("Look-alike sites", "नकली साइटें")],
    qr: [t("QR code", "QR कोड"), t("Stickers, payments", "स्टिकर, भुगतान")],
    phone: [t("Phone number", "फ़ोन नंबर"), t("Calls, missed calls", "कॉल, मिस्ड कॉल")],
    password: [t("Password", "पासवर्ड"), t("Leaked? Strong?", "लीक? मज़बूत?")],
  };
  const modeIcon: Record<Mode, typeof ChatText> = { message: ChatText, email: EnvelopeSimple, link: LinkSimple, qr: QrCode, phone: Phone, password: Password };

  return (
    <div className="home">
      {scanning && <Scan onDone={() => (setScanning(false), navigate("/result"))} />}
      <section className="hero">
        <div className="hero-copy">
          <h1 className="display">{hi ? "कहीं यह चारा तो नहीं?" : "Is it bait?"}</h1>
          <p className="lede">
            {t(
              "Check a message, e-mail, link, QR code or phone number before you bite. Unbait shows what's fake, why, and exactly what to do.",
              "कोई संदेश, ईमेल, लिंक, QR कोड या फ़ोन नंबर फँसने से पहले जाँचें। Unbait बताएगा क्या नकली है, क्यों, और क्या करें।",
            )}
          </p>
          <button className="region-line" onClick={onRegion}>
            <GlobeHemisphereWest size={18} aria-hidden="true" />
            {t(`Checking with ${region.name} rules and helplines`, `${region.nameHi} के नियम और हेल्पलाइन`)} <span aria-hidden="true">{region.flag}</span>
            <span className="region-change">{t("Change", "बदलें")}</span>
          </button>
          <Link to="/call" className="call-cta">
            <PhoneCall size={22} weight="fill" aria-hidden="true" />
            <span>
              <strong>{t("On a call right now?", "अभी कॉल पर हैं?")}</strong> {t("Get live help while they talk", "बात करते समय तुरंत मदद लें")}
            </span>
          </Link>
        </div>
        <div className="hero-3d" aria-hidden="true">
          <Hero3D compact={typeof window !== "undefined" && innerWidth < 760} />
        </div>
      </section>

      <div className="modes" role="tablist" aria-label={t("What do you want to check?", "क्या जाँचना है?")}>
        {MODES.map((m) => {
          const I = modeIcon[m];
          return (
            <button
              key={m}
              role="tab"
              id={`mode-${m}`}
              aria-selected={mode === m}
              aria-controls="mode-panel"
              className={mode === m ? "on" : ""}
              onClick={() => {
                setMode(m);
                setText("");
                setMsg("");
              }}
            >
              <I size={22} weight={mode === m ? "fill" : "duotone"} aria-hidden="true" />
              <span>{modeLabel[m][0]}</span>
              <small>{modeLabel[m][1]}</small>
            </button>
          );
        })}
      </div>

      <div id="mode-panel" role="tabpanel" aria-labelledby={`mode-${mode}`} className="mode-panel" key={mode}>
        {mode === "password" ? (
          <PasswordPanel />
        ) : (
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              void pasteAndCheck();
            }}
          >
            {mode === "message" && (
              <>
                <label htmlFor="msg" className="sr-only">
                  {t("Message", "संदेश")}
                </label>
                <textarea id="msg" value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder={t("Paste the message here", "संदेश यहाँ पेस्ट करें")} />
                {showSender && (
                  <div className="sender-field">
                    <label htmlFor="sender">{t("Who sent it", "किसने भेजा")}</label>
                    <input id="sender" value={sender} onChange={(e) => setSender(e.target.value)} placeholder={settings.region === "IN" ? "98xxxxxx10 / AD-HDFCBK-S" : "+1 555 0123 / name@icloud.com / Unverified"} />
                  </div>
                )}
              </>
            )}
            {mode === "email" && (
              <>
                <label htmlFor="msg" className="field-label">
                  {t("Paste the e-mail", "ईमेल पेस्ट करें")}
                </label>
                <textarea id="msg" className="mono" value={text} onChange={(e) => setText(e.target.value)} rows={7} placeholder={t("From: …\nSubject: …\n\nPaste the whole e-mail. With its headers (“Show original”) Unbait can also check who really sent it.", "From: …\nSubject: …\n\nपूरा ईमेल पेस्ट करें।")} />
                <details className="howto-headers">
                  <summary>{t("How to copy the full e-mail with headers", "हेडर के साथ पूरा ईमेल कैसे कॉपी करें")}</summary>
                  <ul>
                    <li>
                      <strong>Gmail:</strong> {t("open the e-mail, ⋮ menu → Show original → Copy to clipboard.", "ईमेल खोलें, ⋮ → Show original → Copy to clipboard.")}
                    </li>
                    <li>
                      <strong>Outlook:</strong> {t("… menu → View → View message source (or Message details).", "… → View → View message source.")}
                    </li>
                    <li>
                      <strong>Apple Mail:</strong> {t("View → Message → Raw Source, then copy all.", "View → Message → Raw Source.")}
                    </li>
                    <li>{t("On a phone, copying the sender line, subject and text works too.", "फ़ोन पर भेजने वाले, विषय और टेक्स्ट को कॉपी करना भी चलेगा।")}</li>
                  </ul>
                </details>
              </>
            )}
            {mode === "link" && (
              <>
                <label htmlFor="msg" className="field-label">
                  {t("Paste the link", "लिंक पेस्ट करें")}
                </label>
                <input id="msg" className="big-input mono" type="text" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} placeholder="usps.com-trackwrd.top/update" />
                <p className="field-hint">
                  {settings.lookup === "never"
                    ? t("Checked on your device. Live lookup is off in Settings.", "डिवाइस पर जाँच। लाइव जाँच सेटिंग में बंद है।")
                    : t("Checked on your device, then looked up live: how old the site is, where it really goes, and whether it's a fake sign-in page. Only the link is sent.", "पहले डिवाइस पर, फिर लाइव: साइट कितनी पुरानी है, असल में कहाँ जाती है, और क्या यह नकली लॉगिन पेज है। सिर्फ़ लिंक भेजा जाता है।")}
                </p>
              </>
            )}
            {mode === "qr" && (
              <div className="qr-panel">
                <fieldset className="qr-where">
                  <legend>{t("Where did you find it?", "यह कहाँ मिला?")}</legend>
                  {(
                    [
                      ["message", t("Someone sent it to me", "किसी ने भेजा")],
                      ["public", t("Sticker, poster, meter or table", "स्टिकर, पोस्टर, मीटर या टेबल")],
                      ["unknown", t("Not sure", "पता नहीं")],
                    ] as const
                  ).map(([v, l]) => (
                    <label key={v} className={qrContext === v ? "on" : ""}>
                      <input type="radio" name="qrwhere" value={v} checked={qrContext === v} onChange={() => setQrContext(v)} />
                      {l}
                    </label>
                  ))}
                </fieldset>
                <div className="qr-actions">
                  <label className="btn primary big">
                    <ImageSquare size={22} weight="fill" aria-hidden="true" /> {t("Choose a photo or screenshot", "फ़ोटो या स्क्रीनशॉट चुनें")}
                    <input type="file" accept="image/*" hidden data-testid="qr-file" onChange={(e) => e.target.files?.[0] && onQrImage(e.target.files[0])} />
                  </label>
                  <button type="button" className="btn big" onClick={() => setCamera(true)}>
                    <Camera size={22} aria-hidden="true" /> {t("Scan with camera", "कैमरे से स्कैन")}
                  </button>
                </div>
                <details className="howto-headers">
                  <summary>{t("Or paste what the QR code says", "या QR में लिखा पेस्ट करें")}</summary>
                  <label htmlFor="msg" className="sr-only">
                    {t("QR code contents", "QR कोड का टेक्स्ट")}
                  </label>
                  <input id="msg" className="big-input mono" value={text} onChange={(e) => setText(e.target.value)} placeholder="upi://pay?pa=… / https://…" />
                </details>
                <p className="field-hint">{t("The picture is read on your device. Nothing is uploaded.", "चित्र आपके डिवाइस पर पढ़ा जाता है। कुछ अपलोड नहीं होता।")}</p>
              </div>
            )}
            {mode === "phone" && (
              <>
                <label htmlFor="msg" className="field-label">
                  {t("Phone number", "फ़ोन नंबर")}
                </label>
                <input id="msg" className="big-input" type="tel" inputMode="tel" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder={`+${region.callingCodes[0]} …`} />
                <label htmlFor="phonectx" className="field-label">
                  {t("What happened?", "क्या हुआ?")}
                </label>
                <select id="phonectx" className="big-input" value={phoneContext} onChange={(e) => setPhoneContext(e.target.value as PhoneContext)}>
                  <option value="unknown">{t("Not sure / just checking", "पता नहीं / बस जाँच")}</option>
                  <option value="says-bank">{t("They called and said they're my bank or a company", "कॉल पर बोले कि वे मेरा बैंक या कंपनी हैं")}</option>
                  <option value="says-government">{t("They said they're the police, tax office or government", "बोले कि वे पुलिस, टैक्स या सरकार हैं")}</option>
                  <option value="missed-call">{t("A missed call I didn't expect", "अनजान मिस्ड कॉल")}</option>
                  <option value="texted-me">{t("They texted me", "उन्होंने संदेश भेजा")}</option>
                </select>
              </>
            )}
            {mode !== "qr" && (
              <div className="composer-bar">
                {mode === "message" && (
                  <>
                    <button type="button" className="icon-btn" onClick={() => setShowSender((v) => !v)} aria-expanded={showSender}>
                      <UserRound size={24} aria-hidden="true" />
                      <span>{t("Sender", "भेजने वाला")}</span>
                    </button>
                    <label className="icon-btn">
                      <Camera size={24} aria-hidden="true" />
                      <span>{t("Screenshot", "स्क्रीनशॉट")}</span>
                      <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onImage(e.target.files[0])} />
                    </label>
                  </>
                )}
                <button className="go" type="submit">
                  {text.trim() ? <ShieldCheck size={24} weight="fill" aria-hidden="true" /> : <ClipboardPaste size={24} weight="fill" aria-hidden="true" />}
                  {text.trim()
                    ? { message: t("Check message", "संदेश जाँचें"), email: t("Check e-mail", "ईमेल जाँचें"), link: t("Check link", "लिंक जाँचें"), phone: t("Check number", "नंबर जाँचें") }[mode]
                    : t("Paste & check", "पेस्ट करके जाँचें")}
                </button>
              </div>
            )}
            {mode === "qr" && text.trim() && (
              <div className="composer-bar">
                <button className="go" type="submit">
                  <ShieldCheck size={24} weight="fill" aria-hidden="true" /> {t("Check QR code", "QR जाँचें")}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
      {msg && (
        <p className="hint" role="status">
          {msg}
        </p>
      )}
      {settings.ai && ai.state === "loading" && (mode === "message" || mode === "email") && (
        <p className="hint">
          {t("Getting the on-device AI ready (once, about 23 MB)", "AI तैयार हो रहा है (एक बार, लगभग 23 MB)")}
          {ai.total > 0 && ` ${Math.round((ai.loaded / ai.total) * 100)}%`}
        </p>
      )}

      {mode !== "password" && (
        <section className="tries" aria-label={t("Examples", "उदाहरण")}>
          <p>{t("Or try a real-looking one:", "या कोई उदाहरण आज़माएँ:")}</p>
          <div className="try-strip">
            {mode === "message" &&
              EXAMPLES[settings.region].map((ex) => (
                <button key={ex.label} className="try" onClick={() => start({ kind: "message", text: ex.text, sender: ex.sender })}>
                  <strong>{hi && ex.hi ? ex.hi : ex.label}</strong>
                  <span>{ex.text}</span>
                </button>
              ))}
            {mode === "email" &&
              EMAIL_EXAMPLES.map((ex) => (
                <button key={ex.label} className="try" onClick={() => start({ kind: "email", text: ex.text })}>
                  <strong>{ex.label}</strong>
                  <span>{ex.text.split("\n").find((l) => l.startsWith("From:"))}</span>
                </button>
              ))}
            {mode === "link" &&
              ["usps.com-trackwrd.top/update", "http://paypa1.com/signin", "bit.ly/3xKq9Pz", "https://www.irs.gov/refunds", "https://onlinesbi.sbi"].map((u) => (
                <button key={u} className="try" onClick={() => start({ kind: "link", text: u })}>
                  <strong className="mono">{u}</strong>
                </button>
              ))}
            {mode === "qr" &&
              QR_EXAMPLES.map((ex) => (
                <button key={ex.label} className="try" onClick={() => start({ kind: "qr", text: ex.text, qrContext: ex.context })}>
                  <strong>{hi && ex.hi ? ex.hi : ex.label}</strong>
                  <span className="mono">{ex.text}</span>
                </button>
              ))}
            {mode === "phone" &&
              PHONE_EXAMPLES.map((ex) => (
                <button key={ex.label} className="try" onClick={() => start({ kind: "phone", text: ex.text, phoneContext: ex.context })}>
                  <strong>{ex.label}</strong>
                  <span>{ex.text}</span>
                </button>
              ))}
          </div>
        </section>
      )}

      <ul className="proof">
        <li>
          <Lock size={22} aria-hidden="true" /> {t("Checked on your device. Messages are never uploaded.", "आपके डिवाइस पर जाँच। संदेश कभी अपलोड नहीं होते।")}
        </li>
        <li>
          <Languages size={22} aria-hidden="true" /> {t("Reads English, Hindi, Spanish, French, German, Portuguese and Arabic red flags.", "English, हिन्दी, Hinglish और कई भाषाएँ समझता है।")}
        </li>
        <li>
          <WifiOff size={22} aria-hidden="true" /> {t("Free, no sign-up, works offline.", "मुफ़्त, बिना साइन-अप, ऑफ़लाइन भी।")}
        </li>
      </ul>
      <p className="more-links">
        <Link to="/why">{t("Why Unbait is different", "Unbait अलग क्यों है")}</Link>
        <Link to="/family">{t("Set it up for a parent", "माता-पिता के लिए सेट करें")}</Link>
        <Link to="/feed">{t("Scams people are getting", "लोगों को आ रही ठगियाँ")}</Link>
        <Link to="/extension">{t("Get the browser extension", "ब्राउज़र एक्सटेंशन लें")}</Link>
      </p>
      {camera && (
        <CameraScan
          onClose={() => setCamera(false)}
          onFound={(raw) => {
            setCamera(false);
            void start({ kind: "qr", text: raw, qrContext });
          }}
        />
      )}
    </div>
  );
}

/** Shrink a picture to a small JPEG kept in memory for the evidence pack. */
async function toJpeg(file: File): Promise<string | undefined> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.78);
  } catch {
    return undefined;
  }
}

/** Live camera scanning, on the device. */
function CameraScan({ onClose, onFound }: { onClose: () => void; onFound: (raw: string) => void }) {
  const t = useT();
  const video = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState("");
  const found = useRef(onFound);
  useEffect(() => {
    found.current = onFound;
  });
  const noCamera = t("The camera isn't available. Choose a photo instead.", "कैमरा उपलब्ध नहीं। फ़ोटो चुनें।");
  const noCameraRef = useRef(noCamera);
  useEffect(() => {
    let stream: MediaStream | null = null;
    let stop = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const { decodeQrVideo } = await import("../lib/qrdecode");
        const tick = async () => {
          if (stop || !video.current) return;
          const raw = await decodeQrVideo(video.current).catch(() => null);
          if (raw) return found.current(raw);
          setTimeout(tick, 250);
        };
        void tick();
      } catch {
        setErr(noCameraRef.current);
      }
    })();
    return () => {
      stop = true;
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet camera-sheet" role="dialog" aria-modal="true" aria-label={t("Scan a QR code", "QR कोड स्कैन करें")} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{t("Point at the QR code", "QR कोड की ओर कैमरा करें")}</h2>
          <button className="pill-btn round" onClick={onClose} aria-label={t("Close", "बंद करें")}>
            <X size={20} weight="bold" />
          </button>
        </div>
        {err ? <p className="hint">{err}</p> : <video ref={video} className="camera-view" playsInline muted />}
        <p className="muted small">{t("Unbait reads the code without opening it.", "Unbait कोड को बिना खोले पढ़ता है।")}</p>
      </div>
    </div>
  );
}
