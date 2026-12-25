import { useState } from "react";
import { Copy, DiceFive, Eye, EyeSlash, ShieldCheck, Warning } from "@phosphor-icons/react";
import { makePassphrase, passwordStrength } from "../engine/password";
import { pwnedCount } from "../lib/pwned";
import { useT } from "../state/store";

/**
 * Password check: strength is worked out on this device; the breach check
 * sends only the first 5 characters of the password's SHA-1 hash. The
 * password is never stored, never put in history and never leaves the page.
 */
export function PasswordPanel() {
  const t = useT();
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [breach, setBreach] = useState<{ state: "idle" | "checking" | "done" | "error"; count?: number }>({ state: "idle" });
  const [phrase, setPhrase] = useState("");
  const [copied, setCopied] = useState(false);
  const s = passwordStrength(pw);

  async function check() {
    if (!pw) return;
    setBreach({ state: "checking" });
    try {
      setBreach({ state: "done", count: await pwnedCount(pw) });
    } catch {
      setBreach({ state: "error" });
    }
  }

  return (
    <div className="composer password-panel">
      <label htmlFor="pw" className="field-label">
        {t("Type a password to test", "जाँचने के लिए पासवर्ड लिखें")}
      </label>
      <div className="pw-row">
        <input
          id="pw"
          className="big-input mono"
          type={show ? "text" : "password"}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={pw}
          onChange={(e) => (setPw(e.target.value), setBreach({ state: "idle" }))}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void check())}
        />
        <button type="button" className="pill-btn round" aria-label={show ? t("Hide password", "पासवर्ड छुपाएँ") : t("Show password", "पासवर्ड दिखाएँ")} onClick={() => setShow((v) => !v)}>
          {show ? <EyeSlash size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
      {pw && (
        <div className={`pw-meter s${s.score}`} data-testid="pw-meter">
          <div className="pw-bars" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={i <= s.score ? "on" : ""} />
            ))}
          </div>
          <p>
            <strong>{t(s.label, s.labelHi)}.</strong> {s.crackTime === "instantly" ? t("A cracking rig would guess it instantly.", "कंप्यूटर इसे तुरंत तोड़ देगा।") : t(`A fast cracking rig would need about ${s.crackTime}.`, `तेज़ कंप्यूटर को लगभग ${s.crackTime} लगेंगे।`)}
          </p>
          {s.tips.length > 0 && (
            <ul>
              {s.tips.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="composer-bar">
        <button className="go" type="button" onClick={() => void check()} disabled={!pw || breach.state === "checking"}>
          <ShieldCheck size={24} weight="fill" aria-hidden="true" />
          {breach.state === "checking" ? t("Checking…", "जाँच हो रही है…") : t("Check if it leaked", "लीक हुआ या नहीं जाँचें")}
        </button>
      </div>
      {breach.state === "done" && (
        <p className={`pw-result ${breach.count ? "bad" : "good"}`} role="status" data-testid="pw-breach">
          {breach.count ? <Warning size={20} weight="fill" aria-hidden="true" /> : <ShieldCheck size={20} weight="fill" aria-hidden="true" />}
          {breach.count
            ? t(`Found in ${breach.count.toLocaleString()} leaked passwords. Stop using it everywhere and change it now.`, `${breach.count.toLocaleString()} लीक पासवर्ड में मिला। इसे हर जगह बदलें।`)
            : t("Not found in any known data breach. Use it for one account only.", "किसी ज्ञात लीक में नहीं मिला। इसे सिर्फ़ एक खाते के लिए इस्तेमाल करें।")}
        </p>
      )}
      {breach.state === "error" && <p className="hint">{t("The breach check couldn't be reached. Strength is still shown above.", "लीक की जाँच नहीं हो सकी।")}</p>}
      <p className="field-hint">
        {t(
          "Strength is worked out on your device. The leak check sends only the first 5 characters of a scrambled code (SHA-1 hash) to Have I Been Pwned, so the password itself never leaves this page, and nothing is saved.",
          "मज़बूती आपके डिवाइस पर जाँची जाती है। लीक जाँच में पासवर्ड नहीं, सिर्फ़ उसके कोड के पहले 5 अक्षर भेजे जाते हैं। कुछ सेव नहीं होता।",
        )}
      </p>
      <div className="phrase">
        <h3>{t("Need a strong one?", "मज़बूत पासवर्ड चाहिए?")}</h3>
        <p className="muted small">{t("Five random words are easy to remember and very hard to guess.", "पाँच अनजान शब्द याद रखना आसान, अंदाज़ा लगाना बहुत मुश्किल।")}</p>
        <div className="pw-row">
          <code className="phrase-out" data-testid="phrase">
            {phrase || "—"}
          </code>
          <button type="button" className="btn" onClick={() => (setPhrase(makePassphrase()), setCopied(false))}>
            <DiceFive size={20} aria-hidden="true" /> {t("Make one", "बनाएँ")}
          </button>
          {phrase && (
            <button
              type="button"
              className="btn ghost"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(phrase);
                  setCopied(true);
                } catch {
                  /* ignore */
                }
              }}
            >
              <Copy size={20} aria-hidden="true" /> {copied ? t("Copied", "कॉपी हुआ") : t("Copy", "कॉपी")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
