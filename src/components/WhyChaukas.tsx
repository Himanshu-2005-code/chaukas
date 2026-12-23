import { useState } from "react";
import { useT } from "../state/store";
import { Link } from "../state/router";

const SITE = "https://chaukas-scam-checker.vercel.app";

/** Why use Chaukas: the stakes, what makes it different, and the family set-up link. */
export function WhyChaukas() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const familyLink = `${SITE}/?setup=family`;
  const invite = t(
    `I set up Chaukas for you. If any SMS or WhatsApp message asks for OTP, KYC, money or says "police", paste it here first. It's in Hindi with big text: ${familyLink}`,
    `मैंने आपके लिए चौकस सेट किया है। कोई SMS या WhatsApp OTP, KYC, पैसे या "पुलिस" की बात करे, तो पहले यहाँ पेस्ट करके जाँचें। यह हिन्दी में, बड़े अक्षरों में है: ${familyLink}`,
  );
  return (
    <section className="why">
      <div className="stat-band">
        <div>
          <strong>₹19,800+ {t("crore", "करोड़")}</strong>
          <span>{t("lost to cyber fraud in India in 2025", "2025 में भारत में साइबर ठगी से गए")}</span>
        </div>
        <div>
          <strong>21 {t("lakh+", "लाख+")}</strong>
          <span>{t("fraud complaints in one year", "एक साल में ठगी की शिकायतें")}</span>
        </div>
        <small>{t("Source: I4C, Ministry of Home Affairs (National Cyber Crime Reporting Portal data)", "स्रोत: I4C, गृह मंत्रालय")}</small>
      </div>

      <h2>{t("Why Chaukas, not just another scam checker?", "बाकी स्कैम चेकर क्यों नहीं, चौकस क्यों?")}</h2>
      <div className="pillars">
        <div className="pillar">
          <span aria-hidden="true">🔒</span>
          <h3>{t("Your message never leaves your phone", "आपका संदेश फ़ोन से बाहर नहीं जाता")}</h3>
          <p>{t("Scam messages often contain your OTP, account number or name. Most checkers send them to their servers. Chaukas runs the AI on your phone.", "ठगी वाले संदेशों में अक्सर OTP, खाता नंबर या नाम होता है। ज़्यादातर चेकर इन्हें अपने सर्वर पर भेजते हैं। चौकस AI को आपके फ़ोन पर ही चलाता है।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">🔍</span>
          <h3>{t("It shows why, word by word", "क्यों, शब्द-शब्द दिखाता है")}</h3>
          <p>{t("Not just “spam”. The fake parts are highlighted and explained, so next time you can spot it yourself.", "सिर्फ़ “स्पैम” नहीं। नकली हिस्से रंग से दिखते हैं और समझाए जाते हैं, ताकि अगली बार आप खुद पहचान सकें।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">🇮🇳</span>
          <h3>{t("Made for Indian scams", "भारतीय ठगी के लिए बना")}</h3>
          <p>{t("Knows digital arrest, UPI collect, KYC and bijli-bill scams, Hinglish, SMS sender codes, and the right helpline: 1930 or Chakshu.", "डिजिटल अरेस्ट, UPI कलेक्ट, KYC और बिजली-बिल ठगी, Hinglish, SMS कोड, और सही हेल्पलाइन: 1930 या चक्षु।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">👵</span>
          <h3>{t("Built for your parents too", "आपके माता-पिता के लिए भी")}</h3>
          <p>{t("Hindi, big text and a read-aloud button. Share a red-flag picture to the family group in one tap.", "हिन्दी, बड़े अक्षर और सुनने का बटन। एक टैप में परिवार ग्रुप को चेतावनी वाला चित्र भेजें।")}</p>
        </div>
      </div>

      <table className="compare">
        <caption>{t("How Chaukas compares", "चौकस की तुलना")}</caption>
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">Chaukas</th>
            <th scope="col">{t("Typical scam checkers", "आम स्कैम चेकर")}</th>
          </tr>
        </thead>
        <tbody>
          {[
            [t("Message stays on your phone", "संदेश फ़ोन पर ही रहता है"), "✓", t("Sent to a server", "सर्वर पर भेजा जाता है")],
            [t("Highlights the exact fake words", "नकली शब्द दिखाता है"), "✓", t("Usually a score or label", "आमतौर पर सिर्फ़ स्कोर")],
            [t("Hindi & Hinglish", "हिन्दी और Hinglish"), "✓", t("Mostly English", "ज़्यादातर अंग्रेज़ी")],
            [t("What to do: 1930 / Chakshu", "क्या करें: 1930 / चक्षु"), "✓", t("Generic tips", "सामान्य सलाह")],
            [t("Read aloud + big text", "सुनें + बड़े अक्षर"), "✓", "—"],
            [t("Works offline, no account", "ऑफ़लाइन, बिना खाता"), "✓", t("Needs internet", "इंटरनेट चाहिए")],
          ].map(([k, a, b]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td className="yes">{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        {t("Apps with large report databases (like caller-ID apps) are great for checking a known number. Use Chaukas for the message itself, especially when it holds private details.", "बड़े रिपोर्ट डेटाबेस वाले ऐप किसी जाने-पहचाने नंबर की जाँच के लिए अच्छे हैं। संदेश की जाँच के लिए, ख़ासकर जब उसमें निजी जानकारी हो, चौकस का इस्तेमाल करें।")}
      </p>

      <div className="card family">
        <h2>👨‍👩‍👧 {t("Protect your parents in 10 seconds", "10 सेकंड में माता-पिता को सुरक्षित करें")}</h2>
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

      <div className="cta-row">
        <Link to="/quiz" className="card cta">
          🎯 <strong>{t("Can you spot the scam?", "क्या आप ठगी पहचान सकते हैं?")}</strong>
          <span className="muted">{t("8 real-looking messages. Most people miss at least one.", "8 असली जैसे संदेश। ज़्यादातर लोग कम से कम एक चूकते हैं।")}</span>
        </Link>
        <Link to="/library" className="card cta">
          📚 <strong>{t("12 scams every Indian should know", "12 ठगी जो हर भारतीय को पता होनी चाहिए")}</strong>
          <span className="muted">{t("How each works, and what to do.", "कैसे होती हैं, और क्या करें।")}</span>
        </Link>
      </div>
    </section>
  );
}
