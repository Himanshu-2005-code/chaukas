import { findFlags } from "./rules";
import type { Flag } from "./types";

/**
 * Live call coach. Phone scams follow a script: a scare, a fake authority,
 * pressure to stay on the line, then a request for a code, an app or money.
 * These cues are said out loud, so they are written for speech, not text.
 */
export interface CallCue {
  id: string;
  weight: number;
  patterns: RegExp[];
  title: string;
  titleHi: string;
  /** What to say or do right now, in one line. */
  say: string;
  sayHi: string;
}

export const CALL_CUES: CallCue[] = [
  {
    id: "call-code",
    weight: 0.95,
    patterns: [
      /\b(read|tell|say|give|share|confirm)\b[^.]{0,25}\b(code|otp|pin|password|digits)\b/i,
      /\b(code|otp)\b[^.]{0,30}\b(we|i) (just )?sent\b/i,
      /\b(otp|code) (batao|bataiye|bolo|boliye)\b/i,
      /\b(dime|dígame|léame) (el )?(código|pin)\b|\b(donnez|dites)[- ]moi le code\b/i,
    ],
    title: "They want a code",
    titleHi: "वे कोड माँग रहे हैं",
    say: "Say no. No real bank, shop or office asks for a code on a call. Hang up.",
    sayHi: "मना करें। कोई असली बैंक या दफ़्तर कॉल पर कोड नहीं माँगता। फ़ोन काटें।",
  },
  {
    id: "call-stay",
    weight: 0.55,
    patterns: [
      /\b(don'?t|do not) (hang up|disconnect|cut the call|put the phone down|tell anyone)\b/i,
      /\b(stay|remain|keep) on the (line|call|phone)\b/i,
      /\b(phone|call) (mat|na) (kaatna|katna|kaatiye|kaatein)\b|\bkisi ko (mat|na) (batana|bataiye|batayein)\b/i,
      /\bno cuelgue\b|\bne raccrochez pas\b/i,
    ],
    title: "They won't let you hang up",
    titleHi: "वे फ़ोन काटने नहीं दे रहे",
    say: "A real caller lets you hang up and call back. Hang up now.",
    sayHi: "असली कॉलर आपको फ़ोन काटकर वापस कॉल करने देता है। अभी फ़ोन काटें।",
  },
  {
    id: "call-arrest",
    weight: 0.85,
    patterns: [
      /\b(digital(ly)? arrest|arrest warrant|warrant (for|against) you|you will be arrested|police (are|will) (on the way|come)|case (has been )?(registered|filed) against you|money laundering|narcotics|drugs (were )?found)\b/i,
      /\b(cbi|ed|ncb|customs|fbi|irs|hmrc|interpol|cra|ato)\b[^.]{0,40}\b(officer|department|case|warrant|investigation)\b/i,
      /\b(giraftar|giraftaar|arrest kar)\b/i,
      /\borden de (arresto|detención)\b|\bmandat d'arrêt\b/i,
    ],
    title: "Police or arrest threat",
    titleHi: "पुलिस या गिरफ़्तारी की धमकी",
    say: "Police never arrest people on a video or phone call, and never ask for money. Hang up.",
    sayHi: "पुलिस कभी कॉल पर गिरफ़्तार नहीं करती, न पैसे माँगती है। फ़ोन काटें।",
  },
  {
    id: "call-app",
    weight: 0.9,
    patterns: [
      /\b(install|download|open)\b[^.]{0,30}\b(anydesk|teamviewer|quick ?support|rustdesk|ultraviewer|screen ?share|an app|the app|apk)\b/i,
      /\b(share|turn on|start) (your )?screen\b/i,
      /\b(anydesk|teamviewer|quicksupport)\b/i,
    ],
    title: "They want control of your device",
    titleHi: "वे आपके फ़ोन का कंट्रोल चाहते हैं",
    say: "Don't install anything or share your screen. Hang up.",
    sayHi: "कुछ भी इंस्टॉल न करें, स्क्रीन शेयर न करें। फ़ोन काटें।",
  },
  {
    id: "call-move-money",
    weight: 0.9,
    patterns: [
      /\b(safe|secure|protected|new|holding) (bank )?account\b/i,
      /\b(transfer|move|send|deposit)\b[^.]{0,30}\b(your )?(money|savings|funds|balance)\b/i,
      /\b(gift ?cards?|itunes|google play|steam|amazon) (cards?|vouchers?)\b|\bbuy (some )?gift cards?\b/i,
      /\b(bitcoin|crypto|usdt) (atm|machine|wallet)\b/i,
      /\b(paise|paisa) (transfer|bhejo|bhejiye)\b/i,
    ],
    title: "They want you to move money",
    titleHi: "वे पैसे भिजवाना चाहते हैं",
    say: "There is no 'safe account'. Never pay by gift card or crypto. Hang up.",
    sayHi: "कोई 'सेफ़ अकाउंट' नहीं होता। गिफ़्ट कार्ड या क्रिप्टो से कभी पैसे न दें। फ़ोन काटें।",
  },
  {
    id: "call-family",
    weight: 0.6,
    patterns: [
      /\b(it'?s me|guess who)\b[^.]{0,30}\b(grandma|grandpa|mom|mum|dad|aunt|uncle|nani|dadi|mummy|papa)\b/i,
      /\b(your )?(son|daughter|grandson|granddaughter|beta|beti)\b[^.]{0,40}\b(accident|hospital|arrested|jail|police|trouble)\b/i,
      /\b(new number|lost my phone|broke my phone)\b/i,
    ],
    title: "A relative in trouble",
    titleHi: "मुसीबत में रिश्तेदार",
    say: "Voices can be faked. Hang up and call your relative on the number you already have.",
    sayHi: "आवाज़ नकली हो सकती है। फ़ोन काटें और रिश्तेदार को पुराने नंबर पर कॉल करें।",
  },
  {
    id: "call-blocked",
    weight: 0.45,
    patterns: [
      /\b(account|card|sim|number|kyc|aadhaar|social security|ssn|pan)\b[^.]{0,30}\b(blocked|suspended|frozen|deactivated|closed|compromised|misused|will be (blocked|suspended|cut))\b/i,
      /\b(press (1|one|9|nine))\b/i,
      /\b(band|block) (ho jayega|kar diya jayega|hone wala)\b/i,
    ],
    title: "Scare about your account",
    titleHi: "अकाउंट को लेकर डर",
    say: "Hang up and call the number on your card or the official website.",
    sayHi: "फ़ोन काटें और अपने कार्ड या आधिकारिक वेबसाइट वाले नंबर पर कॉल करें।",
  },
  {
    id: "call-verify",
    weight: 0.5,
    patterns: [
      /\b(verify|confirm|update)\b[^.]{0,20}\b(your )?(identity|details|card number|account number|date of birth|cvv|aadhaar|ssn|social security|bank details)\b/i,
      /\b(card number|cvv|expiry date|account number|routing number)\b/i,
    ],
    title: "They ask for your details",
    titleHi: "वे आपकी जानकारी माँग रहे हैं",
    say: "You called no one. Don't confirm anything. Hang up and call the official number.",
    sayHi: "कॉल आपने नहीं किया। कुछ भी कन्फ़र्म न करें। फ़ोन काटें और आधिकारिक नंबर पर कॉल करें।",
  },
  {
    id: "call-refund",
    weight: 0.5,
    patterns: [
      /\b(refund|cashback|you (have )?won|lottery|prize|overpaid|tax return)\b/i,
    ],
    title: "Money they say you're owed",
    titleHi: "जो पैसे आपको 'मिलने' वाले हैं",
    say: "Refunds and prizes never need your code, app or payment first. Hang up.",
    sayHi: "रिफ़ंड या इनाम के लिए पहले कोड, ऐप या पैसे की ज़रूरत नहीं होती। फ़ोन काटें।",
  },
];

export interface CallHit {
  id: string;
  title: string;
  titleHi: string;
  say: string;
  sayHi: string;
  weight: number;
  /** The words that set it off. */
  heard: string;
}

export type CallLevel = "listening" | "careful" | "hang-up";

export interface CallState {
  risk: number;
  level: CallLevel;
  hits: CallHit[];
}

/** Message rules that also make sense when said out loud, with what to say back. */
const RULE_SAY: Record<string, [string, string]> = {
  "asks-secret": ["Never read out a code or PIN. Hang up.", "कभी कोड या PIN न बोलें। फ़ोन काटें।"],
  "remote-app": ["Don't install anything. Hang up.", "कुछ भी इंस्टॉल न करें। फ़ोन काटें।"],
  "gift-card": ["Never pay by gift card. Hang up.", "गिफ़्ट कार्ड से कभी पैसे न दें। फ़ोन काटें।"],
  "secrecy": ["Scammers want you alone. Hang up and tell someone.", "ठग आपको अकेला रखना चाहते हैं। फ़ोन काटें और किसी को बताएँ।"],
};
const SAY_DEFAULT: [string, string] = ["Don't agree to anything. Hang up and call the official number.", "किसी बात पर हाँ न कहें। फ़ोन काटें और आधिकारिक नंबर पर कॉल करें।"];

/** Read a call transcript (and any boxes the person ticked) and say how risky the call is. */
export function coachCall(transcript: string, ticked: string[] = []): CallState {
  const hits: CallHit[] = [];
  const seen = new Set<string>();
  for (const cue of CALL_CUES) {
    const forced = ticked.includes(cue.id);
    let heard = "";
    for (const p of cue.patterns) {
      const m = transcript.match(p);
      if (m) {
        heard = m[0];
        break;
      }
    }
    if (!heard && !forced) continue;
    seen.add(cue.id);
    hits.push({ id: cue.id, title: cue.title, titleHi: cue.titleHi, say: cue.say, sayHi: cue.sayHi, weight: cue.weight, heard });
  }
  // The message rules catch the same tricks in other words.
  const flags: Flag[] = transcript.trim() ? findFlags(transcript) : [];
  const overlap: Record<string, string> = { "asks-secret": "call-code", "remote-app": "call-app", "gift-card": "call-move-money", secrecy: "call-stay", "authority-threat": "call-arrest", "safe-account": "call-move-money" };
  for (const f of flags) {
    if (overlap[f.id] && seen.has(overlap[f.id])) continue;
    if (f.weight < 0.3) continue;
    const [say, sayHi] = RULE_SAY[f.id] ?? SAY_DEFAULT;
    const [a, b] = f.spans[0] ?? [0, 0];
    hits.push({ id: f.id, title: f.title, titleHi: f.titleHi, say, sayHi, weight: f.weight, heard: transcript.slice(a, b) });
  }
  hits.sort((x, y) => y.weight - x.weight);
  // Noisy-OR: each cue on its own is a chance this is a scam.
  const risk = Math.round(100 * (1 - hits.reduce((p, h) => p * (1 - h.weight), 1)));
  const level: CallLevel = risk >= 70 ? "hang-up" : risk >= 35 ? "careful" : "listening";
  return { risk, level, hits };
}

/** Browser speech language for a region and app language. */
export function speechLang(region: string, lang: string): string {
  if (lang === "hi") return "hi-IN";
  if (lang === "es") return "es-ES";
  if (lang === "fr") return region === "CA" ? "fr-CA" : "fr-FR";
  if (lang === "ar") return "ar-AE";
  const map: Record<string, string> = { IN: "en-IN", US: "en-US", GB: "en-GB", CA: "en-CA", AU: "en-AU", SG: "en-SG", AE: "en-AE", EU: "en-IE" };
  return map[region] ?? "en-US";
}
