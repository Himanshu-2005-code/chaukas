import { PuzzlePiece, DownloadSimple } from "@phosphor-icons/react";
import { useT } from "../state/store";

/** Download and install the Unbait browser extension (Chrome, Edge, Brave, Opera). */
export function ExtensionPage() {
  const t = useT();
  return (
    <div className="page ext-page">
      <h1>
        <PuzzlePiece size={34} aria-hidden="true" /> {t("Unbait in your browser", "आपके ब्राउज़र में Unbait")}
      </h1>
      <p className="lede">{t("The extension checks links before you open them, on every website and in web mail.", "यह एक्सटेंशन हर वेबसाइट और वेब मेल पर लिंक खोलने से पहले उन्हें जाँचता है।")}</p>
      <ul className="ext-features">
        <li>
          <strong>{t("Fake-link warning.", "नकली लिंक की चेतावनी।")}</strong> {t("Click a link that pretends to be a bank, a shop or the government, and Unbait stops you first.", "बैंक, दुकान या सरकार होने का दिखावा करने वाले लिंक पर क्लिक करें, तो Unbait पहले आपको रोकेगा।")}
        </li>
        <li>
          <strong>{t("Right-click to check.", "राइट-क्लिक से जाँचें।")}</strong> {t("Select any text or right-click a link, then choose “Check with Unbait”.", "कोई भी टेक्स्ट चुनें या लिंक पर राइट-क्लिक करें, फिर “Check with Unbait” चुनें।")}
        </li>
        <li>
          <strong>{t("Quick check.", "तुरंत जाँच।")}</strong> {t("Click the Unbait button in the toolbar and paste a message.", "टूलबार में Unbait बटन दबाएँ और संदेश पेस्ट करें।")}
        </li>
        <li>
          <strong>{t("Private.", "निजी।")}</strong> {t("Every check runs inside your browser. The extension sends nothing anywhere.", "हर जाँच आपके ब्राउज़र में होती है। एक्सटेंशन कहीं कुछ नहीं भेजता।")}
        </li>
      </ul>
      <a className="btn big primary ext-dl" href="/unbait-extension.zip" download>
        <DownloadSimple size={24} aria-hidden="true" /> {t("Download the extension (160 KB)", "एक्सटेंशन डाउनलोड करें (160 KB)")}
      </a>
      <h2>{t("Install it in 1 minute", "1 मिनट में इंस्टॉल करें")}</h2>
      <ol className="howto">
        <li>{t("Unzip the downloaded file into a folder.", "डाउनलोड की गई फ़ाइल को एक फ़ोल्डर में अनज़िप करें।")}</li>
        <li>
          {t("Open", "खोलें")} <code>chrome://extensions</code> {t("(Edge: edge://extensions) and turn on Developer mode.", "(Edge: edge://extensions) और Developer mode चालू करें।")}
        </li>
        <li>{t("Click “Load unpacked” and choose the folder.", "“Load unpacked” दबाएँ और वह फ़ोल्डर चुनें।")}</li>
        <li>{t("Pin Unbait to the toolbar. Done.", "Unbait को टूलबार पर पिन करें। हो गया।")}</li>
      </ol>
      <p className="fine">{t("Works in Chrome, Edge, Brave and Opera on a computer. The source code is in the extension folder on GitHub.", "कंप्यूटर पर Chrome, Edge, Brave और Opera में चलता है। सोर्स कोड GitHub पर extension फ़ोल्डर में है।")}</p>
    </div>
  );
}
