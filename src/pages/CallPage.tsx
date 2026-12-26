import { useEffect, useMemo, useRef, useState } from "react";
import { Microphone, MicrophoneSlash, PhoneDisconnect, Warning, CheckCircle } from "@phosphor-icons/react";
import { CALL_CUES, coachCall, speechLang } from "../engine/call";
import { REGIONS } from "../engine/regions";
import { useStore, useT } from "../state/store";
import { Link } from "../state/router";

/* The browser's speech recognizer. Chrome, Edge, Safari and Android have it; Firefox does not. */
interface SpeechResultList {
  length: number;
  [i: number]: { isFinal: boolean; 0: { transcript: string } };
}
interface Recognizer {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: SpeechResultList }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
function getRecognizer(): (new () => Recognizer) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Recognizer; webkitSpeechRecognition?: new () => Recognizer };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Live call coach: listen on speakerphone, or tick what the caller says, and get told what to do. */
export function CallPage() {
  const t = useT();
  const { settings } = useStore();
  const region = REGIONS[settings.region];
  const hi = settings.lang === "hi";
  const Rec = useMemo(() => getRecognizer(), []);
  const [listening, setListening] = useState(false);
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const [typed, setTyped] = useState("");
  const [ticked, setTicked] = useState<string[]>([]);
  const [error, setError] = useState("");
  const rec = useRef<Recognizer | null>(null);
  const want = useRef(false);

  const transcript = [finalText, interim, typed].filter(Boolean).join(" ");
  const state = coachCall(transcript, ticked);
  const top = state.hits[0];

  // Buzz once when the call turns dangerous.
  const lastLevel = useRef(state.level);
  useEffect(() => {
    if (state.level === "hang-up" && lastLevel.current !== "hang-up") navigator.vibrate?.([200, 100, 200]);
    lastLevel.current = state.level;
  }, [state.level]);

  useEffect(() => () => {
    want.current = false;
    rec.current?.stop();
  }, []);

  function start() {
    if (!Rec) return;
    setError("");
    const r = new Rec();
    r.lang = speechLang(settings.region, settings.lang);
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let done = "";
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) done += res[0].transcript + " ";
        else live += res[0].transcript;
      }
      if (done) setFinalText((f) => (f + " " + done).trim().slice(-4000));
      setInterim(live);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        want.current = false;
        setError(t("The microphone is blocked. Allow it in your browser, or tick what you hear below.", "माइक बंद है। ब्राउज़र में अनुमति दें, या नीचे जो सुनें उस पर टिक करें।"));
      }
    };
    // Recognizers stop after a pause; start again while the person still wants it.
    r.onend = () => {
      if (want.current) {
        try {
          r.start();
        } catch {
          setListening(false);
        }
      } else setListening(false);
    };
    rec.current = r;
    want.current = true;
    try {
      r.start();
      setListening(true);
    } catch {
      setError(t("Couldn't start listening. Tick what you hear below.", "सुनना शुरू नहीं हुआ। नीचे जो सुनें उस पर टिक करें।"));
    }
  }
  function stop() {
    want.current = false;
    rec.current?.stop();
    setListening(false);
    setInterim("");
  }
  function reset() {
    stop();
    setFinalText("");
    setTyped("");
    setTicked([]);
  }

  const verdict =
    state.level === "hang-up"
      ? { cls: "call-red", Icon: PhoneDisconnect, head: t("Hang up now", "अभी फ़ोन काटें") }
      : state.level === "careful"
        ? { cls: "call-amber", Icon: Warning, head: t("Be careful", "सावधान रहें") }
        : { cls: "call-calm", Icon: CheckCircle, head: transcript || ticked.length ? t("No scam signs yet", "अभी ठगी के संकेत नहीं") : t("Ready", "तैयार") };

  return (
    <div className="page call-page">
      <h1>{t("On a call right now?", "अभी कॉल पर हैं?")}</h1>
      <p className="lede">
        {t(
          "Put the call on speaker and press Listen. Unbait follows what the caller says and tells you when to hang up.",
          "कॉल को स्पीकर पर रखें और 'सुनें' दबाएँ। Unbait कॉलर की बातें सुनकर बताएगा कि फ़ोन कब काटना है।",
        )}
      </p>

      <section className={`call-verdict ${verdict.cls}`} aria-live="assertive">
        <verdict.Icon size={44} weight="fill" aria-hidden="true" />
        <div>
          <h2>{verdict.head}</h2>
          {top ? (
            <p className="call-say">
              <strong>{hi ? top.titleHi : top.title}.</strong> {hi ? top.sayHi : top.say}
            </p>
          ) : (
            <p className="call-say">{t("A real bank, office or relative will never mind if you hang up and call them back.", "असली बैंक, दफ़्तर या रिश्तेदार को फ़ोन काटकर वापस कॉल करने से कोई दिक़्क़त नहीं होगी।")}</p>
          )}
        </div>
        <div className="call-meter" role="img" aria-label={t(`Risk ${state.risk} out of 100`, `जोखिम 100 में ${state.risk}`)}>
          <span style={{ width: `${state.risk}%` }} />
        </div>
      </section>

      <div className="row call-controls">
        {Rec ? (
          listening ? (
            <button className="btn big" onClick={stop}>
              <MicrophoneSlash size={22} aria-hidden="true" /> {t("Stop listening", "सुनना बंद करें")}
            </button>
          ) : (
            <button className="btn big primary" onClick={start}>
              <Microphone size={22} aria-hidden="true" /> {t("Listen", "सुनें")}
            </button>
          )
        ) : (
          <p className="note">{t("This browser can't listen. Tick what the caller says below instead.", "यह ब्राउज़र सुन नहीं सकता। कॉलर जो कहे, नीचे उस पर टिक करें।")}</p>
        )}
        {(transcript || ticked.length > 0) && (
          <button className="btn ghost" onClick={reset}>
            {t("Start over", "फिर से शुरू करें")}
          </button>
        )}
      </div>
      {listening && <p className="call-live" aria-hidden="true"><span className="call-dot" /> {t("Listening…", "सुन रहा है…")}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {Rec && (
        <p className="fine">
          {t(
            "Your browser turns speech into text (some browsers use their own online service for this). Unbait reads the text on your phone and saves nothing.",
            "आपका ब्राउज़र आवाज़ को टेक्स्ट में बदलता है (कुछ ब्राउज़र इसके लिए अपनी ऑनलाइन सेवा इस्तेमाल करते हैं)। Unbait टेक्स्ट को आपके फ़ोन पर पढ़ता है और कुछ सेव नहीं करता।",
          )}
        </p>
      )}

      <fieldset className="call-ticks">
        <legend>{t("Is the caller doing any of this?", "क्या कॉलर इनमें से कुछ कर रहा है?")}</legend>
        {CALL_CUES.map((c) => (
          <label key={c.id} className={state.hits.some((h) => h.id === c.id) ? "hit" : ""}>
            <input
              type="checkbox"
              checked={ticked.includes(c.id)}
              onChange={(e) => setTicked((x) => (e.target.checked ? [...x, c.id] : x.filter((y) => y !== c.id)))}
            />
            {hi ? c.titleHi : c.title}
          </label>
        ))}
      </fieldset>

      {state.hits.length > 1 && (
        <section>
          <h2>{t("Everything we noticed", "हमने जो देखा")}</h2>
          <ul className="call-hits">
            {state.hits.map((h) => (
              <li key={h.id}>
                <strong>{hi ? h.titleHi : h.title}</strong>
                {h.heard && <q>{h.heard}</q>}
                <span>{hi ? h.sayHi : h.say}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <label className="field">
        <span>{t("Or type what they said", "या जो उन्होंने कहा वह लिखें")}</span>
        <textarea className="big-input" rows={3} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t("e.g. read me the code we just sent", "जैसे: अभी भेजा कोड बताइए")} />
      </label>

      {transcript && (
        <details className="call-transcript">
          <summary>{t("What Unbait heard", "Unbait ने क्या सुना")}</summary>
          <p>{transcript}</p>
        </details>
      )}

      <section className="call-after">
        <h2>{t("After you hang up", "फ़ोन काटने के बाद")}</h2>
        <ol>
          <li>{t("Call the organisation back on the number on your card, bill or their official website. Not a number the caller gave.", "संस्था को अपने कार्ड, बिल या आधिकारिक वेबसाइट वाले नंबर पर कॉल करें। कॉलर का दिया नंबर नहीं।")}</li>
          <li>
            {t("If you shared a code or paid: ", "अगर कोड बताया या पैसे दिए: ")}
            {region.hotline.tel ? <a href={`tel:${region.hotline.tel}`}>{region.hotline.label}</a> : <a href={region.hotline.url} target="_blank" rel="noreferrer">{region.hotline.label}</a>}
            {t(", and call your bank right away.", ", और तुरंत अपने बैंक को कॉल करें।")}
          </li>
          <li>
            <Link to="/help">{t("See every step for your region", "अपने क्षेत्र के सारे क़दम देखें")}</Link>
          </li>
        </ol>
      </section>
    </div>
  );
}
