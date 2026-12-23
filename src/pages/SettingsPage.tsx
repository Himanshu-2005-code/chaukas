import { clearHistory, setSettings, useStore, useT, type Theme } from "../state/store";
import { navigate } from "../state/router";
import { useAiStatus } from "../lib/ai";

export function SettingsPage() {
  const t = useT();
  const { settings, history } = useStore();
  const ai = useAiStatus();
  return (
    <div className="page">
      <h1>{t("Settings", "सेटिंग")}</h1>
      <div className="card settings">
        <Row label={t("Language", "भाषा")}>
          <div className="seg">
            <button className={settings.lang === "en" ? "on" : ""} onClick={() => setSettings({ lang: "en" })}>
              English
            </button>
            <button className={settings.lang === "hi" ? "on" : ""} onClick={() => setSettings({ lang: "hi" })}>
              हिन्दी
            </button>
          </div>
        </Row>
        <Row label={t("Theme", "थीम")}>
          <div className="seg">
            {(["system", "light", "dark"] as Theme[]).map((th) => (
              <button key={th} className={settings.theme === th ? "on" : ""} onClick={() => setSettings({ theme: th })}>
                {th === "system" ? t("Auto", "ऑटो") : th === "light" ? t("Light", "लाइट") : t("Dark", "डार्क")}
              </button>
            ))}
          </div>
        </Row>
        <Toggle label={t("Large text", "बड़े अक्षर")} hint={t("Easier to read for parents and grandparents.", "माता-पिता और बुज़ुर्गों के लिए पढ़ना आसान।")} on={settings.bigText} set={(v) => setSettings({ bigText: v })} />
        <Toggle
          label={t("On-device AI", "डिवाइस पर AI")}
          hint={
            t("Compares messages with known scam patterns using a small model that runs in your browser (downloads ~23 MB once). Status: ", "छोटा मॉडल जो आपके ब्राउज़र में चलता है (एक बार ~23 MB)। स्थिति: ") +
            ({ off: t("off", "बंद"), idle: t("not loaded yet", "अभी लोड नहीं"), loading: t("loading", "लोड हो रहा"), ready: t("ready", "तैयार"), error: t("unavailable", "उपलब्ध नहीं") } as const)[ai.state]
          }
          on={settings.ai}
          set={(v) => setSettings({ ai: v })}
        />
        <Toggle label={t("Keep history on this device", "इस डिवाइस पर इतिहास रखें")} hint={t("Saved only in this browser. Turning it off deletes it.", "केवल इस ब्राउज़र में। बंद करने पर मिट जाता है।")} on={settings.history} set={(v) => setSettings({ history: v })} />
      </div>

      <h2>{t("Recent checks", "हाल की जाँच")}</h2>
      {history.length === 0 ? (
        <p className="muted">{t("Nothing yet.", "अभी कुछ नहीं।")}</p>
      ) : (
        <>
          <ul className="history">
            {history.map((h) => (
              <li key={h.id}>
                <button onClick={() => navigate(`/?m=${encodeURIComponent(h.text)}&s=${encodeURIComponent(h.sender)}`)}>
                  <span className={`dot v-${h.verdict}`} aria-label={h.verdict} />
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
      <p>{t("Messages are checked in your browser. Chaukas has no server, no account and no tracking. The only download is the AI model, from Hugging Face, the first time AI runs.", "संदेश आपके ब्राउज़र में ही जाँचे जाते हैं। कोई सर्वर, खाता या ट्रैकिंग नहीं। केवल AI मॉडल पहली बार Hugging Face से डाउनलोड होता है।")}</p>
      <button className="btn ghost" onClick={() => (sessionStorage.removeItem("chaukas.introSeen"), navigate("/"), location.reload())}>
        {t("Replay the opening animation", "शुरुआती एनिमेशन फिर देखें")}
      </button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="set-row">
      <span>{label}</span>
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
