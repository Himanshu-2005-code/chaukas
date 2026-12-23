import { useEffect } from "react";
import { Logo } from "./Logo";
import { Stamp } from "./Stamp";

/**
 * Opening: a scam message arrives, the watchful eye opens, and the message
 * is stamped. Plays once per visit (each time the app is opened). Tap to skip.
 */
export function Intro({ onDone, lang }: { onDone: () => void; lang: "en" | "hi" }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2700);
    return () => clearTimeout(id);
  }, [onDone]);
  return (
    <div className="intro" onClick={onDone} role="presentation">
      <div className="intro-stage" aria-hidden="true">
        <div className="intro-msg">
          <span>{lang === "hi" ? "आपका KYC आज बंद हो जाएगा। तुरंत इस लिंक पर अपडेट करें…" : "Your KYC expires today. Update now at this link or your account will be blocked…"}</span>
          <div className="intro-stamp">
            <Stamp verdict="scam" lang={lang} />
          </div>
        </div>
        <div className="intro-mark">
          <Logo size={72} />
          <p className="intro-word">{lang === "hi" ? "चौकस" : "Chaukas"}</p>
          <p className="intro-tag">{lang === "hi" ? "भेजने से पहले, जाँचें।" : "Check before you click."}</p>
        </div>
      </div>
      <button className="intro-skip" onClick={onDone}>
        {lang === "hi" ? "छोड़ें" : "Skip"}
      </button>
    </div>
  );
}
