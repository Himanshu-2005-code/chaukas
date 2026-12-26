import { useEffect, useState } from "react";
import { IconContext, ShieldCheckered, BookOpenText, Target, Lifebuoy, DotsThreeCircle, Palette } from "@phosphor-icons/react";
import { ThemePicker } from "./components/ThemePicker";
import { RegionPicker } from "./components/RegionPicker";
import { Link, useRoute } from "./state/router";
import { motionLevel, setSettings, useStore, useT } from "./state/store";
import { setAiEnabled, useAiStatus } from "./lib/ai";
import { REGIONS } from "./engine/regions";
import type { RegionId } from "./engine/types";
import { CheckPage } from "./pages/CheckPage";
import { ResultPage } from "./pages/ResultPage";
import { ReportPage } from "./pages/ReportPage";
import { LibraryPage } from "./pages/LibraryPage";
import { QuizPage } from "./pages/QuizPage";
import { HelpPage } from "./pages/HelpPage";
import { AccuracyPage } from "./pages/AccuracyPage";
import { SettingsPage } from "./pages/SettingsPage";
import { WhyPage } from "./pages/WhyPage";
import { FamilyPage } from "./pages/FamilyPage";
import { CallPage } from "./pages/CallPage";
import { FeedPage } from "./pages/FeedPage";
import { ExtensionPage } from "./pages/ExtensionPage";
import { Intro } from "./components/Intro";
import { Logo } from "./components/Logo";
import { LANGS, isRtl, type Lang } from "./i18n";

function shouldShowIntro() {
  try {
    if (navigator.webdriver) return false;
    const s = JSON.parse(localStorage.getItem("unbait.v1") ?? "{}").settings ?? {};
    if (s.intro === false || s.motion === "off") return false;
    return motionLevel() === "full";
  } catch {
    return true;
  }
}

// A family set-up link (?setup=family&lang=hi&region=IN) switches to big text once.
let familyWelcome = false;
try {
  const q = new URLSearchParams(location.search);
  if (q.get("setup") === "family") {
    const lang = LANGS.find(([v]) => v === q.get("lang"))?.[0];
    const region = q.get("region")?.toUpperCase() as RegionId | undefined;
    setSettings({ textSize: "large", ...(lang ? { lang } : {}), ...(region && region in REGIONS ? { region } : {}) });
    familyWelcome = true;
    ["setup", "lang", "region"].forEach((k) => q.delete(k));
    history.replaceState(null, "", location.pathname + (q.toString() ? `?${q}` : "") + location.hash);
  }
} catch {
  /* ignore */
}

const PAGES = ["", "result", "report", "library", "quiz", "help", "accuracy", "settings", "why", "family", "call", "feed", "extension"];

export default function App() {
  const { settings } = useStore();
  const t = useT();
  const { parts } = useRoute();
  const ai = useAiStatus();
  const [intro, setIntro] = useState(shouldShowIntro);
  const [welcome, setWelcome] = useState(familyWelcome);
  const [picker, setPicker] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [systemDark, setSystemDark] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  const skin = settings.theme === "auto" ? (systemDark ? "night" : "ink") : settings.theme;
  const dark = skin === "night" || skin === "neon";
  const region = REGIONS[settings.region];

  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSystemDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => setAiEnabled(settings.ai), [settings.ai]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = skin;
    root.dataset.motion = motionLevel(settings);
    root.dataset.text = settings.textSize;
    root.classList.toggle("is-dark", dark);
    root.classList.toggle("big", settings.textSize !== "normal");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim() || "#eef1f6");
    root.lang = settings.lang;
    root.dir = isRtl(settings.lang) ? "rtl" : "ltr";
  }, [skin, dark, settings]);

  const page = parts[0] ?? "";
  const bare = page === "result" || page === "report";
  const nav = [
    { to: "/", id: "", Icon: ShieldCheckered, label: t("Check", "जाँचें") },
    { to: "/library", id: "library", Icon: BookOpenText, label: t("Learn", "सीखें") },
    { to: "/quiz", id: "quiz", Icon: Target, label: t("Quiz", "क्विज़") },
    { to: "/help", id: "help", Icon: Lifebuoy, label: t("Help", "मदद") },
    { to: "/settings", id: "settings", Icon: DotsThreeCircle, label: t("More", "और") },
  ];

  return (
    <IconContext.Provider value={{ weight: "duotone" }}>
      {picker && <ThemePicker onClose={() => setPicker(false)} />}
      {regionOpen && <RegionPicker onClose={() => setRegionOpen(false)} />}
      {intro && <Intro lang={settings.lang} onDone={() => setIntro(false)} />}
      <a className="skip" href="#main">
        {t("Skip to content", "सामग्री पर जाएँ")}
      </a>
      {!bare && (
        <header className="top">
          <Link to="/" className="brand">
            <Logo size={30} />
            <span>Unbait</span>
          </Link>
          <div className="top-actions">
            <span className={`ai-dot ai-${ai.state}`} title={t("On-device AI", "डिवाइस पर AI")}>
              AI
            </span>
            <button className="pill-btn region-pill" onClick={() => setRegionOpen(true)} aria-label={t(`Region: ${region.name}. Change`, `क्षेत्र: ${region.nameHi}। बदलें`)}>
              <span aria-hidden="true">{region.flag}</span> {settings.region}
            </button>
            <select className="pill-btn lang-select" value={settings.lang} onChange={(e) => setSettings({ lang: e.target.value as Lang })} aria-label="Language">
              {LANGS.map(([v, l]) => (
                <option key={v} value={v} lang={v}>
                  {l}
                </option>
              ))}
            </select>
            <button className="pill-btn round" aria-label={t("Choose a look", "रूप चुनें")} onClick={() => setPicker(true)}>
              <Palette size={20} weight="duotone" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}
      <main id="main" className={bare ? "main-result" : ""}>
        {welcome && (
          <div className="welcome-banner" role="status">
            <p>{t("Your family set up Unbait for you. Paste any doubtful message below and press the big button.", "आपके परिवार ने आपके लिए Unbait सेट किया है। कोई भी शक वाला संदेश नीचे पेस्ट करें और बड़ा बटन दबाएँ।")}</p>
            <button className="pill-btn" onClick={() => setWelcome(false)}>
              {t("OK", "ठीक है")}
            </button>
          </div>
        )}
        {page === "" && <CheckPage onRegion={() => setRegionOpen(true)} />}
        {page === "result" && <ResultPage />}
        {page === "report" && <ReportPage />}
        {page === "library" && <LibraryPage type={parts[1]} />}
        {page === "quiz" && <QuizPage />}
        {page === "help" && <HelpPage onRegion={() => setRegionOpen(true)} />}
        {page === "accuracy" && <AccuracyPage />}
        {page === "settings" && <SettingsPage />}
        {page === "why" && <WhyPage />}
        {page === "family" && <FamilyPage />}
        {page === "call" && <CallPage />}
        {page === "feed" && <FeedPage />}
        {page === "extension" && <ExtensionPage />}
        {!PAGES.includes(page) && (
          <div className="page">
            <h1>{t("Page not found", "पेज नहीं मिला")}</h1>
            <Link to="/">{t("Go to the checker", "जाँच पर जाएँ")}</Link>
          </div>
        )}
        {!bare && (
          <footer className="foot">
            <Link to="/accuracy">{t("How accurate is it?", "कितना सही है?")}</Link>
            <Link to="/feed">{t("Community feed", "कम्युनिटी फ़ीड")}</Link>
            <Link to="/call">{t("Call coach", "कॉल कोच")}</Link>
            <Link to="/extension">{t("Browser extension", "ब्राउज़र एक्सटेंशन")}</Link>
            <Link to="/why">{t("Why Unbait", "Unbait क्यों")}</Link>
            <a href="https://github.com/Himanshu-2005-code/chaukas" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </footer>
        )}
      </main>
      {!bare && (
        <nav className="tabs" aria-label="Main">
          {nav.map(({ to, id, Icon, label }) => (
            <Link key={id} to={to} className={page === id ? "on" : ""} aria-current={page === id ? "page" : undefined}>
              <Icon size={26} weight={page === id ? "fill" : "duotone"} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </IconContext.Provider>
  );
}
