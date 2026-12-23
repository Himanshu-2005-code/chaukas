import { useEffect } from "react";
import { CheckCircle, X } from "@phosphor-icons/react";
import { setSettings, useStore, useT, type Theme } from "../state/store";

export const THEMES: Array<{ id: Exclude<Theme, "auto">; en: string; hi: string; descEn: string; descHi: string }> = [
  { id: "stamp", en: "Stamp", hi: "मोहर", descEn: "Inked office stamps", descHi: "दफ़्तर की मोहर" },
  { id: "raat", en: "Raat", hi: "रात", descEn: "Stamps at night", descHi: "रात का रंग" },
  { id: "akhbaar", en: "Akhbaar", hi: "अख़बार", descEn: "Newspaper. Clearest to read", descHi: "अख़बार। पढ़ने में सबसे साफ़" },
  { id: "rangoli", en: "Rangoli", hi: "रंगोली", descEn: "Festival colours", descHi: "त्योहार के रंग" },
  { id: "neon", en: "Neon", hi: "नियॉन", descEn: "Mumbai at midnight", descHi: "आधी रात का मुंबई" },
];

export function ThemeGrid() {
  const { settings } = useStore();
  const t = useT();
  const hi = settings.lang === "hi";
  return (
    <>
      <div className="theme-grid">
        {THEMES.map((th) => (
          <button key={th.id} data-theme={th.id} className="swatch" aria-pressed={settings.theme === th.id} onClick={() => setSettings({ theme: th.id })}>
            {settings.theme === th.id && <CheckCircle className="swatch-check" size={22} weight="fill" aria-hidden="true" />}
            <span className="swatch-title">{hi ? th.hi : th.en}</span>
            <span className="swatch-sample" aria-hidden="true">
              {hi ? "स्कैम?" : "Scam?"}
            </span>
            <span className="swatch-desc">{hi ? th.descHi : th.descEn}</span>
            <span className="swatch-dots" aria-hidden="true">
              <i style={{ background: "var(--violet)" }} />
              <i style={{ background: "var(--red)" }} />
              <i style={{ background: "var(--marigold)" }} />
              <i style={{ background: "var(--green)" }} />
            </span>
          </button>
        ))}
      </div>
      <label className="auto-row">
        <input type="checkbox" checked={settings.theme === "auto"} onChange={(e) => setSettings({ theme: e.target.checked ? "auto" : "stamp" })} />
        {t("Match my phone (Stamp by day, Raat by night)", "फ़ोन के हिसाब से (दिन में मोहर, रात में रात)")}
      </label>
    </>
  );
}

/** Bottom sheet with live previews of every look. */
export function ThemePicker({ onClose }: { onClose: () => void }) {
  const t = useT();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t("Choose a look", "रूप चुनें")} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{t("Choose a look", "रूप चुनें")}</h2>
          <button className="pill-btn round" onClick={onClose} aria-label={t("Close", "बंद करें")}>
            <X size={20} weight="bold" />
          </button>
        </div>
        <ThemeGrid />
      </div>
    </div>
  );
}
