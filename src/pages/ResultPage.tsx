import { useEffect, useState } from "react";
import { ArrowLeft, SpeakerHigh as Volume2, Stop as Square, ImageSquare as ImageDown, UsersThree as Users, Phone, ArrowSquareOut as ExternalLink, LinkSimple as Link2, UserCircle as UserRound, Sparkle as Sparkles, CheckCircle as CheckCircle2 } from "@phosphor-icons/react";
import { ScamIcon } from "../components/ScamIcon";
import { SCAMS } from "../data/scams";
import { useCheck } from "../state/check";
import { useStore, useT } from "../state/store";
import { Link, navigate } from "../state/router";
import { Highlighted } from "../components/Highlighted";
import { Stamp } from "../components/Stamp";
import { buildWarning } from "../components/warning";
import { canSpeak, speak, spokenText, stopSpeaking } from "../lib/speak";
import { drawCard } from "../lib/card";

type Tab = "why" | "todo" | "details";

export function ResultPage() {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const { a, text, ai, id } = useCheck();
  const [tab, setTab] = useState<Tab>("why");
  const [lost, setLost] = useState<boolean | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (!a) navigate("/");
  }, [a]);
  if (!a) return null;

  const info = a.type ? SCAMS.find((s) => s.type === a.type) : undefined;
  const headline = {
    scam: t("This is likely a scam", "यह ठगी लगती है"),
    careful: t("Be careful with this one", "इसमें सावधान रहें"),
    safe: t("No red flags found", "कोई ख़तरे का संकेत नहीं"),
  }[a.verdict];
  const advice = {
    scam: t("Don't reply, click, pay or share any code.", "जवाब न दें, लिंक न खोलें, पैसे या कोड न दें।"),
    careful: t("Check with the real company before you do anything.", "कुछ करने से पहले असली कंपनी से पूछें।"),
    safe: t("It reads like an ordinary message. Still, never share an OTP or PIN.", "यह सामान्य संदेश लगता है। फिर भी OTP या PIN कभी न बताएँ।"),
  }[a.verdict];
  const aiLine =
    ai.kind === "pending"
      ? t("On-device AI is double-checking…", "AI दोबारा जाँच रहा है…")
      : ai.kind === "match"
        ? ai.safe
          ? t(`AI: reads like genuine messages (${Math.round(ai.similarity * 100)}% match)`, `AI: असली संदेशों जैसा (${Math.round(ai.similarity * 100)}% मेल)`)
          : t(`AI: ${Math.round(ai.similarity * 100)}% match with a known scam`, `AI: जानी-पहचानी ठगी से ${Math.round(ai.similarity * 100)}% मेल`)
        : ai.kind === "off"
          ? t("Checked with red-flag rules (AI is off)", "नियमों से जाँचा (AI बंद है)")
          : t("Checked with red-flag rules (AI not available)", "नियमों से जाँचा (AI उपलब्ध नहीं)");

  const readAloud = () => {
    if (speaking) return (stopSpeaking(), setSpeaking(false));
    setSpeaking(true);
    speak(spokenText(a, hi), hi, () => setSpeaking(false));
  };
  const sharePicture = async () => {
    const blob = await drawCard(a, text, info ? (hi ? info.nameHi : info.name) : undefined, hi);
    if (!blob) return;
    const file = new File([blob], "chaukas-scam-alert.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Scam alert" });
        return;
      } catch {
        /* cancelled */
      }
    }
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = "chaukas-scam-alert.png";
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setNote(t("Picture saved. Send it to your family group.", "चित्र सेव हुआ। परिवार ग्रुप में भेजें।"));
  };
  const warnFamily = async () => {
    const msg = buildWarning(a, info?.name, info?.nameHi);
    if (navigator.share) {
      try {
        await navigator.share({ text: msg });
        return;
      } catch {
        /* cancelled */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  return (
    <div className={`result-page v-${a.verdict}`} data-testid="result" key={id}>
      <header className="verdict-band">
        <button className="back" onClick={() => navigate("/")}>
          <ArrowLeft size={20} weight="bold" aria-hidden="true" /> {t("Check another", "दूसरा जाँचें")}
        </button>
        <div className="verdict-row">
          <Stamp verdict={a.verdict} lang={settings.lang} />
          <div className="risk" aria-label={`Risk ${a.risk} out of 100`}>
            <span className="risk-num" data-testid="risk">
              {a.risk}
            </span>
            <span className="risk-of">/100 {t("risk", "जोखिम")}</span>
          </div>
        </div>
        <h1 data-testid="verdict">{headline}</h1>
        <p className="advice">{advice}</p>
        {info && (
          <p className="kind">
            <ScamIcon type={info.type} size={22} /> {t("Looks like", "प्रकार")}: <Link to={`/library/${info.type}`}>{hi ? info.nameHi : info.name}</Link>
          </p>
        )}
        <p className="ai-line">
          <Sparkles size={14} aria-hidden="true" /> {aiLine}
        </p>
      </header>

      <div className="tabs-seg" role="tablist" aria-label={t("Result sections", "परिणाम")}>
        {(
          [
            ["why", t("Why", "क्यों")],
            ["todo", t("What to do", "क्या करें")],
            ["details", t("Details", "विवरण")],
          ] as Array<[Tab, string]>
        ).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="tab-body" role="tabpanel">
        {tab === "why" && (
          <>
            <Highlighted text={text} flags={a.flags} />
            {a.flags.length > 0 ? (
              <ul className="flag-list">
                {a.flags.map((f) => (
                  <li key={f.id} className={f.weight >= 0.7 ? "strong" : f.weight >= 0.45 ? "mid" : "weak"}>
                    <strong>{hi ? f.titleHi : f.title}</strong>
                    <p>{hi ? f.whyHi : f.why}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="calm-note">
                <CheckCircle2 size={18} aria-hidden="true" /> {t("No request for a code, money, an app or a click, and nothing threatening.", "कोई कोड, पैसा, ऐप या क्लिक नहीं माँगा गया, और कोई धमकी नहीं।")}
              </p>
            )}
            {a.safeSignals.length > 0 && (
              <ul className="safe-list">
                {a.safeSignals.map((s) => (
                  <li key={s}>
                    <CheckCircle2 size={16} aria-hidden="true" /> {s}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === "todo" && (
          <div className="todo">
            <p className="q">{t("Did you already lose money or share a code?", "क्या आपने पैसे गँवाए या कोई कोड बता दिया?")}</p>
            <div className="yesno">
              <button className={lost === true ? "on" : ""} onClick={() => setLost(true)}>
                {t("Yes", "हाँ")}
              </button>
              <button className={lost === false ? "on" : ""} onClick={() => setLost(false)}>
                {t("No", "नहीं")}
              </button>
            </div>
            {lost === true && (
              <div className="urgent-call">
                <a className="call" href="tel:1930">
                  <Phone size={24} weight="fill" aria-hidden="true" /> {t("Call 1930 now", "अभी 1930 पर कॉल करें")}
                </a>
                <p>{t("The national cyber fraud helpline. The sooner you call, the better the chance the money can be stopped.", "राष्ट्रीय साइबर फ्रॉड हेल्पलाइन। जितनी जल्दी कॉल करेंगे, पैसा रुकने की संभावना उतनी ज़्यादा।")}</p>
              </div>
            )}
            {lost === true && (
              <ol className="steps">
                <li>{t("Call your bank on the number on your card and block the card or UPI.", "कार्ड पर लिखे नंबर से बैंक को कॉल करें और कार्ड या UPI बंद कराएँ।")}</li>
                <li>
                  {t("File a complaint at", "शिकायत दर्ज करें:")}{" "}
                  <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer">
                    cybercrime.gov.in <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </li>
                <li>{t("Keep screenshots, the sender's number and the transaction ID.", "स्क्रीनशॉट, नंबर और ट्रांज़ैक्शन ID रखें।")}</li>
              </ol>
            )}
            {lost === false && (
              <ol className="steps">
                <li>{t("Don't reply and don't open any link in it.", "जवाब न दें और कोई लिंक न खोलें।")}</li>
                <li>
                  {t("Report the number on Chakshu so it can be blocked:", "नंबर की शिकायत चक्षु पर करें ताकि वह बंद हो सके:")}{" "}
                  <a href="https://sancharsaathi.gov.in/sfc/" target="_blank" rel="noreferrer">
                    sancharsaathi.gov.in <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </li>
                <li>{t("Block the sender, delete the message, and warn your family.", "भेजने वाले को ब्लॉक करें, संदेश हटाएँ, और परिवार को बताएँ।")}</li>
              </ol>
            )}
          </div>
        )}

        {tab === "details" && (
          <div className="details">
            <h2>
              <Link2 size={18} aria-hidden="true" /> {t("Links", "लिंक")}
            </h2>
            {a.links.length === 0 ? (
              <p className="muted">{t("No links in this message.", "इस संदेश में कोई लिंक नहीं।")}</p>
            ) : (
              <ul className="link-list">
                {a.links.map((l) => (
                  <li key={l.url} className={`risk-${l.risk}`}>
                    <code>{l.host}</code>
                    <span className="pill">{l.risk === "high" ? t("Dangerous", "ख़तरनाक") : l.risk === "medium" ? t("Suspicious", "संदिग्ध") : t("No known problem", "कोई ज्ञात समस्या नहीं")}</span>
                    <p>{l.reasons.join(" ")}</p>
                  </li>
                ))}
              </ul>
            )}
            <h2>
              <UserRound size={18} aria-hidden="true" /> {t("Sender", "भेजने वाला")}
            </h2>
            <p className={`sender risk-${a.sender.risk}`}>
              <strong>{a.sender.label}.</strong> {a.sender.note}
            </p>
            <h2>
              <Sparkles size={18} aria-hidden="true" /> {t("On-device AI", "डिवाइस पर AI")}
            </h2>
            <p>
              {ai.kind === "match"
                ? t(`Closest known message: “${ai.example}”`, `सबसे मिलता संदेश: “${ai.example}”`)
                : aiLine}
            </p>
          </div>
        )}
      </div>
      {note && <p className="hint center">{note}</p>}

      <nav className="action-bar" aria-label={t("Actions", "कार्य")}>
        {canSpeak() && (
          <button onClick={readAloud} aria-pressed={speaking}>
            {speaking ? <Square size={24} aria-hidden="true" /> : <Volume2 size={24} aria-hidden="true" />}
            {speaking ? t("Stop", "रोकें") : t("Read aloud", "सुनें")}
          </button>
        )}
        <button onClick={sharePicture}>
          <ImageDown size={24} aria-hidden="true" />
          {t("Share as picture", "चित्र भेजें")}
        </button>
        <button onClick={warnFamily}>
          <Users size={24} aria-hidden="true" />
          {t("Warn family", "परिवार को बताएँ")}
        </button>
      </nav>
    </div>
  );
}
