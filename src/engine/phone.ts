import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import type { Analysis, Flag, PhoneReport, RegionId } from "./types";
import { verdictFor } from "./analyze";
import { REGIONS } from "./regions";

/** Calling codes behind "one-ring" (wangiri) callbacks that charge you a lot per minute. */
const WANGIRI = ["222", "223", "224", "225", "232", "234", "236", "237", "241", "242", "243", "252", "257", "269", "290", "375", "381", "382", "383", "387", "389", "675", "678", "882", "883", "881", "979", "870"];

const TYPE_NAMES: Record<string, string> = {
  MOBILE: "Mobile",
  FIXED_LINE: "Landline",
  FIXED_LINE_OR_MOBILE: "Landline or mobile",
  TOLL_FREE: "Toll-free",
  PREMIUM_RATE: "Premium-rate",
  SHARED_COST: "Shared-cost",
  VOIP: "Internet (VoIP) number",
  PERSONAL_NUMBER: "Personal (forwarding) number",
  PAGER: "Pager",
  UAN: "Company number",
  VOICEMAIL: "Voicemail",
};

const COUNTRY_TO_REGION: Record<string, RegionId> = {
  IN: "IN", US: "US", GB: "GB", CA: "CA", AU: "AU", SG: "SG", AE: "AE",
  FR: "EU", DE: "EU", ES: "EU", IT: "EU", NL: "EU", BE: "EU", IE: "EU", PT: "EU", AT: "EU", SE: "EU", DK: "EU", FI: "EU", PL: "EU", CZ: "EU", GR: "EU",
  HU: "EU", RO: "EU", BG: "EU", HR: "EU", SI: "EU", SK: "EU", LT: "EU", LV: "EU", EE: "EU", LU: "EU", MT: "EU", CY: "EU",
};
const DEFAULT_COUNTRY: Record<RegionId, CountryCode> = { IN: "IN", US: "US", GB: "GB", EU: "FR", CA: "CA", AU: "AU", SG: "SG", AE: "AE" };

function flag(id: string, weight: number, title: string, titleHi: string, why: string, whyHi: string): Flag {
  return { id, weight, title, titleHi, why, whyHi, spans: [] };
}

export type PhoneContext = "missed-call" | "says-bank" | "says-government" | "texted-me" | "unknown";

/** Check a phone number: where it's from, what kind it is, and what that means. */
export function analyzePhone(input: string, region: RegionId = "US", context: PhoneContext = "unknown"): Analysis {
  const r = REGIONS[region];
  const n = parsePhoneNumberFromString(input.trim(), DEFAULT_COUNTRY[region]);
  const flags: Flag[] = [];
  const notes: string[] = [];
  let names = new Intl.DisplayNames(["en"], { type: "region" });
  const countryName = (c?: string) => {
    try {
      return c ? (names.of(c) ?? c) : "Unknown";
    } catch {
      names = new Intl.DisplayNames(["en"], { type: "region" });
      return c ?? "Unknown";
    }
  };

  let report: PhoneReport;
  if (!n) {
    report = { input, e164: "", country: "", countryName: "Unknown", type: "Unknown", valid: false, notes: ["This doesn't look like a phone number. Include the country code if it's from abroad, for example +44."], risk: "low" };
  } else {
    const type = n.getType();
    const valid = n.isValid();
    const cc = n.countryCallingCode;
    const home = COUNTRY_TO_REGION[n.country ?? ""] === region || r.callingCodes.includes(cc);
    if (!valid) {
      flags.push(flag("phone-invalid", 0.35, "This isn't a real, valid number pattern", "यह असली नंबर जैसा नहीं है", "Numbers that can't exist are a sign the caller ID was faked (spoofed).", "ऐसे नंबर का मतलब हो सकता है कि कॉलर ID नकली (spoofed) है।"));
    }
    if (type === "PREMIUM_RATE") {
      flags.push(flag("phone-premium", 0.75, "Premium-rate number: calling it costs a lot", "प्रीमियम नंबर: कॉल करना बहुत महँगा", "Premium numbers charge high per-minute fees. Scam texts and missed calls push you to call them.", "प्रीमियम नंबर पर कॉल के ज़्यादा पैसे लगते हैं।"));
    } else if (type === "PERSONAL_NUMBER") {
      flags.push(flag("phone-personal", 0.6, "A forwarding number that can hide who's really calling", "फ़ॉरवर्ड होने वाला नंबर जो असली कॉलर छुपाता है", "“Personal numbers” (such as UK 070) look like mobiles but forward anywhere in the world and can cost more to call.", "ऐसे नंबर मोबाइल जैसे दिखते हैं पर दुनिया में कहीं भी फ़ॉरवर्ड होते हैं।"));
    } else if (type === "SHARED_COST") {
      notes.push("A shared-cost number: calling it may cost more than a normal call.");
    } else if (type === "VOIP") {
      flags.push(flag("phone-voip", context === "says-bank" || context === "says-government" ? 0.45 : 0.25, "An internet (VoIP) number", "इंटरनेट (VoIP) नंबर", "Internet numbers are cheap, quick to get and hard to trace, so scammers use them a lot. Real businesses use them too.", "इंटरनेट नंबर सस्ते और मुश्किल से ट्रेस होते हैं, इसलिए ठग इनका इस्तेमाल करते हैं।"));
    }
    if (WANGIRI.some((w) => cc === w)) {
      flags.push(
        flag(
          "phone-wangiri",
          context === "missed-call" ? 0.8 : 0.55,
          `A number from ${countryName(n.country)} used in “one-ring” scams`,
          "“एक घंटी” वाली ठगी में इस्तेमाल होने वाला देश",
          "Scammers ring once from these countries so you call back and pay huge per-minute fees. Don't call back numbers you don't know.",
          "ठग एक घंटी देकर कॉल बैक करवाते हैं, जिसका बहुत पैसा लगता है। अनजान नंबर पर कॉल बैक न करें।",
        ),
      );
    } else if (!home) {
      const claims = context === "says-bank" || context === "says-government";
      flags.push(
        flag(
          "phone-foreign",
          claims ? 0.75 : context === "missed-call" ? 0.35 : 0.25,
          `A number from ${countryName(n.country)}, not ${r.name}`,
          `${countryName(n.country)} का नंबर, ${r.nameHi} का नहीं`,
          claims ? `Your bank and the ${r.name} government don't call from foreign numbers.` : "Be careful with calls and texts from abroad when you don't know the person.",
          claims ? "आपका बैंक और सरकार विदेशी नंबर से कॉल नहीं करते।" : "अनजान विदेशी नंबरों से सावधान रहें।",
        ),
      );
    }
    if (home && context === "says-bank" && (type === "MOBILE" || type === "FIXED_LINE_OR_MOBILE") && region !== "EU") {
      flags.push(flag("phone-bank-mobile", 0.55, "“Your bank” calling from an ordinary mobile", "“आपका बैंक” साधारण मोबाइल से", "Banks call from their own numbers. Hang up and call the number on your card.", "बैंक अपने नंबर से कॉल करते हैं। फ़ोन रखें और कार्ड पर लिखे नंबर पर कॉल करें।"));
    }
    if (region === "IN" && /^\+91140/.test(n.number)) notes.push("140-series numbers are for promotional calls in India, never for account warnings.");
    if (region === "IN" && /^\+91160[01]/.test(n.number)) notes.push("In India, banks and regulated financial firms call from 1600-series numbers.");
    if (type === "TOLL_FREE") notes.push("A toll-free number. Real companies use them, but so do scammers: check it against the company's own website.");
    notes.push("Caller ID can be faked: even if your bank's real number shows on screen, hang up and call the number on your card yourself.");
    const risk = flags.some((f) => f.weight >= 0.6) ? "high" : flags.some((f) => f.weight >= 0.3) ? "medium" : "low";
    report = { input, e164: n.number, country: n.country ?? "", countryName: countryName(n.country), type: type ? (TYPE_NAMES[type] ?? type) : "Unknown type", valid, notes, risk };
  }
  if (context === "says-government") {
    flags.push(flag("phone-gov-call", 0.35, "A caller who says they're the government or police", "सरकार या पुलिस होने का दावा करने वाला कॉलर", `Agencies don't demand payment or personal details on a call. Hang up and contact them through ${r.govLabel} sites.`, "सरकारी विभाग कॉल पर भुगतान या जानकारी नहीं माँगते।"));
  }
  flags.sort((a, b) => b.weight - a.weight);
  const risk = Math.round((1 - flags.reduce((acc, f) => acc * (1 - f.weight), 1)) * 100);
  return {
    kind: "phone",
    region,
    verdict: verdictFor(risk),
    risk,
    type: flags.some((f) => f.id === "phone-gov-call") ? "digital-arrest" : null,
    semantic: null,
    flags,
    words: input,
    links: [],
    sender: { kind: "none", label: report.e164 || input, note: "", risk: report.risk },
    safeSignals: [],
    phone: report,
  };
}
