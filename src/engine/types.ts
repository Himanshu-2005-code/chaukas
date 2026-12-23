export type Verdict = "scam" | "careful" | "safe";

export type ScamType =
  | "kyc"
  | "upi"
  | "digital-arrest"
  | "job"
  | "investment"
  | "lottery"
  | "courier"
  | "electricity"
  | "loan"
  | "customer-care"
  | "otp"
  | "sextortion";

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
}

export interface SenderReport {
  kind: "header" | "mobile" | "international" | "short" | "unknown" | "none";
  label: string;
  note: string;
  risk: "high" | "medium" | "low";
}

export interface Analysis {
  verdict: Verdict;
  /** 0..100 */
  risk: number;
  type: ScamType | null;
  /** Meaning-based match to known scam patterns (null if the AI model is off or not loaded). */
  semantic: { type: ScamType | "safe"; similarity: number; example: string } | null;
  flags: Flag[];
  links: LinkReport[];
  sender: SenderReport;
  safeSignals: string[];
}
