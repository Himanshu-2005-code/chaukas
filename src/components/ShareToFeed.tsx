import { useState } from "react";
import { UsersThree } from "@phosphor-icons/react";
import { redact } from "../engine/redact";
import type { RegionId } from "../engine/types";
import { shareToFeed } from "../lib/feed";
import { Link } from "../state/router";
import { useT } from "../state/store";

/** Offer to add a scam to the community feed. Nothing is sent until the person sees the cleaned text and presses Share. */
export function ShareToFeed({ text, region }: { text: string; region: RegionId }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const clean = redact(text);
  if (text.trim().length < 20) return null;

  async function send() {
    setState("sending");
    try {
      const item = await shareToFeed(text, region);
      setState("done");
      setMsg(item.count > 1 ? t(`Thanks. ${item.count} people have now reported this scam.`, `धन्यवाद। अब ${item.count} लोगों ने इस ठगी की रिपोर्ट की है।`) : t("Thanks. Others can now see this scam.", "धन्यवाद। अब दूसरे लोग यह ठगी देख सकते हैं।"));
    } catch (e) {
      setState("error");
      setMsg(e instanceof Error ? e.message : t("Couldn't share right now.", "अभी शेयर नहीं हो सका।"));
    }
  }

  return (
    <section className="feed-share">
      <h2>
        <UsersThree size={24} aria-hidden="true" /> {t("Warn other people", "दूसरों को सावधान करें")}
      </h2>
      {state === "done" ? (
        <p role="status">
          {msg} <Link to="/feed">{t("See the community feed", "कम्युनिटी फ़ीड देखें")}</Link>
        </p>
      ) : !open ? (
        <>
          <p>{t("Add this scam to the community feed so others recognise it. Names, numbers, codes and e-mail addresses are removed first.", "इस ठगी को कम्युनिटी फ़ीड में जोड़ें ताकि दूसरे इसे पहचानें। नाम, नंबर, कोड और ईमेल पहले हटा दिए जाते हैं।")}</p>
          <button className="btn" onClick={() => setOpen(true)}>
            {t("Preview what's shared", "देखें क्या शेयर होगा")}
          </button>
        </>
      ) : (
        <>
          <p>{t("This is exactly what others will see:", "दूसरे बिल्कुल यही देखेंगे:")}</p>
          <blockquote className="feed-preview">{clean}</blockquote>
          <div className="row">
            <button className="btn primary" disabled={state === "sending"} onClick={send}>
              {state === "sending" ? t("Sharing…", "शेयर हो रहा है…") : t("Share to the feed", "फ़ीड में शेयर करें")}
            </button>
            <button className="btn ghost" onClick={() => setOpen(false)}>
              {t("Cancel", "रद्द करें")}
            </button>
          </div>
          {state === "error" && <p className="error" role="alert">{msg}</p>}
        </>
      )}
    </section>
  );
}
