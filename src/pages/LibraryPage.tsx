import { SCAMS } from "../data/scams";
import { Link, navigate } from "../state/router";
import { useStore, useT } from "../state/store";
import { ScamIcon } from "../components/ScamIcon";

export function LibraryPage({ type }: { type?: string }) {
  const t = useT();
  const hi = useStore().settings.lang === "hi";
  const one = type ? SCAMS.find((s) => s.type === type) : undefined;
  if (one) {
    return (
      <div className="page">
        <Link to="/library" className="back">
          ← {t("All scams", "सभी ठगी")}
        </Link>
        <h1>
          <ScamIcon type={one.type} size={40} /> {hi ? one.nameHi : one.name}
        </h1>
        <p className="lead">{one.how}</p>
        <div className="two">
          <div className="card">
            <h3>{t("Warning signs", "चेतावनी संकेत")}</h3>
            <ul>
              {one.signs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="card good">
            <h3>{t("What to do", "क्या करें")}</h3>
            <ul>
              {one.doThis.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
        <h3>{t("Example messages", "उदाहरण संदेश")}</h3>
        <p className="muted">{t("Written to match public advisories. Tap one to check it.", "सार्वजनिक चेतावनियों पर आधारित। जाँचने के लिए टैप करें।")}</p>
        <ul className="example-list">
          {one.examples.map((e) => (
            <li key={e}>
              <button className="example" onClick={() => navigate(`/?m=${encodeURIComponent(e)}`)}>
                {e}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="page">
      <h1>{t("Scam library", "ठगी की जानकारी")}</h1>
      <p className="lead">{t("The scams Indians get most, how they work, and what to do.", "भारत में सबसे आम ठगी, ये कैसे होती हैं और क्या करें।")}</p>
      <div className="grid">
        {SCAMS.map((s) => (
          <Link key={s.type} to={`/library/${s.type}`} className="card tile">
            <span className="tile-icon">
              <ScamIcon type={s.type} size={34} />
            </span>
            <strong>{hi ? s.nameHi : s.name}</strong>
            <span className="muted">{s.signs[0]}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
