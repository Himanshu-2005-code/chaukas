import { useState } from "react";
import { analyze } from "../engine/analyze";
import type { Analysis } from "../engine/types";
import { TEST_SET } from "../data/testset";
import { checkManyWithAi } from "../lib/check";
import { useStore, useT } from "../state/store";

export function score(results: Analysis[]) {
  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  results.forEach((a, i) => {
    const pred = a.verdict !== "safe";
    const truth = TEST_SET[i].scam;
    if (pred && truth) tp++;
    else if (pred) fp++;
    else if (truth) fn++;
    else tn++;
  });
  return {
    tp,
    fp,
    fn,
    tn,
    accuracy: (tp + tn) / results.length,
    precision: tp / Math.max(1, tp + fp),
    recall: tp / Math.max(1, tp + fn),
  };
}

/** Measured, not claimed: run both checkers over a held-out labelled set, live in the browser. */
export function AccuracyPage() {
  const t = useT();
  const { settings } = useStore();
  const rules = TEST_SET.map((m) => analyze(m.text, m.sender, m.region ?? "IN"));
  const rs = score(rules);
  const [ai, setAi] = useState<Analysis[] | null>(null);
  const [state, setState] = useState<"idle" | "running" | "failed">("idle");
  const as = ai ? score(ai) : null;

  const runAi = async () => {
    setState("running");
    const out = await checkManyWithAi(TEST_SET).catch(() => null);
    if (out) {
      setAi(out);
      setState("idle");
    } else setState("failed");
  };

  return (
    <div className="page">
      <h1>{t("How accurate is Unbait?", "Unbait कितना सही है?")}</h1>
      <p className="lead">
        {t(
          `Measured live on ${TEST_SET.length} labelled messages from 8 regions and 4 languages (${TEST_SET.filter((m) => m.scam).length} scams, ${TEST_SET.filter((m) => !m.scam).length} genuine), kept apart from the examples the AI learns from.`,
          `${TEST_SET.length} लेबल वाले संदेशों पर अभी मापा गया, जो AI के उदाहरणों से अलग रखे गए हैं।`,
        )}
      </p>
      <div className="two">
        <Stat title={t("Red-flag rules", "नियम")} s={rs} />
        {as ? (
          <Stat title={t("Rules + on-device AI", "नियम + AI")} s={as} />
        ) : (
          <div className="card stat">
            <h3>{t("Rules + on-device AI", "नियम + AI")}</h3>
            {settings.ai ? (
              <>
                <button className="btn primary" onClick={runAi} disabled={state === "running"}>
                  {state === "running" ? t("Running the AI…", "AI चल रहा है…") : t("Run the AI test", "AI टेस्ट चलाएँ")}
                </button>
                {state === "failed" && <p className="hint">{t("The AI model couldn't load here.", "AI मॉडल लोड नहीं हो सका।")}</p>}
              </>
            ) : (
              <p className="muted">{t("Turn AI on in Settings to test it.", "टेस्ट के लिए सेटिंग में AI चालू करें।")}</p>
            )}
          </div>
        )}
      </div>
      <h2>{t("Every test message", "हर टेस्ट संदेश")}</h2>
      <table className="evals">
        <thead>
          <tr>
            <th>{t("Message", "संदेश")}</th>
            <th>{t("Truth", "सच")}</th>
            <th>{t("Rules", "नियम")}</th>
            {ai && <th>AI</th>}
          </tr>
        </thead>
        <tbody>
          {TEST_SET.map((m, i) => (
            <tr key={i}>
              <td>{m.text}</td>
              <td>{m.scam ? "Scam" : "Genuine"}</td>
              <Cell a={rules[i]} truth={m.scam} />
              {ai && <Cell a={ai[i]} truth={m.scam} />}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">
        {t(
          "Honest note: these messages are written by us to match scams described in public advisories (Sanchar Saathi, I4C, RBI, police alerts); they are not real people's messages, and real-world accuracy will be lower. “Be careful” counts as flagged.",
          "ईमानदार टिप्पणी: ये संदेश सार्वजनिक चेतावनियों के आधार पर लिखे गए हैं, असली लोगों के नहीं। असल दुनिया में सटीकता कम हो सकती है।",
        )}
      </p>
    </div>
  );
}

function Stat({ title, s }: { title: string; s: ReturnType<typeof score> }) {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return (
    <div className="card stat" data-testid="stat">
      <h3>{title}</h3>
      <div className="big-num">{pct(s.accuracy)}</div>
      <p className="muted">accuracy</p>
      <p>
        Caught {s.tp} of {s.tp + s.fn} scams (recall {pct(s.recall)}) · {s.fp} false alarms on {s.fp + s.tn} genuine (precision {pct(s.precision)})
      </p>
    </div>
  );
}

function Cell({ a, truth }: { a: Analysis; truth: boolean }) {
  const pred = a.verdict !== "safe";
  return (
    <td className={pred === truth ? "ok" : "bad"}>
      {pred === truth ? "✓" : "✗"} {a.risk}
    </td>
  );
}
