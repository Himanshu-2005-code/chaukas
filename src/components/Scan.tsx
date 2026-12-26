import { tr } from "../i18n";
import { useEffect } from "react";
import { useCheck } from "../state/check";
import { useStore } from "../state/store";
import { Stamp } from "./Stamp";

/**
 * The inspection moment: the message is scanned line by line, each red-flag
 * phrase lights up as the beam passes it, then the verdict is stamped on.
 * About 1.8 seconds; tap to skip. Instant for reduced-motion users.
 */
export function Scan({ onDone }: { onDone: () => void }) {
  const { text, a } = useCheck();
  const { settings } = useStore();
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(onDone, reduce ? 0 : 1900);
    return () => clearTimeout(id);
  }, [onDone]);
  if (!a) return null;

  const marks: Array<[number, number]> = [];
  for (const f of a.flags) for (const s of f.spans) marks.push(s);
  marks.sort((x, y) => x[0] - y[0]);
  const parts: React.ReactNode[] = [];
  let at = 0;
  let n = 0;
  for (const [s, e] of marks) {
    if (s < at) continue;
    parts.push(text.slice(at, s));
    const delay = 0.25 + (s / Math.max(1, text.length)) * 0.8;
    parts.push(
      <mark key={s} style={{ animationDelay: `${delay}s` }}>
        {text.slice(s, e)}
      </mark>,
    );
    at = e;
    n++;
  }
  parts.push(text.slice(at));

  return (
    <div className="scan" role="status" aria-live="polite" onClick={onDone}>
      <p className="scan-label">{tr(settings.lang, "Checking…", "जाँच हो रही है…")}</p>
      <div className="scan-bubble">
        <p>{parts}</p>
        <div className="beam" aria-hidden="true" />
        <div className="scan-stamp">
          <Stamp verdict={a.verdict} lang={settings.lang} />
        </div>
      </div>
      <p className="scan-count">
        {n > 0 ? (settings.lang === "hi" ? `${a.flags.length} ख़तरे के संकेत मिले` : `${a.flags.length} red flag${a.flags.length === 1 ? "" : "s"} found`) : "\u00a0"}
      </p>
    </div>
  );
}
