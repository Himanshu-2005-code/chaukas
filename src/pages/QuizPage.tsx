import { useMemo, useState } from "react";
import { SAFE_EXAMPLES, SCAMS } from "../data/scams";
import { analyze } from "../engine/analyze";
import { Highlighted } from "../components/Highlighted";
import { useStore, useT } from "../state/store";

const ROUNDS = 8;

function makeRound(seed: number) {
  const scams = SCAMS.flatMap((s) => s.examples.map((text) => ({ text, scam: true })));
  const safe = SAFE_EXAMPLES.map((text) => ({ text, scam: false }));
  let x = seed;
  const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pick = <T,>(arr: T[], n: number) => [...arr].sort(() => rnd() - 0.5).slice(0, n);
  return [...pick(scams, 5), ...pick(safe, 3)].sort(() => rnd() - 0.5);
}

/** "Spot the scam": practice on real-looking messages, with the red flags shown after each answer. */
export function QuizPage() {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const items = useMemo(() => makeRound(seed), [seed]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);

  if (i >= ROUNDS) {
    return (
      <div className="page center">
        <h1>
          {t("You scored", "आपका स्कोर")} {score}/{ROUNDS}
        </h1>
        <p className="lead">
          {score === ROUNDS
            ? t("Perfect! Share this quiz with your family.", "बहुत बढ़िया! यह क्विज़ परिवार के साथ शेयर करें।")
            : t("Scammers are clever. The red flags get easier to spot with practice.", "ठग चालाक होते हैं। अभ्यास से संकेत पहचानना आसान हो जाता है।")}
        </p>
        <button className="btn primary big" onClick={() => (setSeed(seed + 1), setI(0), setScore(0), setAnswer(null))}>
          {t("Play again", "फिर से खेलें")}
        </button>
      </div>
    );
  }
  const item = items[i];
  const a = analyze(item.text, "", settings.region);
  const correct = answer !== null && answer === item.scam;
  return (
    <div className="page quiz">
      <h1>{t("Spot the scam", "ठगी पहचानें")}</h1>
      <p className="muted">
        {t("Message", "संदेश")} {i + 1} / {ROUNDS} · {t("Score", "स्कोर")} {score}
      </p>
      <div className="progress">
        <span style={{ width: `${(i / ROUNDS) * 100}%` }} />
      </div>
      <div className="bubble">{answer === null ? item.text : <Highlighted text={item.text} flags={a.flags} />}</div>
      {answer === null ? (
        <div className="row answers">
          <button className="btn danger big" onClick={() => (setAnswer(true), item.scam && setScore(score + 1))}>
            🚩 {t("Scam", "ठगी")}
          </button>
          <button className="btn ok big" onClick={() => (setAnswer(false), !item.scam && setScore(score + 1))}>
            ✓ {t("Genuine", "असली")}
          </button>
        </div>
      ) : (
        <div className={`card feedback ${correct ? "good" : "bad"}`} data-testid="quiz-feedback">
          <h3>
            {correct ? t("Correct!", "सही!") : t("Not quite.", "सही नहीं।")} {item.scam ? t("This is a scam.", "यह ठगी है।") : t("This is a genuine message.", "यह असली संदेश है।")}
          </h3>
          {item.scam ? (
            <ul>
              {a.flags.slice(0, 3).map((f) => (
                <li key={f.id}>
                  <strong>{hi ? f.titleHi : f.title}.</strong> {hi ? f.whyHi : f.why}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t("No request for a code, money or a click, and it reads like a normal notification.", "कोई कोड, पैसा या क्लिक नहीं माँगा गया, और यह सामान्य सूचना जैसा है।")}</p>
          )}
          <button className="btn primary" onClick={() => (setI(i + 1), setAnswer(null))}>
            {t("Next", "आगे")} →
          </button>
        </div>
      )}
    </div>
  );
}
