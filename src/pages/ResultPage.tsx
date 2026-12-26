import { useEffect, useState } from "react";
import {
  ArrowLeft,
  SpeakerHigh as Volume2,
  Stop as Square,
  ImageSquare as ImageDown,
  UsersThree as Users,
  Phone,
  ArrowSquareOut as ExternalLink,
  LinkSimple as Link2,
  UserCircle as UserRound,
  Sparkle as Sparkles,
  CheckCircle as CheckCircle2,
  FilePdf,
  Globe,
  EnvelopeSimple,
  QrCode,
  Warning,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { ScamIcon } from "../components/ScamIcon";
import { SCAMS } from "../data/scams";
import { runLookup, useCheck, type LookupState } from "../state/check";
import { useStore, useT } from "../state/store";
import { Link, navigate } from "../state/router";
import { Highlighted } from "../components/Highlighted";
import { Stamp } from "../components/Stamp";
import { buildWarning } from "../components/warning";
import { canSpeak, speak, spokenText, stopSpeaking } from "../lib/speak";
import { drawCard } from "../lib/card";
import { REGIONS, type Step } from "../engine/regions";
import type { Analysis, LookupReport } from "../engine/types";
import { ShareToFeed } from "../components/ShareToFeed";

type Tab = "why" | "todo" | "details";

const ACCENT: Record<string, string> = { IN: "en-IN", US: "en-US", GB: "en-GB", EU: "en-IE", CA: "en-CA", AU: "en-AU", SG: "en-SG", AE: "en-GB" };

export function ResultPage() {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const { a, text, ai, id, lookup, kind } = useCheck();
  const [tab, setTab] = useState<Tab>("why");
  const [lost, setLost] = useState<boolean | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (!a) navigate("/");
  }, [a]);
  if (!a) return null;

  const r = REGIONS[a.region];
  const info = a.type ? SCAMS.find((s) => s.type === a.type) : undefined;
  const noun = { message: t("message", "संदेश"), email: t("e-mail", "ईमेल"), link: t("link", "लिंक"), qr: t("QR code", "QR कोड"), phone: t("number", "नंबर") }[kind];
  const nounEn = { message: "message", email: "e-mail", link: "link", qr: "QR code", phone: "number" }[kind];
  const headline = {
    scam: t(`This ${nounEn} is likely a scam`, `यह ${noun} ठगी लगता है`),
    careful: t(`Be careful with this ${nounEn}`, `इस ${noun} में सावधान रहें`),
    safe: t("No red flags found", "कोई ख़तरे का संकेत नहीं"),
  }[a.verdict];
  const advice = {
    scam: kind === "phone" ? t("Don't call back, don't press keys, and never share a code.", "कॉल बैक न करें, कोई बटन न दबाएँ, कोई कोड न बताएँ।") : t("Don't reply, click, scan, pay or share any code.", "जवाब न दें, लिंक न खोलें, पैसे या कोड न दें।"),
    careful: t("Check with the real company, using a number or site you find yourself, before you do anything.", "कुछ करने से पहले असली कंपनी से पूछें।"),
    safe: t("Nothing suspicious found. Still, never share a code or PIN.", "कुछ संदिग्ध नहीं मिला। फिर भी कोड या PIN कभी न बताएँ।"),
  }[a.verdict];
  const aiLine =
    ai.kind === "pending"
      ? t("On-device AI is double-checking…", "AI दोबारा जाँच रहा है…")
      : ai.kind === "match"
        ? ai.safe
          ? t(`AI: reads like genuine messages (${Math.round(ai.similarity * 100)}% match)`, `AI: असली संदेशों जैसा (${Math.round(ai.similarity * 100)}% मेल)`)
          : t(`AI: ${Math.round(ai.similarity * 100)}% match with a known scam`, `AI: जानी-पहचानी ठगी से ${Math.round(ai.similarity * 100)}% मेल`)
        : ai.kind === "off"
          ? t("Checked with red-flag rules (AI is off)", "नियमों से जाँचा (AI बंद है)")
          : ai.kind === "skipped"
            ? t(`Checked with ${r.name} rules`, `${r.nameHi} के नियमों से जाँचा`)
            : t("Checked with red-flag rules (AI not available)", "नियमों से जाँचा (AI उपलब्ध नहीं)");

  const readAloud = () => {
    if (speaking) return (stopSpeaking(), setSpeaking(false));
    setSpeaking(true);
    speak(spokenText(a, hi), hi, () => setSpeaking(false), settings.voiceRate, ACCENT[a.region]);
  };
  const sharePicture = async () => {
    const blob = await drawCard(a, text, info ? (hi ? info.nameHi : info.name) : undefined, hi);
    if (!blob) return;
    const file = new File([blob], "unbait-scam-alert.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Scam alert" });
        return;
      } catch {
        /* cancelled */
      }
    }
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = "unbait-scam-alert.png";
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setNote(t("Picture saved. Send it to your family group.", "चित्र सेव हुआ। परिवार ग्रुप में भेजें।"));
  };
  const warnFamily = async () => {
    const msg = buildWarning(a, info?.name, info?.nameHi);
    if (navigator.share) {
      try {
        await navigator.share({ text: msg });
        return;
      } catch {
        /* cancelled */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  const firstLink = a.links[0]?.url ?? (a.qr?.kind === "url" ? a.qr.raw : null);

  return (
    <div className={`result-page v-${a.verdict}`} data-testid="result" key={id}>
      <header className="verdict-band">
        <button className="back" onClick={() => navigate(`/?k=${kind}`)}>
          <ArrowLeft size={20} weight="bold" aria-hidden="true" /> {t("Check another", "दूसरा जाँचें")}
        </button>
        <div className="verdict-row">
          <Stamp verdict={a.verdict} lang={settings.lang} />
          <div className="risk" aria-label={`Risk ${a.risk} out of 100`}>
            <span className="risk-num" data-testid="risk">
              {a.risk}
            </span>
            <span className="risk-of">/100 {t("risk", "जोखिम")}</span>
          </div>
        </div>
        <h1 data-testid="verdict">{headline}</h1>
        <p className="advice">{advice}</p>
        {info && (
          <p className="kind">
            <ScamIcon type={info.type} size={22} /> {t("Looks like", "प्रकार")}: <Link to={`/library/${info.type}`}>{hi ? info.nameHi : info.name}</Link>
          </p>
        )}
        <p className="ai-line">
          <Sparkles size={14} aria-hidden="true" /> {aiLine}
          {lookup.kind === "loading" && <> · {t("looking the link up live…", "लिंक की लाइव जाँच…")}</>}
        </p>
      </header>

      <div className="tabs-seg" role="tablist" aria-label={t("Result sections", "परिणाम")}>
        {(
          [
            ["why", t("Why", "क्यों")],
            ["todo", t("What to do", "क्या करें")],
            ["details", t("Details", "विवरण")],
          ] as Array<[Tab, string]>
        ).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="tab-body" role="tabpanel">
        {tab === "why" && (
          <>
            {kind === "qr" && a.qr && <QrCard a={a} />}
            {kind === "phone" && a.phone && <PhoneCard a={a} />}
            {kind === "link" && a.links[0] && <LinkHero a={a} />}
            {kind === "email" && a.email && <EmailCard a={a} />}
            {(kind === "message" || kind === "email" || (kind === "qr" && a.qr?.kind === "text")) && <Highlighted text={a.words} flags={a.flags} />}
            {(kind === "link" || kind === "qr") && firstLink && settings.lookup !== "never" && <LookupPanel url={firstLink} state={lookup} report={a.lookup} />}
            {a.flags.length > 0 ? (
              <ul className="flag-list">
                {a.flags.map((f) => (
                  <li key={f.id} className={f.weight >= 0.7 ? "strong" : f.weight >= 0.45 ? "mid" : "weak"}>
                    <strong>{t(f.title, f.titleHi)}</strong>
                    <p>{hi ? f.whyHi : f.why}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="calm-note">
                <CheckCircle2 size={18} aria-hidden="true" /> {t("No request for a code, money, an app or a click, and nothing threatening.", "कोई कोड, पैसा, ऐप या क्लिक नहीं माँगा गया, और कोई धमकी नहीं।")}
              </p>
            )}
            {a.safeSignals.length > 0 && (
              <ul className="safe-list">
                {a.safeSignals.map((s) => (
                  <li key={s}>
                    <CheckCircle2 size={16} aria-hidden="true" /> {s}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === "todo" && (
          <div className="todo">
            <p className="q">{kind === "phone" ? t("Did you already pay, share a code or call back?", "क्या आपने पैसे दिए, कोड बताया या कॉल बैक किया?") : t("Did you already lose money or share a code?", "क्या आपने पैसे गँवाए या कोई कोड बता दिया?")}</p>
            <div className="yesno">
              <button className={lost === true ? "on" : ""} onClick={() => setLost(true)}>
                {t("Yes", "हाँ")}
              </button>
              <button className={lost === false ? "on" : ""} onClick={() => setLost(false)}>
                {t("No", "नहीं")}
              </button>
            </div>
            {lost === true && r.hotline.tel && (
              <div className="urgent-call">
                <a className="call" href={`tel:${r.hotline.tel}`}>
                  <Phone size={24} weight="fill" aria-hidden="true" /> {t(`Call ${r.hotline.label}`, `${r.hotline.label} पर कॉल करें`)}
                </a>
                <p>{t("Act in the first hour: fast reports give banks the best chance to stop the money.", "पहले घंटे में कदम उठाएँ: जल्दी शिकायत से पैसा रुक सकता है।")}</p>
              </div>
            )}
            {lost !== null && <Steps steps={lost ? r.lost : r.notLost} hi={hi} />}
            {lost === true && (
              <button className="btn primary big report-cta" onClick={() => navigate("/report")}>
                <FilePdf size={22} weight="fill" aria-hidden="true" /> {t("Make an evidence report for the police or bank", "पुलिस या बैंक के लिए सबूत रिपोर्ट बनाएँ")}
              </button>
            )}
            <div className="card region-rules">
              <h3>
                <span aria-hidden="true">{r.flag}</span> {t(`Rules that stop most scams in ${r.name}`, `${r.nameHi} में ज़्यादातर ठगी रोकने वाले नियम`)}
              </h3>
              <ul>
                {r.rules.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="muted small">{t(`In an emergency call ${r.emergency}.`, `आपात स्थिति में ${r.emergency} पर कॉल करें।`)}</p>
            </div>
          </div>
        )}

        {tab === "details" && (
          <div className="details">
            <h2>
              <Link2 size={18} aria-hidden="true" /> {t("Links", "लिंक")}
            </h2>
            {a.links.length === 0 ? (
              <p className="muted">{t("No links found.", "कोई लिंक नहीं मिला।")}</p>
            ) : (
              <ul className="link-list">
                {a.links.map((l) => (
                  <li key={l.url} className={`risk-${l.risk}`}>
                    <code>{l.host}</code>
                    <span className="pill">{l.risk === "high" ? t("Dangerous", "ख़तरनाक") : l.risk === "medium" ? t("Suspicious", "संदिग्ध") : t("No known problem", "कोई ज्ञात समस्या नहीं")}</span>
                    <p>{l.reasons.join(" ")}</p>
                  </li>
                ))}
              </ul>
            )}
            {kind !== "link" && kind !== "qr" && firstLink && settings.lookup !== "never" && <LookupPanel url={firstLink} state={lookup} report={a.lookup} />}
            {a.email && <EmailHeaders a={a} />}
            {kind !== "phone" && kind !== "email" && (
              <>
                <h2>
                  <UserRound size={18} aria-hidden="true" /> {t("Sender", "भेजने वाला")}
                </h2>
                <p className={`sender risk-${a.sender.risk}`}>
                  <strong>{a.sender.label}.</strong> {a.sender.note}
                </p>
              </>
            )}
            <h2>
              <Sparkles size={18} aria-hidden="true" /> {t("On-device AI", "डिवाइस पर AI")}
            </h2>
            <p>{ai.kind === "match" ? t(`Closest known message: “${ai.example}”`, `सबसे मिलता संदेश: “${ai.example}”`) : aiLine}</p>
            <h2>
              <Globe size={18} aria-hidden="true" /> {t("Region", "क्षेत्र")}
            </h2>
            <p>
              {r.flag} {t(`Checked with ${r.name}'s official sites, sender rules and helplines. ${r.senderRule}`, `${r.nameHi} की आधिकारिक साइटों और नियमों से जाँचा।`)}
            </p>
          </div>
        )}
      </div>
      {note && <p className="hint center">{note}</p>}

      {a.verdict !== "safe" && (kind === "message" || kind === "email") && <ShareToFeed text={text} region={a.region} />}

      <nav className="action-bar" aria-label={t("Actions", "कार्य")}>
        {canSpeak() && (
          <button onClick={readAloud} aria-pressed={speaking}>
            {speaking ? <Square size={24} aria-hidden="true" /> : <Volume2 size={24} aria-hidden="true" />}
            {speaking ? t("Stop", "रोकें") : t("Read aloud", "सुनें")}
          </button>
        )}
        <button onClick={sharePicture}>
          <ImageDown size={24} aria-hidden="true" />
          {t("Share picture", "चित्र भेजें")}
        </button>
        <button onClick={warnFamily}>
          <Users size={24} aria-hidden="true" />
          {t("Warn family", "परिवार को बताएँ")}
        </button>
        <button onClick={() => navigate("/report")}>
          <FilePdf size={24} aria-hidden="true" />
          {t("Report pack", "रिपोर्ट")}
        </button>
      </nav>
    </div>
  );
}

export function Steps({ steps, hi }: { steps: Step[]; hi: boolean }) {
  return (
    <ol className="steps">
      {steps.map((s) => (
        <li key={s.en}>
          {hi && s.hi ? s.hi : s.en}{" "}
          {s.url && (
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.url.replace(/^(https?:\/\/|mailto:)(www\.)?/, "").replace(/\/$/, "").split("/")[0]} <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
          {s.tel && !s.url && (
            <a href={`tel:${s.tel}`} className="tel">
              <Phone size={14} aria-hidden="true" /> {s.tel}
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}

function QrCard({ a }: { a: Analysis }) {
  const t = useT();
  const q = a.qr!;
  return (
    <div className={`card info-card ${q.kind === "upi" || q.kind === "payment" || q.kind === "crypto" ? "warn" : ""}`} data-testid="qr-card">
      <h3>
        <QrCode size={20} aria-hidden="true" /> {t("What this QR code does", "यह QR कोड क्या करता है")}
      </h3>
      <p className="big-line">{q.summary}</p>
      {q.fields.length > 0 && (
        <dl className="kv">
          {q.fields.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd className="mono">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <details>
        <summary>{t("Show the raw contents", "पूरा टेक्स्ट दिखाएँ")}</summary>
        <code className="raw">{q.raw}</code>
      </details>
    </div>
  );
}

function PhoneCard({ a }: { a: Analysis }) {
  const t = useT();
  const p = a.phone!;
  return (
    <div className="card info-card" data-testid="phone-card">
      <h3>
        <Phone size={20} aria-hidden="true" /> <span className="mono">{p.e164 || p.input}</span>
      </h3>
      <dl className="kv">
        <div>
          <dt>{t("Country", "देश")}</dt>
          <dd>{p.countryName}</dd>
        </div>
        <div>
          <dt>{t("Kind of number", "नंबर का प्रकार")}</dt>
          <dd>{p.type}</dd>
        </div>
        <div>
          <dt>{t("Valid number", "मान्य नंबर")}</dt>
          <dd>{p.valid ? t("Yes", "हाँ") : t("No", "नहीं")}</dd>
        </div>
      </dl>
      <ul className="notes">
        {p.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  );
}

function LinkHero({ a }: { a: Analysis }) {
  const t = useT();
  const l = a.links[0];
  return (
    <div className={`card info-card link-hero risk-${l.risk}`}>
      <p className="muted small">{t("The real website is", "असली वेबसाइट है")}</p>
      <p className="host mono">{l.host}</p>
      {l.pretends && <p className="pretends">{t(`Pretends to be ${l.pretends}`, `${l.pretends} होने का दिखावा`)}</p>}
    </div>
  );
}

function EmailCard({ a }: { a: Analysis }) {
  const t = useT();
  const e = a.email!;
  return (
    <div className="card info-card" data-testid="email-card">
      <h3>
        <EnvelopeSimple size={20} aria-hidden="true" /> {e.subject || t("(no subject)", "(कोई विषय नहीं)")}
      </h3>
      <dl className="kv">
        <div>
          <dt>{t("Name shown", "दिखाया गया नाम")}</dt>
          <dd>{e.fromName || "—"}</dd>
        </div>
        <div>
          <dt>{t("Real address", "असली पता")}</dt>
          <dd className="mono">{e.fromAddress || "—"}</dd>
        </div>
        {e.replyTo && (
          <div>
            <dt>{t("Replies go to", "जवाब जाएगा")}</dt>
            <dd className="mono">{e.replyTo}</dd>
          </div>
        )}
      </dl>
      {!e.hasHeaders && <p className="muted small">{t("Tip: paste the full e-mail with headers (“Show original”) to also check who really sent it.", "सुझाव: हेडर के साथ पूरा ईमेल पेस्ट करें।")}</p>}
    </div>
  );
}

function EmailHeaders({ a }: { a: Analysis }) {
  const t = useT();
  const e = a.email!;
  const chip = (k: string, v: string) => (
    <span className={`auth-chip ${v === "pass" ? "ok" : v === "fail" ? "bad" : v ? "meh" : ""}`}>
      {k} {v || t("not shown", "नहीं दिखा")}
    </span>
  );
  return (
    <>
      <h2>
        <EnvelopeSimple size={18} aria-hidden="true" /> {t("E-mail checks", "ईमेल जाँच")}
      </h2>
      <p className="auth-row">
        {chip("SPF", e.auth.spf)} {chip("DKIM", e.auth.dkim)} {chip("DMARC", e.auth.dmarc)}
      </p>
      <dl className="kv">
        <div>
          <dt>From</dt>
          <dd className="mono">{e.fromAddress || "—"}</dd>
        </div>
        {e.replyTo && (
          <div>
            <dt>Reply-To</dt>
            <dd className="mono">{e.replyTo}</dd>
          </div>
        )}
        {e.returnPath && (
          <div>
            <dt>Return-Path</dt>
            <dd className="mono">{e.returnPath}</dd>
          </div>
        )}
        {e.attachments.length > 0 && (
          <div>
            <dt>{t("Attachments", "अटैचमेंट")}</dt>
            <dd className="mono">{e.attachments.join(", ")}</dd>
          </div>
        )}
      </dl>
    </>
  );
}

function LookupPanel({ url, state, report }: { url: string; state: LookupState; report?: LookupReport }) {
  const t = useT();
  if (state.kind === "idle")
    return (
      <div className="card lookup-card">
        <h3>
          <MagnifyingGlass size={20} aria-hidden="true" /> {t("Look this link up live", "इस लिंक की लाइव जाँच करें")}
        </h3>
        <p className="muted small">{t("Finds out how old the website is, where the link really ends up, and whether it's a fake sign-in page. Only the link is sent, never your message.", "वेबसाइट कितनी पुरानी है, लिंक असल में कहाँ जाता है, और क्या यह नकली लॉगिन पेज है। सिर्फ़ लिंक भेजा जाता है।")}</p>
        <button className="btn primary" onClick={() => void runLookup(url)}>
          {t("Look it up", "जाँचें")}
        </button>
      </div>
    );
  if (state.kind === "loading")
    return (
      <div className="card lookup-card" aria-busy="true">
        <p className="lookup-loading">{t("Looking it up: domain age, redirects, the page itself…", "जाँच हो रही है: डोमेन, रीडायरेक्ट, पेज…")}</p>
      </div>
    );
  if (state.kind === "error")
    return (
      <div className="card lookup-card">
        <p>
          <Warning size={18} aria-hidden="true" /> {t("The live lookup didn't work right now. The checks on your device still stand.", "लाइव जाँच अभी नहीं हो सकी। डिवाइस पर जाँच मान्य है।")}
        </p>
        <button className="btn" onClick={() => void runLookup(url)}>
          {t("Try again", "फिर कोशिश करें")}
        </button>
      </div>
    );
  if (!report) return null;
  const age = report.ageDays;
  return (
    <div className="card lookup-card done" data-testid="lookup">
      <h3>
        <MagnifyingGlass size={20} aria-hidden="true" /> {t("Live lookup", "लाइव जाँच")}
      </h3>
      <dl className="kv">
        <div>
          <dt>{t("Website", "वेबसाइट")}</dt>
          <dd className="mono">{report.domain}</dd>
        </div>
        <div>
          <dt>{t("Set up", "बनी")}</dt>
          <dd className={age !== null && age < 30 ? "bad" : ""}>{report.registered ? `${report.registered.slice(0, 10)}${age !== null ? ` (${age} ${t("days ago", "दिन पहले")})` : ""}` : t("Unknown", "पता नहीं")}</dd>
        </div>
        {report.registrar && (
          <div>
            <dt>{t("Registered through", "रजिस्ट्रार")}</dt>
            <dd>{report.registrar}</dd>
          </div>
        )}
        <div>
          <dt>{t("Really goes to", "असल में जाता है")}</dt>
          <dd className="mono">{report.finalHost || "—"}</dd>
        </div>
        {report.hops.length > 1 && (
          <div>
            <dt>{t("Redirects", "रीडायरेक्ट")}</dt>
            <dd>{report.hops.length - 1}</dd>
          </div>
        )}
        {report.title && (
          <div>
            <dt>{t("Page title", "पेज का शीर्षक")}</dt>
            <dd>“{report.title}”</dd>
          </div>
        )}
        <div>
          <dt>{t("Asks for a password", "पासवर्ड माँगता है")}</dt>
          <dd className={report.asksPassword ? "bad" : ""}>{report.asksPassword ? t("Yes", "हाँ") : t("No", "नहीं")}</dd>
        </div>
      </dl>
      {report.error && <p className="muted small">{report.error}</p>}
    </div>
  );
}
