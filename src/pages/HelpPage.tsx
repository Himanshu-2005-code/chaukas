import { useT } from "../state/store";

/** Who to contact. Facts checked against MHA/I4C and DoT (Sanchar Saathi) pages, Dec 2026. */
export function HelpPage() {
  const t = useT();
  return (
    <div className="page">
      <h1>{t("Get help", "मदद लें")}</h1>
      <div className="card emergency">
        <h2>{t("Lost money? Act within the first hour.", "पैसे गए? पहले घंटे में कदम उठाएँ।")}</h2>
        <a className="call" href="tel:1930">
          📞 1930
        </a>
        <p>{t("1930 is the national cyber fraud helpline. Fast reports give banks the best chance to freeze the money.", "1930 राष्ट्रीय साइबर फ्रॉड हेल्पलाइन है। जल्दी शिकायत से बैंक पैसा रोक सकते हैं।")}</p>
        <a className="btn" href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer">
          {t("Report at cybercrime.gov.in", "cybercrime.gov.in पर शिकायत करें")}
        </a>
      </div>
      <div className="two">
        <div className="card">
          <h3>{t("No money lost? Report the number", "पैसे नहीं गए? नंबर की शिकायत करें")}</h3>
          <p>{t("Chakshu on Sanchar Saathi takes reports of suspected fraud calls, SMS and WhatsApp messages, so the numbers can be checked and blocked.", "संचार साथी पर चक्षु में संदिग्ध कॉल, SMS और WhatsApp की शिकायत करें ताकि नंबर बंद हो सकें।")}</p>
          <a className="btn" href="https://sancharsaathi.gov.in/sfc/" target="_blank" rel="noreferrer">
            {t("Open Chakshu", "चक्षु खोलें")}
          </a>
        </div>
        <div className="card">
          <h3>{t("Shared a card, UPI or bank detail?", "कार्ड, UPI या बैंक जानकारी दे दी?")}</h3>
          <p>{t("Call your bank on the number printed on your card or in its official app, and block the card or UPI.", "कार्ड पर छपे नंबर या बैंक के ऐप से बैंक को कॉल करें और कार्ड या UPI बंद कराएँ।")}</p>
        </div>
      </div>
      <h2>{t("Five rules that stop most scams", "पाँच नियम जो ज़्यादातर ठगी रोकते हैं")}</h2>
      <ol className="rules">
        <li>{t("Never share an OTP, PIN, CVV or password. Nobody genuine asks.", "OTP, PIN, CVV या पासवर्ड कभी न बताएँ। कोई असली व्यक्ति नहीं माँगता।")}</li>
        <li>{t("You never need a PIN or a QR scan to receive money.", "पैसे पाने के लिए PIN या QR की ज़रूरत नहीं होती।")}</li>
        <li>{t("There is no “digital arrest”. Police don't arrest you on video calls.", "“डिजिटल अरेस्ट” जैसा कुछ नहीं होता। पुलिस वीडियो कॉल पर गिरफ़्तार नहीं करती।")}</li>
        <li>{t("Don't install apps from links, or screen-sharing apps for strangers.", "लिंक से ऐप या अनजान के लिए स्क्रीन-शेयरिंग ऐप न डालें।")}</li>
        <li>{t("Business SMS headers end in -S, -T, -G or -P. A bank warning from a 10-digit mobile number is fake.", "बिज़नेस SMS के नाम -S, -T, -G या -P पर खत्म होते हैं। 10 अंकों के मोबाइल नंबर से बैंक की चेतावनी नकली है।")}</li>
      </ol>
      <p className="muted small">{t("Chaukas gives guidance, not a guarantee. When unsure, call the company on its official number.", "चौकस मार्गदर्शन देता है, गारंटी नहीं। संदेह हो तो कंपनी के आधिकारिक नंबर पर कॉल करें।")}</p>
    </div>
  );
}
