import { useEffect, useState } from "react";
import { REGIONS } from "../engine/regions";
import type { RegionId } from "../engine/types";
import { SCAMS } from "../data/scams";
import { fetchFeed, type FeedItem } from "../lib/feed";
import { Link } from "../state/router";
import { useStore, useT } from "../state/store";

function ago(iso: string, hi: boolean): string {
  const m = Math.max(1, Math.round((Date.now() - +new Date(iso)) / 60000));
  if (m < 60) return hi ? `${m} मिनट पहले` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 48) return hi ? `${h} घंटे पहले` : `${h} h ago`;
  const d = Math.round(h / 24);
  return hi ? `${d} दिन पहले` : `${d} days ago`;
}

/** Scams other people received and chose to share, cleaned of personal details. */
export function FeedPage() {
  const t = useT();
  const { settings } = useStore();
  const hi = settings.lang === "hi";
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [off, setOff] = useState(false);
  const [error, setError] = useState(false);
  const [mine, setMine] = useState(true);

  useEffect(() => {
    let live = true;
    fetchFeed(settings.region)
      .then((r) => live && (setItems(r.items), setOff(!!r.off)))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [settings.region]);

  const shown = (items ?? []).filter((i) => !mine || i.region === settings.region);
  const types = new Map<string, number>();
  for (const i of shown) if (i.type) types.set(i.type, (types.get(i.type) ?? 0) + i.count);
  const trending = [...types.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const name = (type: string | null) => {
    const s = SCAMS.find((x) => x.type === type);
    return s ? (hi ? s.nameHi : s.name) : t("Scam", "ठगी");
  };

  return (
    <div className="page feed-page">
      <h1>{t("Scams people are getting", "लोगों को आ रही ठगियाँ")}</h1>
      <p className="lede">{t("Real scams Unbait users chose to share, with names, numbers and codes removed. If you get one of these, you'll know.", "Unbait इस्तेमाल करने वालों की शेयर की गई असली ठगियाँ, नाम, नंबर और कोड हटाकर। अगर आपको ऐसा कुछ मिले, तो आप पहचान लेंगे।")}</p>
      <div className="seg" role="radiogroup" aria-label={t("Where", "कहाँ")}>
        <button role="radio" aria-checked={mine} className={mine ? "on" : ""} onClick={() => setMine(true)}>
          {REGIONS[settings.region].flag} {t(REGIONS[settings.region].name, REGIONS[settings.region].nameHi)}
        </button>
        <button role="radio" aria-checked={!mine} className={!mine ? "on" : ""} onClick={() => setMine(false)}>
          {t("Everywhere", "हर जगह")}
        </button>
      </div>

      {error && <p className="error" role="alert">{t("Couldn't load the feed. Check your connection and try again.", "फ़ीड लोड नहीं हुई। इंटरनेट जाँचकर फिर कोशिश करें।")}</p>}
      {off && <p className="note">{t("The community feed isn't switched on for this copy of Unbait.", "Unbait की इस कॉपी में कम्युनिटी फ़ीड चालू नहीं है।")}</p>}
      {items === null && !error && <p aria-busy="true">{t("Loading…", "लोड हो रहा है…")}</p>}

      {trending.length > 0 && (
        <p className="feed-trend">
          <strong>{t("Most reported here:", "यहाँ सबसे ज़्यादा:")}</strong> {trending.map(([ty, n]) => `${name(ty)} (${n})`).join(", ")}
        </p>
      )}

      {items !== null && shown.length === 0 && !off && (
        <div className="empty">
          <p>{t("No scams shared here yet. When you check a scam, you can add it to the feed from the result screen.", "यहाँ अभी कोई ठगी शेयर नहीं हुई। जब आप कोई ठगी जाँचें, तो नतीजे वाली स्क्रीन से उसे फ़ीड में जोड़ सकते हैं।")}</p>
          <Link to="/" className="btn primary">{t("Check a message", "संदेश जाँचें")}</Link>
        </div>
      )}

      <ul className="feed-list">
        {shown.map((i) => (
          <li key={i.id}>
            <header>
              <strong>{name(i.type)}</strong>
              <span>
                {REGIONS[i.region as RegionId]?.flag} {i.count > 1 ? t(`Reported ${i.count} times`, `${i.count} बार रिपोर्ट`) : t("Reported once", "1 बार रिपोर्ट")} · {ago(i.last, hi)}
              </span>
            </header>
            <blockquote>{i.text}</blockquote>
          </li>
        ))}
      </ul>
    </div>
  );
}
