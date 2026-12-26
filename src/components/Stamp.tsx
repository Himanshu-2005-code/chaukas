import type { Verdict } from "../engine/types";
import { useStore } from "../state/store";
import { tr, type Lang } from "../i18n";

const WORDS: Record<Verdict, { en: string; hi: string }> = {
  scam: { en: "SCAM", hi: "ठगी" },
  careful: { en: "CAREFUL", hi: "सावधान" },
  safe: { en: "LOOKS OK", hi: "ठीक है" },
};

/**
 * A rubber-stamp verdict, like the inked office stamps on Indian forms.
 * The rough edge comes from an SVG turbulence filter, so it looks pressed, not printed.
 */
export function Stamp({ verdict, lang, size = "lg", animate = true }: { verdict: Verdict; lang: Lang; size?: "sm" | "lg"; animate?: boolean }) {
  const w = WORDS[verdict];
  const main = tr(lang, w.en, w.hi);
  const { settings } = useStore();
  // The second language line only where it helps: Hindi readers, or India.
  const sub = lang === "hi" ? w.en : settings.region === "IN" ? w.hi : "";
  return (
    <div className={`stamp stamp-${verdict} stamp-${size} ${animate ? "stamp-animate" : ""}`} aria-hidden="true">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="ink">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.55" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <div className="stamp-inner">
        <span className="stamp-main">{main}</span>
        {sub && <span className="stamp-sub">{sub}</span>}
      </div>
    </div>
  );
}
