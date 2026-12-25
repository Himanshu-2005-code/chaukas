import { useEffect } from "react";
import { CheckCircle, X } from "@phosphor-icons/react";
import { setSettings, useStore, useT, type Theme } from "../state/store";

export const THEMES: Array<{ id: Exclude<Theme, "auto">; en: string; hi: string; descEn: string; descHi: string }> = [
  { id: "ink", en: "Ink", hi: "स्याही", descEn: "Rubber stamps on paper", descHi: "कागज़ पर मोहर" },
  { id: "night", en: "Night", hi: "रात", descEn: "The same stamps at night", descHi: "रात का रंग" },
  { id: "print", en: "Print", hi: "अख़बार", descEn: "Newspaper. Clearest to read", descHi: "अख़बार। पढ़ने में सबसे साफ़" },
  { id: "festival", en: "Festival", hi: "उत्सव", descEn: "Bright festival colours", descHi: "त्योहार के रंग" },
  { id: "neon", en: "Neon", hi: "नियॉन", descEn: "City signs at midnight", descHi: "आधी रात की रोशनी" },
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
              {hi ? "चारा?" : "Bait?"}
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
        <input type="checkbox" checked={settings.theme === "auto"} onChange={(e) => setSettings({ theme: e.target.checked ? "auto" : "ink" })} />
        {t("Match my device (Ink by day, Night after dark)", "डिवाइस के हिसाब से (दिन में स्याही, रात में रात)")}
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
