import { useState } from "react";
import { REGIONS } from "../engine/regions";
import { useStore, useT } from "../state/store";

const SITE = "https://unbait-app.vercel.app";

/** Set Unbait up for a parent: a link that opens it in their language, with big text, for their region. */
export function FamilyPage() {
  const t = useT();
  const { settings } = useStore();
  const [lang, setLang] = useState(settings.lang);
  const [copied, setCopied] = useState(false);
  const r = REGIONS[settings.region];
  const familyLink = `${SITE}/?setup=family&lang=${lang}&region=${settings.region}`;
  const invite =
    lang === "hi"
      ? `मैंने आपके लिए Unbait सेट किया है। कोई संदेश, ईमेल या कॉल OTP, पैसे, पार्सल फ़ीस या "पुलिस" की बात करे, तो पहले यहाँ जाँचें। बड़े अक्षरों में, हिन्दी में: ${familyLink}`
      : `I set up Unbait for you. If a text, e-mail or call asks for a code, money, a parcel fee or says it's the police or the bank, check it here first. Big text, nothing to install: ${familyLink}`;
  return (
    <div className="page">
      <div className="family">
        <h1>{t("Protect a parent in 10 seconds", "10 सेकंड में माता-पिता को सुरक्षित करें")}</h1>
        <p>{t(`Send them this link. It opens Unbait with big text, set up for ${r.name}, ready to paste a message.`, `उन्हें यह लिंक भेजें। Unbait बड़े अक्षरों में, ${r.nameHi} के लिए खुलेगा।`)}</p>
        <div className="seg" role="radiogroup" aria-label={t("Their language", "उनकी भाषा")}>
          {(
            [
              ["en", "English"],
              ["hi", "हिन्दी"],
            ] as const
          ).map(([v, l]) => (
            <button key={v} role="radio" aria-checked={lang === v} className={lang === v ? "on" : ""} onClick={() => setLang(v)}>
              {l}
            </button>
          ))}
        </div>
        <div className="row">
          <a className="btn primary" href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noreferrer">
            {t("Send on WhatsApp", "WhatsApp पर भेजें")}
          </a>
          <a className="btn" href={`sms:?&body=${encodeURIComponent(invite)}`}>
            {t("Send as a text", "SMS भेजें")}
          </a>
          <button
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(familyLink);
                setCopied(true);
              } catch {
                /* ignore */
              }
            }}
          >
            {copied ? t("Link copied ✓", "लिंक कॉपी हुआ ✓") : t("Copy link", "लिंक कॉपी करें")}
          </button>
        </div>
      </div>
      <ol className="howto">
        <li>{t("Send the link to your parent.", "माता-पिता को लिंक भेजें।")}</li>
        <li>{t("They open it once. Unbait remembers the big text, language and region on their phone.", "वे इसे एक बार खोलें। Unbait उनके फ़ोन पर बड़े अक्षर, भाषा और क्षेत्र याद रखेगा।")}</li>
        <li>{t("Next time a message worries them, they paste it in and press the big button, or tap Read aloud.", "अगली बार कोई संदेश परेशान करे, तो पेस्ट करके बड़ा बटन दबाएँ, या “सुनें” दबाएँ।")}</li>
      </ol>
    </div>
  );
}
