import type { Analysis } from "../engine/types";
import { REGIONS } from "../engine/regions";

/** The result in a few spoken sentences, for people who find reading hard. */
export function spokenText(a: Analysis, hi: boolean): string {
  const top = a.flags.slice(0, 3);
  if (hi) {
    const head = { scam: "सावधान! यह संदेश ठगी लगता है।", careful: "सावधान रहें। इस संदेश में कुछ चेतावनी के संकेत हैं।", safe: "इस संदेश में कोई ख़तरे का संकेत नहीं मिला।" }[a.verdict];
    const why = top.map((f) => `${f.titleHi}। ${f.whyHi}`).join(" ");
    const help = a.region === "IN" ? "अगर पैसे गए हैं, तो तुरंत एक नौ तीन शून्य, यानी 1930 पर कॉल करें।" : "अगर पैसे गए हैं, तो तुरंत अपने बैंक को कॉल करें।";
    const end = a.verdict === "safe" ? "फिर भी, OTP या PIN कभी किसी को न बताएँ।" : `जवाब न दें, लिंक न खोलें, और कोई कोड न बताएँ। ${help}`;
    return `${head} ${why} ${end}`;
  }
  const head = { scam: "Warning. This message is likely a scam.", careful: "Be careful. This message has some warning signs.", safe: "No red flags were found in this message." }[a.verdict];
  const why = top.map((f) => `${f.title}. ${f.why}`).join(" ");
  const r = REGIONS[a.region];
  const help = a.region === "IN" ? "If you lost money, call 1 9 3 0 right away." : r.hotline.tel ? `If you lost money, call your bank, then ${r.hotline.label}.` : "If you lost money, call your bank's fraud line right away.";
  const end = a.verdict === "safe" ? "Still, never share a code or PIN with anyone." : `Do not reply, do not open links, and do not share any code. ${help}`;
  return `${head} ${why} ${end}`;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Speak using the device's own voices (no download, works offline on most phones). */
export function speak(text: string, hi: boolean, onEnd?: () => void, rate = 0.92, accent = "en-US") {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = hi ? "hi-IN" : accent;
  const voices = synth.getVoices();
  const v = voices.find((x) => x.lang === u.lang) ?? voices.find((x) => x.lang.startsWith(hi ? "hi" : "en"));
  if (v) u.voice = v;
  u.rate = rate;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  synth.speak(u);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
