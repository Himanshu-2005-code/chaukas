import { Phone } from "@phosphor-icons/react";
import { REGIONS } from "../engine/regions";
import { useStore, useT } from "../state/store";
import { Steps } from "./ResultPage";

/** Who to contact, for the user's region. Facts checked against each authority's site, Dec 2026. */
export function HelpPage({ onRegion }: { onRegion: () => void }) {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const r = REGIONS[settings.region];
  return (
    <div className="page">
      <h1>{t("Get help", "मदद लें")}</h1>
      <button className="region-line" onClick={onRegion}>
        <span aria-hidden="true">{r.flag}</span> {t(`Help for ${r.name}`, `${r.nameHi} के लिए मदद`)} <span className="region-change">{t("Change", "बदलें")}</span>
      </button>
      <div className="card emergency">
        <h2>{t("Lost money? Act within the first hour.", "पैसे गए? पहले घंटे में कदम उठाएँ।")}</h2>
        {r.hotline.tel && (
          <a className="call" href={`tel:${r.hotline.tel}`}>
            <Phone size={26} weight="fill" aria-hidden="true" /> {r.hotline.label}
          </a>
        )}
        <Steps steps={r.lost} hi={hi} />
      </div>
      <div className="two">
        <div className="card">
          <h3>{t("No money lost? Report and block", "पैसे नहीं गए? रिपोर्ट करें और ब्लॉक करें")}</h3>
          <Steps steps={r.notLost} hi={hi} />
        </div>
        <div className="card">
          <h3>{t("Shared a card or bank detail?", "कार्ड या बैंक जानकारी दे दी?")}</h3>
          <p>{t("Call your bank on the number printed on your card or in its official app, and block the card. Change the passwords of any account you signed in to.", "कार्ड पर छपे नंबर या बैंक के ऐप से बैंक को कॉल करें और कार्ड बंद कराएँ। जिन खातों में साइन इन किया, उनके पासवर्ड बदलें।")}</p>
          <p className="muted small">{t(`In danger right now? Call ${r.emergency}.`, `अभी ख़तरा है? ${r.emergency} पर कॉल करें।`)}</p>
        </div>
      </div>
      <h2>{t(`Rules that stop most scams in ${r.name}`, `${r.nameHi} में ज़्यादातर ठगी रोकने वाले नियम`)}</h2>
      <ol className="rules">
        {r.rules.map((x) => (
          <li key={x}>{x}</li>
        ))}
        <li>{t("Don't install apps from links, or screen-sharing apps for a stranger.", "लिंक से ऐप या अनजान के लिए स्क्रीन-शेयरिंग ऐप न डालें।")}</li>
      </ol>
      <p className="muted small">{t("Unbait gives guidance, not a guarantee. When unsure, call the company on a number you find yourself.", "Unbait मार्गदर्शन देता है, गारंटी नहीं। संदेह हो तो कंपनी के आधिकारिक नंबर पर कॉल करें।")}</p>
    </div>
  );
}
