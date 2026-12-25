import { useT } from "../state/store";
import { Link } from "../state/router";
import { SCAMS } from "../data/scams";

/** Why use Unbait: the stakes, what makes it different, and how it compares. */
export function WhyPage() {
  const t = useT();
  return (
    <section className="page why">
      <h1>{t("Why Unbait is different", "Unbait अलग क्यों है")}</h1>
      <div className="stat-band four">
        <div>
          <strong>$470M</strong>
          <span>{t("lost to text-message scams in the US in 2024 (FTC)", "2024 में अमेरिका में टेक्स्ट ठगी से (FTC)")}</span>
        </div>
        <div>
          <strong>1 {t("in", "में से")} 4</strong>
          <span>{t("people in the EU have been victims of online fraud (FRA, 2026)", "यूरोपीय संघ में हर चार में एक व्यक्ति ऑनलाइन ठगी का शिकार (FRA)")}</span>
        </div>
        <div>
          <strong>C$704M</strong>
          <span>{t("reported lost to fraud in Canada in 2025 (CAFC)", "2025 में कनाडा में ठगी से (CAFC)")}</span>
        </div>
        <div>
          <strong>₹19,800 {t("crore", "करोड़")}</strong>
          <span>{t("lost to cyber fraud in India in 2025 (I4C)", "2025 में भारत में साइबर ठगी से (I4C)")}</span>
        </div>
      </div>

      <h2>{t("Five things other checkers don't do", "पाँच बातें जो दूसरे चेकर नहीं करते")}</h2>
      <div className="pillars">
        <div className="pillar">
          <span aria-hidden="true">🔒</span>
          <h3>{t("Your message never leaves your device", "आपका संदेश डिवाइस से बाहर नहीं जाता")}</h3>
          <p>{t("Scam texts often hold your codes, account number or name. Most checkers send them to a server. Unbait runs its rules and AI in your browser.", "ठगी वाले संदेशों में अक्सर कोड, खाता नंबर या नाम होता है। Unbait नियम और AI आपके ब्राउज़र में चलाता है।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">🔍</span>
          <h3>{t("It shows why, word by word", "क्यों, शब्द-शब्द दिखाता है")}</h3>
          <p>{t("Not just “spam”. The fake parts are highlighted and explained, so next time you spot it yourself.", "सिर्फ़ “स्पैम” नहीं। नकली हिस्से दिखाए और समझाए जाते हैं।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">🧰</span>
          <h3>{t("Six checks in one", "एक में छह जाँच")}</h3>
          <p>{t("Messages, e-mails (with spoofing and SPF/DKIM/DMARC checks), links (with a live lookup), QR codes, phone numbers and leaked passwords.", "संदेश, ईमेल, लिंक (लाइव जाँच के साथ), QR कोड, फ़ोन नंबर और लीक पासवर्ड।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">🌍</span>
          <h3>{t("Knows where you are", "आपका क्षेत्र जानता है")}</h3>
          <p>{t("Eight regions: real government domains, how real senders text you (“Unverified”, “Likely-SCAM”, -S/-T headers), and the exact helpline to call.", "आठ क्षेत्र: असली सरकारी डोमेन, असली भेजने वाले कैसे संदेश भेजते हैं, और सही हेल्पलाइन।")}</p>
        </div>
        <div className="pillar">
          <span aria-hidden="true">📄</span>
          <h3>{t("Helps after, not just before", "बाद में भी मदद")}</h3>
          <p>{t("One tap makes an evidence report (PDF) for the police or bank, with the message, its fingerprint, every red flag and where to report.", "एक टैप में पुलिस या बैंक के लिए सबूत रिपोर्ट (PDF)।")}</p>
        </div>
      </div>

      <table className="compare">
        <caption>{t("How Unbait compares", "Unbait की तुलना")}</caption>
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">Unbait</th>
            <th scope="col">{t("Typical cloud scam checkers", "आम क्लाउड स्कैम चेकर")}</th>
          </tr>
        </thead>
        <tbody>
          {[
            [t("Message stays on your device", "संदेश डिवाइस पर ही रहता है"), "✓", t("Sent to a server", "सर्वर पर भेजा जाता है")],
            [t("Highlights the exact fake words", "नकली शब्द दिखाता है"), "✓", t("Usually a score or label", "आमतौर पर सिर्फ़ स्कोर")],
            [t("E-mail headers, QR codes, phone numbers, passwords", "ईमेल हेडर, QR, फ़ोन नंबर, पासवर्ड"), "✓", t("One or two of these", "इनमें से एक-दो")],
            [t("Your region's helpline and steps", "आपके क्षेत्र की हेल्पलाइन"), "✓", t("Generic tips", "सामान्य सलाह")],
            [t("Evidence report for police or bank", "पुलिस/बैंक के लिए रिपोर्ट"), "✓", "—"],
            [t("Read aloud, big text, Hindi", "सुनें, बड़े अक्षर, हिन्दी"), "✓", "—"],
            [t("Works offline, no account", "ऑफ़लाइन, बिना खाता"), "✓", t("Needs internet, often an account", "इंटरनेट और अक्सर खाता")],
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
        {t("Caller-ID apps with big report databases are good for checking a known number. Use Unbait for the message, e-mail, link or QR code itself, especially when it holds private details.", "बड़े डेटाबेस वाले कॉलर-ID ऐप जाने-पहचाने नंबर के लिए अच्छे हैं। संदेश, ईमेल, लिंक या QR के लिए Unbait का इस्तेमाल करें।")}
      </p>

      <div className="cta-row">
        <Link to="/quiz" className="card cta">
          🎯 <strong>{t("Can you spot the scam?", "क्या आप ठगी पहचान सकते हैं?")}</strong>
          <span className="muted">{t("8 real-looking messages. Most people miss at least one.", "8 असली जैसे संदेश। ज़्यादातर लोग कम से कम एक चूकते हैं।")}</span>
        </Link>
        <Link to="/library" className="card cta">
          📚 <strong>{t(`${SCAMS.length} scams everyone should know`, `${SCAMS.length} ठगी जो सबको पता होनी चाहिए`)}</strong>
          <span className="muted">{t("How each works, and what to do.", "कैसे होती हैं, और क्या करें।")}</span>
        </Link>
      </div>
      <p className="muted small">
        {t("Sources: FTC Data Spotlight (Apr 2025); EU Agency for Fundamental Rights (2026); Canadian Anti-Fraud Centre (Mar 2026); I4C, Ministry of Home Affairs, India.", "स्रोत: FTC; FRA; CAFC; I4C, गृह मंत्रालय।")}
      </p>
    </section>
  );
}
