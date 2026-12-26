import { LANGS } from "../i18n";
import { Link } from "../state/router";
import { clearHistory, resetAll, setSettings, useStore, useT, type LookupPref, type Motion, type TextSize } from "../state/store";
import { ThemeGrid } from "../components/ThemePicker";
import { RegionGrid } from "../components/RegionPicker";
import { navigate } from "../state/router";
import { useAiStatus } from "../lib/ai";
import { canSpeak, speak } from "../lib/speak";

export function SettingsPage() {
  const t = useT();
  const { settings, history } = useStore();
  const ai = useAiStatus();
  const seg = <T extends string | number>(value: T, options: Array<[T, string]>, set: (v: T) => void, label: string) => (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={String(v)} role="radio" aria-checked={value === v} className={value === v ? "on" : ""} onClick={() => set(v)}>
          {l}
        </button>
      ))}
    </div>
  );
  return (
    <div className="page">
      <h1>{t("Settings", "सेटिंग")}</h1>

      <nav className="more-tools" aria-label={t("More tools", "और टूल")}>
        <Link to="/call">{t("Live call coach", "लाइव कॉल कोच")}</Link>
        <Link to="/feed">{t("Community scam feed", "कम्युनिटी स्कैम फ़ीड")}</Link>
        <Link to="/extension">{t("Browser extension", "ब्राउज़र एक्सटेंशन")}</Link>
        <Link to="/family">{t("Set up for a parent", "माता-पिता के लिए सेट करें")}</Link>
      </nav>

      <h2>{t("Where you are", "आप कहाँ हैं")}</h2>
      <p className="muted small">{t("Sets the official websites, sender rules and helplines used in results.", "परिणामों में कौन-सी आधिकारिक साइटें और हेल्पलाइन दिखें।")}</p>
      <RegionGrid />

      <h2>{t("Reading and language", "पढ़ना और भाषा")}</h2>
      <div className="card settings">
        <Row label={t("Language", "भाषा")}>{seg(settings.lang, LANGS, (v) => setSettings({ lang: v }), t("Language", "भाषा"))}</Row>
        <Row label={t("Text size", "अक्षर का आकार")}>
          {seg<TextSize>(settings.textSize, [["normal", t("Normal", "सामान्य")], ["large", t("Large", "बड़ा")], ["xl", t("Extra large", "बहुत बड़ा")]], (v) => setSettings({ textSize: v }), t("Text size", "अक्षर का आकार"))}
        </Row>
        {canSpeak() && (
          <Row label={t("Read-aloud speed", "सुनने की गति")}>
            {seg<number>(
              settings.voiceRate,
              [
                [0.8, t("Slow", "धीमा")],
                [0.92, t("Normal", "सामान्य")],
                [1.05, t("Fast", "तेज़")],
              ],
              (v) => {
                setSettings({ voiceRate: v });
                speak(settings.lang === "hi" ? "यह आवाज़ की गति है।" : "This is the reading speed.", settings.lang === "hi", undefined, v);
              },
              t("Read-aloud speed", "सुनने की गति"),
            )}
          </Row>
        )}
      </div>

      <h2>{t("Motion and 3D", "एनिमेशन और 3D")}</h2>
      <div className="card settings">
        <Row label={t("Animation", "एनिमेशन")}>
          {seg<Motion>(settings.motion, [["full", t("Full", "पूरा")], ["reduced", t("Calm", "कम")], ["off", t("Off", "बंद")]], (v) => setSettings({ motion: v }), t("Animation", "एनिमेशन"))}
        </Row>
        <Toggle label={t("3D scene on the home screen", "होम स्क्रीन पर 3D दृश्य")} hint={t("Floating hook and bait. Turn off on older phones to save battery.", "तैरता हुक और चारा। पुराने फ़ोन पर बैटरी बचाने के लिए बंद करें।")} on={settings.scene3d} set={(v) => setSettings({ scene3d: v })} />
        <Toggle label={t("Opening animation", "शुरुआती एनिमेशन")} hint={t("Plays each time you open Unbait.", "हर बार Unbait खोलने पर।")} on={settings.intro} set={(v) => setSettings({ intro: v })} />
      </div>

      <h2>{t("Look", "रूप")}</h2>
      <ThemeGrid />

      <h2>{t("Checks", "जाँच")}</h2>
      <div className="card settings">
        <Toggle
          label={t("On-device AI", "डिवाइस पर AI")}
          hint={
            t("Compares messages with known scam patterns using a small model that runs in your browser (downloads ~23 MB once). Status: ", "छोटा मॉडल जो आपके ब्राउज़र में चलता है (एक बार ~23 MB)। स्थिति: ") +
            ({ off: t("off", "बंद"), idle: t("not loaded yet", "अभी लोड नहीं"), loading: t("loading", "लोड हो रहा"), ready: t("ready", "तैयार"), error: t("unavailable", "उपलब्ध नहीं") } as const)[ai.state]
          }
          on={settings.ai}
          set={(v) => setSettings({ ai: v })}
        />
        <Row label={t("Live link lookup", "लाइव लिंक जाँच")} hint={t("Checks a link's age, redirects and page on our server. Only the link is sent.", "लिंक की उम्र, रीडायरेक्ट और पेज हमारे सर्वर पर जाँचे जाते हैं। सिर्फ़ लिंक भेजा जाता है।")}>
          {seg<LookupPref>(settings.lookup, [["ask", t("Ask me", "पूछें")], ["always", t("Always", "हमेशा")], ["never", t("Never", "कभी नहीं")]], (v) => setSettings({ lookup: v }), t("Live link lookup", "लाइव लिंक जाँच"))}
        </Row>
        <Toggle label={t("Keep history on this device", "इस डिवाइस पर इतिहास रखें")} hint={t("Saved only in this browser. Passwords are never saved. Turning it off deletes it.", "केवल इस ब्राउज़र में। पासवर्ड कभी सेव नहीं होते।")} on={settings.history} set={(v) => setSettings({ history: v })} />
      </div>

      <h2>{t("Recent checks", "हाल की जाँच")}</h2>
      {history.length === 0 ? (
        <p className="muted">{t("Nothing yet.", "अभी कुछ नहीं।")}</p>
      ) : (
        <>
          <ul className="history">
            {history.map((h) => (
              <li key={h.id}>
                <button onClick={() => navigate(`/?k=${h.kind}&m=${encodeURIComponent(h.text)}&s=${encodeURIComponent(h.sender)}`)}>
                  <span className={`dot v-${h.verdict}`} aria-label={h.verdict} />
                  <span className="h-kind">{h.kind}</span>
                  <span className="h-text">{h.text}</span>
                  <span className="muted">{new Date(h.at).toLocaleDateString()}</span>
                </button>
              </li>
            ))}
          </ul>
          <button className="btn ghost" onClick={clearHistory}>
            {t("Clear history", "इतिहास मिटाएँ")}
          </button>
        </>
      )}
      <h2>{t("Privacy", "गोपनीयता")}</h2>
      <p>
        {t(
          "Messages, e-mails, QR codes and phone numbers are checked in your browser and never uploaded. Two things use the internet, only when you ask: the live link lookup sends the link alone to our server, and the password leak check sends 5 characters of a scrambled code to Have I Been Pwned. No account, no tracking, no ads.",
          "संदेश, ईमेल, QR और नंबर आपके ब्राउज़र में ही जाँचे जाते हैं। लाइव लिंक जाँच सिर्फ़ लिंक भेजती है, और पासवर्ड जाँच कोड के 5 अक्षर। कोई खाता, ट्रैकिंग या विज्ञापन नहीं।",
        )}
      </p>
      <div className="row">
        <button className="btn ghost" onClick={() => (navigate("/"), location.reload())}>
          {t("Replay the opening", "शुरुआत फिर देखें")}
        </button>
        <button className="btn ghost" onClick={() => confirm(t("Reset all settings and history?", "सभी सेटिंग और इतिहास रीसेट करें?")) && resetAll()}>
          {t("Reset everything", "सब रीसेट करें")}
        </button>
      </div>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="set-row">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      {children}
    </div>
  );
}
function Toggle({ label, hint, on, set }: { label: string; hint: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="set-row toggle">
      <span>
        {label}
        <small>{hint}</small>
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} />
    </label>
  );
}
