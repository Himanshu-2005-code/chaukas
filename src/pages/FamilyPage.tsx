import { useState } from "react";
import { useT } from "../state/store";

const SITE = "https://chaukas-scam-checker.vercel.app";

/** Set Chaukas up for a parent: a link that opens it in Hindi with big text. */
export function FamilyPage() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const familyLink = `${SITE}/?setup=family`;
  const invite = t(
    `I set up Chaukas for you. If any SMS or WhatsApp message asks for OTP, KYC, money or says "police", paste it here first. It's in Hindi with big text: ${familyLink}`,
    `मैंने आपके लिए चौकस सेट किया है। कोई SMS या WhatsApp OTP, KYC, पैसे या "पुलिस" की बात करे, तो पहले यहाँ पेस्ट करके जाँचें। यह हिन्दी में, बड़े अक्षरों में है: ${familyLink}`,
  );
  return (
    <div className="page">
      <div className="family">
        <h1>👨‍👩‍👧 {t("Protect your parents in 10 seconds", "10 सेकंड में माता-पिता को सुरक्षित करें")}</h1>
        <p>{t("Send them this link. It opens Chaukas in Hindi with big text, ready to paste a message.", "उन्हें यह लिंक भेजें। चौकस हिन्दी और बड़े अक्षरों में खुलेगा।")}</p>
        <div className="row">
          <a className="btn primary" href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noreferrer">
            {t("Send on WhatsApp", "WhatsApp पर भेजें")}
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
        <li>{t("Send the link to your parent on WhatsApp.", "WhatsApp पर माता-पिता को लिंक भेजें।")}</li>
        <li>{t("They open it once. Chaukas remembers Hindi and big text on their phone.", "वे इसे एक बार खोलें। चौकस उनके फ़ोन पर हिन्दी और बड़े अक्षर याद रखेगा।")}</li>
        <li>{t("Next time a message worries them, they paste it in and press the big button, or tap Read aloud.", "अगली बार कोई संदेश परेशान करे, तो पेस्ट करके बड़ा बटन दबाएँ, या “सुनें” दबाएँ।")}</li>
      </ol>
    </div>
  );
}
