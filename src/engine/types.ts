export type Verdict = "scam" | "careful" | "safe";

/** The eight regions Unbait knows in detail. Everything else still gets the global checks. */
export type RegionId = "IN" | "US" | "GB" | "EU" | "CA" | "AU" | "SG" | "AE";

export type ScamType =
  | "kyc" // account locked / verify your account
  | "upi" // payment-request and "sent by mistake" tricks
  | "digital-arrest" // fake police, government or "digital arrest"
  | "job"
  | "investment"
  | "lottery"
  | "courier"
  | "electricity" // utility cut-off
  | "loan"
  | "customer-care" // fake support, remote-access apps
  | "otp"
  | "sextortion"
  | "toll" // unpaid toll or traffic fine
  | "tax" // tax refund or tax penalty
  | "family" // "Hi Mum, this is my new number"
  | "romance" // wrong-number openers, romance and "pig butchering"
  | "tech-support" // virus pop-ups, fake renewals
  | "gift-card"
  | "invoice"; // "our bank details have changed"

/** What was checked. */
export type CheckKind = "message" | "email" | "link" | "qr" | "phone";

/** One red flag found in a message, with the text that triggered it. */
export interface Flag {
  id: string;
  /** How much this flag alone raises the risk, 0..1. */
  weight: number;
  title: string;
  titleHi: string;
  why: string;
  whyHi: string;
  /** Character ranges in the original message to highlight. */
  spans: Array<[number, number]>;
  /** Scam type this flag points to, if any. */
  type?: ScamType;
}

export interface LinkReport {
  url: string;
  host: string;
  risk: "high" | "medium" | "low";
  reasons: string[];
  /** Brand the link pretends to be, if any. */
  pretends?: string;
}

export interface SenderReport {
  kind: "header" | "mobile" | "international" | "short" | "email" | "label" | "unknown" | "none";
  label: string;
  note: string;
  risk: "high" | "medium" | "low";
}

export interface EmailReport {
  fromName: string;
  fromAddress: string;
  fromDomain: string;
  replyTo: string;
  returnPath: string;
  subject: string;
  auth: { spf: string; dkim: string; dmarc: string };
  attachments: string[];
  /** True when the paste had real headers, not just a body. */
  hasHeaders: boolean;
}

export interface QrReport {
  kind: "url" | "payment" | "upi" | "crypto" | "wifi" | "contact" | "phone" | "sms" | "email" | "text";
  raw: string;
  /** Plain-English summary of what scanning it does. */
  summary: string;
  fields: Array<[string, string]>;
}

export interface PhoneReport {
  input: string;
  e164: string;
  country: string;
  countryName: string;
  type: string;
  valid: boolean;
  notes: string[];
  risk: "high" | "medium" | "low";
}

/** Live lookup of a link, done on the server only when the user asks. */
export interface LookupReport {
  domain: string;
  registered: string | null;
  ageDays: number | null;
  registrar: string | null;
  resolves: boolean;
  ips: string[];
  hasMail: boolean;
  hops: Array<{ url: string; status: number }>;
  finalUrl: string;
  finalHost: string;
  https: boolean;
  /** The final page's <title>, if it loaded. */
  title: string | null;
  /** The final page has a password box. */
  asksPassword: boolean;
  safeBrowsing: "clean" | "listed" | "not-checked";
  error?: string;
}

export interface Analysis {
  kind: CheckKind;
  region: RegionId;
  verdict: Verdict;
  /** 0..100 */
  risk: number;
  type: ScamType | null;
  /** Meaning-based match to known scam patterns (null if the AI model is off or not loaded). */
  semantic: { type: ScamType | "safe"; similarity: number; example: string } | null;
  flags: Flag[];
  /** The exact text the rules read; flag spans point into it. */
  words: string;
  links: LinkReport[];
  sender: SenderReport;
  safeSignals: string[];
  email?: EmailReport;
  qr?: QrReport;
  phone?: PhoneReport;
  lookup?: LookupReport;
}
