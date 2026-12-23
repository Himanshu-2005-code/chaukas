import { describe, expect, it } from "vitest";
import { analyze, cosine, fuse, semanticVote, verdictFor } from "./analyze";
import { checkLink, findLinks } from "./links";
import { checkSender } from "./sender";
import { findFlags } from "./rules";
import { TEST_SET } from "../data/testset";
import { SAFE_EXAMPLES, SCAMS } from "../data/scams";
import { buildWarning } from "../components/warning";

const ids = (t: string) => findFlags(t).map((f) => f.id);

describe("red-flag rules", () => {
  it("flags requests for an OTP but not 'do not share your OTP'", () => {
    expect(ids("Please share the OTP you received to verify")).toContain("asks-secret");
    expect(ids("123456 is your OTP. Do not share it with anyone.")).not.toContain("asks-secret");
  });
  it("knows you never need a PIN to receive money", () => {
    expect(ids("Enter your UPI PIN to receive Rs 5000 cashback")).toContain("pin-to-receive");
    expect(ids("Scan this QR to get your refund")).toContain("pin-to-receive");
  });
  it("catches digital arrest and authority threats, including Hindi", () => {
    expect(ids("You are under digital arrest")).toContain("authority-threat");
    expect(ids("CBI has issued an arrest warrant in a money laundering case")).toContain("authority-threat");
    expect(ids("आपके खिलाफ डिजिटल अरेस्ट का आदेश है")).toContain("authority-threat");
  });
  it("catches Hinglish KYC and electricity threats", () => {
    expect(ids("Aapka khata band ho jayega, KYC update karein")).toContain("kyc");
    expect(ids("aapki bijli aaj raat kaat di jayegi")).toContain("electricity");
  });
  it("records the exact text span of each flag", () => {
    const text = "Install AnyDesk now";
    const f = findFlags(text).find((x) => x.id === "remote-app")!;
    expect(text.slice(...f.spans[0])).toBe("AnyDesk");
  });
});

describe("link checker", () => {
  it("finds links with and without a scheme, but not amounts", () => {
    expect(findLinks("go to sbi-kyc.in now, pay Rs.500").map((l) => l.url)).toEqual(["http://sbi-kyc.in"]);
    expect(findLinks("https://bit.ly/abc").length).toBe(1);
  });
  it("trusts official domains and flags look-alikes", () => {
    expect(checkLink("https://onlinesbi.sbi").risk).toBe("low");
    expect(checkLink("https://incometax.gov.in/refund").risk).toBe("low");
    expect(checkLink("sbi-kyc-update.in").risk).toBe("high");
    expect(checkLink("http://192.168.1.4/login").risk).toBe("high");
    expect(checkLink("quickcash.apk").risk).toBe("high");
    expect(checkLink("bit.ly/xyz").risk).not.toBe("low");
  });
});

describe("sender check", () => {
  it("reads TRAI header suffixes", () => {
    expect(checkSender("AD-HDFCBK-S", "debited").kind).toBe("header");
    expect(checkSender("AD-HDFCBK-S", "debited").risk).toBe("low");
  });
  it("flags a bank warning from a mobile or foreign number", () => {
    expect(checkSender("9812345670", "your SBI bank account is blocked").risk).toBe("high");
    expect(checkSender("+855 12 345 678", "police case").risk).toBe("high");
    expect(checkSender("9812345670", "see you at 6").risk).toBe("low");
  });
});

describe("verdicts", () => {
  it("maps risk to verdict", () => {
    expect(verdictFor(80)).toBe("scam");
    expect(verdictFor(40)).toBe("careful");
    expect(verdictFor(10)).toBe("safe");
  });
  it("marks every library scam example as not safe and every safe example as safe", () => {
    for (const s of SCAMS) for (const e of s.examples) expect(analyze(e).verdict, e).not.toBe("safe");
    for (const e of SAFE_EXAMPLES) expect(analyze(e).verdict, e).toBe("safe");
  });
  it("scores well on the held-out test set (rules only)", () => {
    const right = TEST_SET.filter((m) => (analyze(m.text, m.sender).verdict !== "safe") === m.scam).length;
    expect(right / TEST_SET.length).toBeGreaterThanOrEqual(0.9);
  });
});

describe("AI fusion", () => {
  const lib = [
    { text: "a", label: "kyc" as const, vec: [1, 0, 0] },
    { text: "b", label: "kyc" as const, vec: [0.9, 0.1, 0] },
    { text: "c", label: "safe" as const, vec: [0, 1, 0] },
  ];
  it("cosine works", () => {
    expect(cosine([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0);
  });
  it("raises risk for a message close to known scams even with no rule fired", () => {
    const base = analyze("hello there");
    const out = fuse(base, semanticVote([1, 0.05, 0], lib, 3));
    expect(out.risk).toBeGreaterThan(base.risk);
    expect(out.type).toBe("kyc");
  });
  it("does not erase strong red flags when the AI thinks it is safe", () => {
    const base = analyze("Share the OTP you received to stop the block");
    const out = fuse(base, semanticVote([0, 1, 0], lib, 3));
    expect(out.verdict).not.toBe("safe");
  });
});

describe("family warning", () => {
  it("is bilingual and points to 1930", () => {
    const w = buildWarning(analyze("Enter UPI PIN to receive cashback"));
    expect(w).toContain("1930");
    expect(w).toContain("ठगी");
  });
});

describe("read aloud", () => {
  it("speaks the verdict, flags and helpline in Hindi", async () => {
    const { spokenText } = await import("../lib/speak");
    const s = spokenText(analyze("Enter UPI PIN to receive cashback"), true);
    expect(s).toContain("ठगी");
    expect(s).toContain("1930");
  });
});
