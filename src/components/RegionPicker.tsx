import { useEffect } from "react";
import { CheckCircle, X } from "@phosphor-icons/react";
import { REGIONS, REGION_IDS, detectRegion } from "../engine/regions";
import { setSettings, useStore, useT } from "../state/store";

export function RegionGrid({ onPick }: { onPick?: () => void }) {
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  return (
    <div className="region-grid">
      {REGION_IDS.map((id) => {
        const r = REGIONS[id];
        return (
          <button
            key={id}
            className="region-btn"
            aria-pressed={settings.region === id}
            onClick={() => {
              setSettings({ region: id });
              onPick?.();
            }}
          >
            <span className="region-flag" aria-hidden="true">
              {r.flag}
            </span>
            <span className="region-name">{hi ? r.nameHi : r.name}</span>
            <span className="region-help">{r.hotline.label}</span>
            {settings.region === id && <CheckCircle className="swatch-check" size={20} weight="fill" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

/** Bottom sheet to pick where you are: changes sender rules, official sites and who to call. */
export function RegionPicker({ onClose }: { onClose: () => void }) {
  const t = useT();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  const guess = REGIONS[detectRegion()];
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t("Where are you?", "आप कहाँ हैं?")} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{t("Where are you?", "आप कहाँ हैं?")}</h2>
          <button className="pill-btn round" onClick={onClose} aria-label={t("Close", "बंद करें")}>
            <X size={20} weight="bold" />
          </button>
        </div>
        <p className="muted small">
          {t(
            `This sets which official websites, sender rules and helplines Unbait uses. Your device suggests ${guess.name}. Messages from anywhere still get every check.`,
            `इससे तय होता है कि कौन-सी आधिकारिक साइटें, नियम और हेल्पलाइन दिखें। आपका डिवाइस ${guess.nameHi} बताता है।`,
          )}
        </p>
        <RegionGrid onPick={onClose} />
      </div>
    </div>
  );
}
