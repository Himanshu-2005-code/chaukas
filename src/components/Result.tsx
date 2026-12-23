import { useEffect, useState } from "react";
import { canSpeak, speak, spokenText, stopSpeaking } from "../lib/speak";
import { drawCard } from "../lib/card";
import type { Analysis } from "../engine/types";
import { SCAMS } from "../data/scams";
import { useStore, useT } from "../state/store";
import { Link } from "../state/router";
import { Highlighted } from "./Highlighted";
import { Meter } from "./Meter";

const CHAKSHU = "https://sancharsaathi.gov.in/sfc/";
const CYBERCRIME = "https://cybercrime.gov.in/";

export function Result({ a, text, aiNote }: { a: Analysis; text: string; aiNote: string }) {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const [lost, setLost] = useState<boolean | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  useEffect(() => () => stopSpeaking(), []);
  const readAloud = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(spokenText(a, hi), hi, () => setSpeaking(false));
  };
  const sharePicture = async () => {
    const blob = await drawCard(a, text, info ? (hi ? info.nameHi : info.name) : undefined, hi);
    if (!blob) return;
    const file = new File([blob], "chaukas-scam-alert.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Scam alert", text: hi ? "ठगी से सावधान! चौकस से जाँचा।" : "Scam alert, checked with Chaukas." });
        return;
      } catch {
        /* cancelled: fall back to download */
      }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chaukas-scam-alert.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setCardMsg(t("Picture saved. Send it on WhatsApp to warn your family.", "चित्र सेव हो गया। परिवार को WhatsApp पर भेजें।"));
  };
  const info = a.type ? SCAMS.find((s) => s.type === a.type) : undefined;
  const label = {
    scam: t("Likely a scam", "यह ठगी लगती है"),
    careful: t("Be careful", "सावधान रहें"),
    safe: t("No red flags found", "कोई ख़तरे का संकेत नहीं मिला"),
  }[a.verdict];
  const sub = {
    scam: t("Do not reply, click, pay or share any code.", "जवाब न दें, लिंक न खोलें, पैसे या कोड न दें।"),
    careful: t("Some warning signs. Check with the real company before you act.", "कुछ चेतावनी संकेत हैं। कुछ करने से पहले असली कंपनी से पूछें।"),
    safe: t("This looks like an ordinary message. Still never share an OTP or PIN.", "यह सामान्य संदेश लगता है। फिर भी OTP या PIN कभी न बताएँ।"),
  }[a.verdict];

  const warn = buildWarning(a, info?.name, info?.nameHi);
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Scam alert", text: warn });
        return;
      } catch {
        /* cancelled */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(warn)}`, "_blank", "noopener");
  };

  return (
    <section className={`result v-${a.verdict}`} aria-live="polite" data-testid="result">
      <div className="verdict">
        <div className="verdict-icon" aria-hidden="true">
          {a.verdict === "scam" ? "!" : a.verdict === "careful" ? "?" : "✓"}
        </div>
        <div className="verdict-text">
          <h2 data-testid="verdict">{label}</h2>
          <p>{sub}</p>
        </div>
        <Meter value={a.risk} />
        {a.verdict === "scam" && (
          <span className="stamp" aria-hidden="true">
            {hi ? "ठगी" : "SCAM"}
          </span>
        )}
      </div>

      <div className="actions">
        {canSpeak() && (
          <button className="btn" onClick={readAloud} aria-pressed={speaking}>
            {speaking ? "⏹" : "🔊"} {speaking ? t("Stop", "रोकें") : t("Read aloud", "सुनें")}
          </button>
        )}
        {a.verdict !== "safe" && (
          <>
            <button className="btn" onClick={sharePicture}>
              🖼️ {t("Share as picture", "चित्र भेजें")}
            </button>
            <button className="btn" onClick={share}>
              👨‍👩‍👧 {t("Warn family", "परिवार को बताएँ")}
            </button>
          </>
        )}
      </div>
      {cardMsg && <p className="hint">{cardMsg}</p>}

      {info && (
        <p className="type-chip">
          {info.icon} {t("Looks like:", "प्रकार:")}{" "}
          <Link to={`/library/${info.type}`}>
            <strong>{hi ? info.nameHi : info.name}</strong>
          </Link>
        </p>
      )}
      <p className="ai-note">{aiNote}</p>

      {a.flags.length > 0 && (
        <>
          <h3>{t("Why we think so", "हम ऐसा क्यों कहते हैं")}</h3>
          <Highlighted text={text} flags={a.flags} />
          <ol className="flags">
            {a.flags.map((f) => (
              <li key={f.id} className={f.weight >= 0.7 ? "strong" : f.weight >= 0.45 ? "mid" : "weak"}>
                <strong>{hi ? f.titleHi : f.title}</strong>
                <span>{hi ? f.whyHi : f.why}</span>
              </li>
            ))}
          </ol>
        </>
      )}

      {a.links.length > 0 && (
        <>
          <h3>{t("Links in the message", "संदेश में लिंक")}</h3>
          <ul className="links">
            {a.links.map((l) => (
              <li key={l.url} className={`risk-${l.risk}`}>
                <code>{l.host}</code>
                <span className="pill">{l.risk === "high" ? t("Dangerous", "ख़तरनाक") : l.risk === "medium" ? t("Suspicious", "संदिग्ध") : t("No known problem", "कोई ज्ञात समस्या नहीं")}</span>
                <span className="reasons">{l.reasons.join(" ")}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {a.sender.kind !== "none" && (
        <>
          <h3>{t("Who sent it", "किसने भेजा")}</h3>
          <p className={`sender risk-${a.sender.risk}`}>
            <strong>{a.sender.label}.</strong> {a.sender.note}
          </p>
        </>
      )}

      {a.safeSignals.length > 0 && (
        <ul className="safe-signals">
          {a.safeSignals.map((s) => (
            <li key={s}>✓ {s}</li>
          ))}
        </ul>
      )}

      {a.verdict !== "safe" && (
        <div className="todo">
          <h3>{t("What to do now", "अब क्या करें")}</h3>
          <p className="q">{t("Did you already lose money or share a code?", "क्या आपने पैसे गँवाए या कोई कोड बता दिया?")}</p>
          <div className="seg" role="group">
            <button className={lost === true ? "on" : ""} onClick={() => setLost(true)}>
              {t("Yes", "हाँ")}
            </button>
            <button className={lost === false ? "on" : ""} onClick={() => setLost(false)}>
              {t("No", "नहीं")}
            </button>
          </div>
          {lost === true && (
            <div className="urgent">
              <a className="call" href="tel:1930">
                📞 {t("Call 1930 now", "अभी 1930 पर कॉल करें")}
              </a>
              <ol>
                <li>{t("Call 1930, the national cyber fraud helpline. The sooner you report, the better the chance of stopping the money.", "1930 राष्ट्रीय साइबर फ्रॉड हेल्पलाइन है। जितनी जल्दी शिकायत करेंगे, पैसा रुकने की संभावना उतनी ज़्यादा।")}</li>
                <li>{t("Call your bank's official number to block the card or UPI.", "कार्ड या UPI बंद कराने के लिए बैंक के आधिकारिक नंबर पर कॉल करें।")}</li>
                <li>
                  {t("File a complaint at", "शिकायत दर्ज करें:")}{" "}
                  <a href={CYBERCRIME} target="_blank" rel="noreferrer">
                    cybercrime.gov.in
                  </a>
                </li>
                <li>{t("Keep screenshots, the sender's number and the transaction ID.", "स्क्रीनशॉट, नंबर और ट्रांज़ैक्शन ID संभालकर रखें।")}</li>
              </ol>
            </div>
          )}
          {lost === false && (
            <div className="calm">
              <ol>
                <li>{t("Don't reply and don't open the links.", "जवाब न दें और लिंक न खोलें।")}</li>
                <li>
                  {t("Report the number on Chakshu (Sanchar Saathi), so it can be blocked:", "नंबर की शिकायत चक्षु (संचार साथी) पर करें ताकि उसे बंद किया जा सके:")}{" "}
                  <a href={CHAKSHU} target="_blank" rel="noreferrer">
                    sancharsaathi.gov.in
                  </a>
                </li>
                <li>{t("Block the sender and delete the message.", "भेजने वाले को ब्लॉक करें और संदेश हटा दें।")}</li>
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function buildWarning(a: Analysis, name?: string, nameHi?: string) {
  const top = a.flags.slice(0, 3);
  return [
    `⚠️ Scam alert${name ? `: ${name}` : ""}`,
    top.length ? `Signs: ${top.map((f) => f.title).join("; ")}.` : "",
    "Never share OTP/PIN. If money is lost, call 1930.",
    "",
    `⚠️ ठगी से सावधान${nameHi ? `: ${nameHi}` : ""}`,
    top.length ? `संकेत: ${top.map((f) => f.titleHi).join("; ")}।` : "",
    "OTP/PIN कभी न बताएँ। पैसे गए हों तो 1930 पर कॉल करें।",
    "",
    "Checked with Chaukas",
  ]
    .filter((l, i, arr) => l || arr[i - 1])
    .join("\n");
}
