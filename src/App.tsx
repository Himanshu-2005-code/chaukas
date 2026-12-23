import { useEffect, useState } from "react";
import { Link, useRoute } from "./state/router";
import { setSettings, useStore, useT } from "./state/store";
import { setAiEnabled, useAiStatus } from "./lib/ai";
import { CheckPage } from "./pages/CheckPage";
import { LibraryPage } from "./pages/LibraryPage";
import { QuizPage } from "./pages/QuizPage";
import { HelpPage } from "./pages/HelpPage";
import { AccuracyPage } from "./pages/AccuracyPage";
import { SettingsPage } from "./pages/SettingsPage";
import { Intro } from "./components/Intro";
import { Logo } from "./components/Logo";

const INTRO_KEY = "chaukas.introAt";

// A family set-up link (?setup=family) switches to Hindi and big text once.
let familyWelcome = false;
try {
  const q = new URLSearchParams(location.search);
  if (q.get("setup") === "family") {
    setSettings({ lang: "hi", bigText: true });
    familyWelcome = true;
    q.delete("setup");
    history.replaceState(null, "", location.pathname + (q.toString() ? `?${q}` : "") + location.hash);
  }
} catch {
  /* ignore */
}
function shouldShowIntro() {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (navigator.webdriver) return false;
    const last = Number(localStorage.getItem(INTRO_KEY) ?? 0);
    return Date.now() - last > 30 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function App() {
  const { settings } = useStore();
  const t = useT();
  const { parts } = useRoute();
  const ai = useAiStatus();
  const [intro, setIntro] = useState(shouldShowIntro);
  const [welcome, setWelcome] = useState(familyWelcome);

  useEffect(() => setAiEnabled(settings.ai), [settings.ai]);
  const dark = settings.theme === "dark" || (settings.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = dark ? "dark" : "light";
    root.classList.toggle("big", settings.bigText);
    root.lang = settings.lang;
  }, [dark, settings.bigText, settings.lang]);

  const page = parts[0] ?? "";
  const nav = [
    { to: "/", id: "", icon: "🛡️", label: t("Check", "जाँचें") },
    { to: "/library", id: "library", icon: "📚", label: t("Scams", "ठगी") },
    { to: "/quiz", id: "quiz", icon: "🎯", label: t("Quiz", "क्विज़") },
    { to: "/help", id: "help", icon: "🆘", label: t("Help", "मदद") },
    { to: "/settings", id: "settings", icon: "⚙️", label: t("More", "और") },
  ];

  return (
    <>
      {intro && (
        <Intro
          onDone={() => {
            try {
              localStorage.setItem(INTRO_KEY, String(Date.now()));
            } catch {
              /* ignore */
            }
            setIntro(false);
          }}
        />
      )}
      <a className="skip" href="#main">
        {t("Skip to content", "सामग्री पर जाएँ")}
      </a>
      <header className="top">
        <Link to="/" className="brand">
          <Logo size={30} />
          <span>
            Chaukas <small>{t("scam checker", "ठगी जाँच")}</small>
          </span>
        </Link>
        <div className="top-actions">
          <span className={`ai-pill ai-${ai.state}`} title={t("On-device AI status", "AI की स्थिति")}>
            AI {ai.state === "ready" ? "●" : ai.state === "loading" ? "…" : ai.state === "off" ? t("off", "बंद") : "○"}
          </span>
          <button className="lang" onClick={() => setSettings({ lang: settings.lang === "en" ? "hi" : "en" })} title="Switch language">
            {settings.lang === "en" ? "हिन्दी" : "English"}
          </button>
          <button
            className="theme"
            aria-label={t("Switch theme", "थीम बदलें")}
            onClick={() => setSettings({ theme: dark ? "light" : "dark" })}
          >
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </header>
      <main id="main" key={page} className="fade">
        {welcome && (
          <div className="welcome-banner" role="status">
            <p>
              {t("Your family set up Chaukas for you. Paste any doubtful message below and press the big button.", "आपके परिवार ने आपके लिए चौकस सेट किया है। कोई भी शक वाला संदेश नीचे पेस्ट करें और बड़ा बटन दबाएँ।")}
            </p>
            <button className="btn" onClick={() => setWelcome(false)}>
              {t("OK", "ठीक है")}
            </button>
          </div>
        )}
        {page === "" && <CheckPage />}
        {page === "library" && <LibraryPage type={parts[1]} />}
        {page === "quiz" && <QuizPage />}
        {page === "help" && <HelpPage />}
        {page === "accuracy" && <AccuracyPage />}
        {page === "settings" && <SettingsPage />}
        {!["", "library", "quiz", "help", "accuracy", "settings"].includes(page) && (
          <div className="page center">
            <h1>{t("Page not found", "पेज नहीं मिला")}</h1>
            <Link to="/">{t("Go to the checker", "जाँच पर जाएँ")}</Link>
          </div>
        )}
        <footer className="foot">
          <Link to="/accuracy">{t("How accurate is it?", "कितना सही है?")}</Link> · <Link to="/help">1930</Link> ·{" "}
          <a href="https://github.com/Himanshu-2005-code/chaukas" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <p>{t("Runs on your device. Guidance, not a guarantee.", "आपके डिवाइस पर चलता है। मार्गदर्शन, गारंटी नहीं।")}</p>
        </footer>
      </main>
      <nav className="tabs" aria-label="Main">
        {nav.map((n) => (
          <Link key={n.id} to={n.to} className={page === n.id ? "on" : ""} aria-current={page === n.id ? "page" : undefined}>
            <span aria-hidden="true">{n.icon}</span>
            {n.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
