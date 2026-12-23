import { useEffect, useState } from "react";
import { ShieldCheck, BookOpen, Target, LifeBuoy, Settings as Cog, Moon, Sun } from "lucide-react";
import { Link, useRoute } from "./state/router";
import { setSettings, useStore, useT } from "./state/store";
import { setAiEnabled, useAiStatus } from "./lib/ai";
import { CheckPage } from "./pages/CheckPage";
import { ResultPage } from "./pages/ResultPage";
import { LibraryPage } from "./pages/LibraryPage";
import { QuizPage } from "./pages/QuizPage";
import { HelpPage } from "./pages/HelpPage";
import { AccuracyPage } from "./pages/AccuracyPage";
import { SettingsPage } from "./pages/SettingsPage";
import { WhyPage } from "./pages/WhyPage";
import { FamilyPage } from "./pages/FamilyPage";
import { Intro } from "./components/Intro";
import { Logo } from "./components/Logo";

export const INTRO_KEY = "chaukas.introSeen";
function shouldShowIntro() {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (navigator.webdriver) return false;
    // Once each time the app is opened (per tab session), not on every screen change.
    return !sessionStorage.getItem(INTRO_KEY);
  } catch {
    return false;
  }
}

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

const PAGES = ["", "result", "library", "quiz", "help", "accuracy", "settings", "why", "family"];

export default function App() {
  const { settings } = useStore();
  const t = useT();
  const { parts } = useRoute();
  const ai = useAiStatus();
  const [intro, setIntro] = useState(shouldShowIntro);
  const [welcome, setWelcome] = useState(familyWelcome);
  const dark = settings.theme === "dark" || (settings.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => setAiEnabled(settings.ai), [settings.ai]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = dark ? "dark" : "light";
    root.classList.toggle("big", settings.bigText);
    root.lang = settings.lang;
  }, [dark, settings.bigText, settings.lang]);

  const page = parts[0] ?? "";
  const nav = [
    { to: "/", id: "", Icon: ShieldCheck, label: t("Check", "जाँचें") },
    { to: "/library", id: "library", Icon: BookOpen, label: t("Learn", "सीखें") },
    { to: "/quiz", id: "quiz", Icon: Target, label: t("Quiz", "क्विज़") },
    { to: "/help", id: "help", Icon: LifeBuoy, label: t("Help", "मदद") },
    { to: "/settings", id: "settings", Icon: Cog, label: t("More", "और") },
  ];

  return (
    <>
      {intro && (
        <Intro
          lang={settings.lang}
          onDone={() => {
            try {
              sessionStorage.setItem(INTRO_KEY, "1");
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
      {page !== "result" && (
        <header className="top">
          <Link to="/" className="brand">
            <Logo size={28} />
            <span>{settings.lang === "hi" ? "चौकस" : "Chaukas"}</span>
          </Link>
          <div className="top-actions">
            <span className={`ai-dot ai-${ai.state}`} title={t("On-device AI", "डिवाइस पर AI")}>
              AI
            </span>
            <button className="pill-btn" onClick={() => setSettings({ lang: settings.lang === "en" ? "hi" : "en" })} title="Switch language">
              {settings.lang === "en" ? "हिन्दी" : "English"}
            </button>
            <button className="pill-btn round" aria-label={t("Switch theme", "थीम बदलें")} onClick={() => setSettings({ theme: dark ? "light" : "dark" })}>
              {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
          </div>
        </header>
      )}
      <main id="main" className={page === "result" ? "main-result" : ""}>
        {welcome && (
          <div className="welcome-banner" role="status">
            <p>{t("Your family set up Chaukas for you. Paste any doubtful message below and press the big button.", "आपके परिवार ने आपके लिए चौकस सेट किया है। कोई भी शक वाला संदेश नीचे पेस्ट करें और बड़ा बटन दबाएँ।")}</p>
            <button className="pill-btn" onClick={() => setWelcome(false)}>
              {t("OK", "ठीक है")}
            </button>
          </div>
        )}
        {page === "" && <CheckPage />}
        {page === "result" && <ResultPage />}
        {page === "library" && <LibraryPage type={parts[1]} />}
        {page === "quiz" && <QuizPage />}
        {page === "help" && <HelpPage />}
        {page === "accuracy" && <AccuracyPage />}
        {page === "settings" && <SettingsPage />}
        {page === "why" && <WhyPage />}
        {page === "family" && <FamilyPage />}
        {!PAGES.includes(page) && (
          <div className="page">
            <h1>{t("Page not found", "पेज नहीं मिला")}</h1>
            <Link to="/">{t("Go to the checker", "जाँच पर जाएँ")}</Link>
          </div>
        )}
        {page !== "result" && (
          <footer className="foot">
            <Link to="/accuracy">{t("How accurate is it?", "कितना सही है?")}</Link>
            <Link to="/why">{t("Why Chaukas", "चौकस क्यों")}</Link>
            <a href="https://github.com/Himanshu-2005-code/chaukas" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </footer>
        )}
      </main>
      {page !== "result" && (
        <nav className="tabs" aria-label="Main">
          {nav.map(({ to, id, Icon, label }) => (
            <Link key={id} to={to} className={page === id ? "on" : ""} aria-current={page === id ? "page" : undefined}>
              <Icon size={22} strokeWidth={page === id ? 2.4 : 1.8} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
