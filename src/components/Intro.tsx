import { tr, type Lang } from "../i18n";
import { useEffect } from "react";
import { Logo } from "./Logo";
import { Stamp } from "./Stamp";

/**
 * Opening: a scam text dangles on a hook like bait, gets stamped SCAM, the
 * line snaps and the bait drops away, leaving the Unbait wordmark.
 * Plays each time the app is opened. Tap or press any key to skip.
 */
export function Intro({ onDone, lang }: { onDone: () => void; lang: Lang }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2900);
    const key = () => onDone();
    addEventListener("keydown", key);
    return () => (clearTimeout(id), removeEventListener("keydown", key));
  }, [onDone]);
  return (
    <div className="intro" onClick={onDone} role="presentation" data-testid="intro">
      <div className="intro-stage" aria-hidden="true">
        <div className="intro-rig">
          <span className="intro-line" />
          <svg className="intro-hook" width="70" height="96" viewBox="0 0 70 96">
            <circle cx="22" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="5" />
            <path d="M22 14v50a16 16 0 0 0 32 0V50" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M54 50l-8 8" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
          </svg>
          <div className="intro-msg">
            <span>{lang === "hi" ? "आपका पार्सल रुका है। $1.99 फ़ीस भरें: usps-redeliver.top" : "Your parcel is on hold. Pay the $1.99 fee: usps-redeliver.top"}</span>
            <div className="intro-stamp">
              <Stamp verdict="scam" lang={lang} />
            </div>
          </div>
        </div>
        <div className="intro-mark">
          <Logo size={76} />
          <p className="intro-word">Unbait</p>
          <p className="intro-tag">{tr(lang, "Check it before you bite.", "फँसने से पहले जाँचें।")}</p>
        </div>
      </div>
      <button className="intro-skip" onClick={onDone}>
        {tr(lang, "Skip", "छोड़ें")}
      </button>
    </div>
  );
}
