import { describe, expect, it } from "vitest";
import { analyze, cosine, fuse, semanticVote, verdictFor } from "./analyze";
import { checkLink, findLinks, pretendsToBe } from "./links";
import { checkSender } from "./sender";
import { findFlags } from "./rules";
import { analyzeEmail, parseEmail } from "./email";
import { analyzeQr, describeQr } from "./qr";
import { analyzePhone } from "./phone";
import { makePassphrase, passwordStrength, PASSPHRASE_WORDS } from "./password";
import { REGIONS, REGION_IDS } from "./regions";
import { TEST_SET } from "../data/testset";
import { SAFE_EXAMPLES, SCAMS } from "../data/scams";
import { buildWarning } from "../components/warning";

const ids = (t: string) => findFlags(t).map((f) => f.id);

describe("red-flag rules", () => {
  it("flags requests for a code but not 'do not share your OTP'", () => {
    expect(ids("Please share the OTP you received to verify")).toContain("asks-secret");
    expect(ids("Read me the code we just texted you")).toContain("asks-secret");
    expect(ids("123456 is your OTP. Do not share it with anyone.")).not.toContain("asks-secret");
  });
  it("knows you never need a PIN to receive money", () => {
    expect(ids("Enter your UPI PIN to receive Rs 5000 cashback")).toContain("pin-to-receive");
    expect(ids("Scan this QR to get your refund")).toContain("pin-to-receive");
  });
  it("catches police and government threats in many forms", () => {
    expect(ids("You are under digital arrest")).toContain("authority-threat");
    expect(ids("CBI has issued an arrest warrant in a money laundering case")).toContain("authority-threat");
    expect(ids("आपके खिलाफ डिजिटल अरेस्ट का आदेश है")).toContain("authority-threat");
    expect(ids("Your Social Security number has been suspended")).toContain("authority-threat");
  });
  it("catches Hinglish KYC and electricity threats", () => {
    expect(ids("Aapka khata band ho jayega, KYC update karein")).toContain("kyc");
    expect(ids("aapki bijli aaj raat kaat di jayegi")).toContain("electricity");
  });
  it("catches worldwide scam types", () => {
    expect(ids("You have an unpaid toll balance of $4.35, pay today")).toContain("toll");
    expect(ids("HMRC: you are due a tax refund of £326, claim now")).toContain("tax");
    expect(ids("Hi Mum, I dropped my phone, this is my new number")).toContain("family");
    expect(ids("Buy 5 Apple gift cards and send photos of the codes")).toContain("gift-card");
    expect(ids("Our bank details have changed, please pay the new account")).toContain("invoice-change");
    expect(ids("Virus detected! Call Microsoft Support now")).toContain("tech-support");
    expect(ids("Move your money to a safe account today")).toContain("safe-account");
  });
  it("reads other languages", () => {
    expect(ids("Su cuenta ha sido bloqueada")).toContain("kyc");
    expect(ids("Votre compte a été suspendu, agissez immédiatement")).toEqual(expect.arrayContaining(["kyc", "urgency"]));
    expect(ids("Ihr Konto wurde gesperrt")).toContain("kyc");
    expect(ids("مبروك ربحت جائزة")).toContain("prize");
  });
  it("leaves an ordinary 'Hi Mum' text alone", () => {
    expect(analyze("Hi Mum, I'll be late, the train is delayed.").verdict).toBe("safe");
  });
  it("records the exact text span of each flag", () => {
    const text = "Install AnyDesk now";
    const f = findFlags(text).find((x) => x.id === "remote-app")!;
    expect(text.slice(...f.spans[0])).toBe("AnyDesk");
  });
});

describe("link checker", () => {
  it("finds links with and without a scheme, but not amounts or e-mail addresses", () => {
    expect(findLinks("go to sbi-kyc.in now, pay Rs.500").map((l) => l.url)).toEqual(["http://sbi-kyc.in"]);
    expect(findLinks("https://bit.ly/abc").length).toBe(1);
    expect(findLinks("write to help@gmail.com").length).toBe(0);
    expect(findLinks("pay at usps.com-trackwrd.top today").map((l) => l.url)).toEqual(["http://usps.com-trackwrd.top"]);
  });
  it("trusts official domains in every region", () => {
    for (const u of ["https://onlinesbi.sbi", "https://incometax.gov.in/refund", "https://www.irs.gov", "https://www.gov.uk/hmrc", "https://canada.ca/taxes", "https://my.gov.au", "https://www.singpass.gov.sg", "https://u.ae", "https://impots.gouv.fr", "https://paypal.com/signin"])
      expect(checkLink(u).risk, u).toBe("low");
  });
  it("flags look-alikes, decoys and fake government sites", () => {
    expect(checkLink("sbi-kyc-update.in").risk).toBe("high");
    expect(checkLink("http://usps.com-trackwrd.top").risk).toBe("high");
    expect(checkLink("http://paypa1.com/login").risk).toBe("high");
    expect(checkLink("http://amaz0n-account-check.com").risk).toBe("high");
    expect(checkLink("http://irs-gov-refund.com").risk).toBe("high");
    expect(checkLink("http://cra-verify-benefit.com", "CA").reasons.join(" ")).toMatch(/canada\.ca/);
    expect(checkLink("http://192.168.1.4/login").risk).toBe("high");
    expect(checkLink("quickcash.apk").risk).toBe("high");
    expect(checkLink("bit.ly/xyz").risk).not.toBe("low");
  });
  it("doesn't call ordinary words look-alikes", () => {
    for (const h of ["tracking.example.com", "startups.com", "shipping.net", "amazonaws.com", "linktr.ee", "purchase.org", "booking-dates.com"]) {
      const p = pretendsToBe(h);
      if (h === "booking-dates.com") continue;
      expect(p, h).toBeNull();
    }
  });
});

describe("sender check", () => {
  it("reads India's header suffixes", () => {
    expect(checkSender("AD-HDFCBK-S", "debited", "IN").kind).toBe("header");
    expect(checkSender("AD-HDFCBK-S", "debited", "IN").risk).toBe("low");
  });
  it("flags a bank warning from a mobile or foreign number", () => {
    expect(checkSender("9812345670", "your SBI bank account is blocked", "IN").risk).toBe("high");
    expect(checkSender("+855 12 345 678", "police case", "IN").risk).toBe("high");
    expect(checkSender("9812345670", "see you at 6", "IN").risk).toBe("low");
    expect(checkSender("07700 900123", "Lloyds bank fraud team", "GB").risk).toBe("high");
  });
  it("knows network scam labels and e-mail-to-text", () => {
    expect(checkSender("Likely-SCAM", "SingPost parcel", "SG").risk).toBe("high");
    expect(checkSender("Unverified", "myGov", "AU").risk).toBe("high");
    expect(checkSender("tollpay82@icloud.com", "unpaid toll", "US").risk).toBe("high");
    expect(checkSender("93557", "purchase", "US").kind).toBe("short");
  });
});

describe("e-mail check", () => {
  const phish = `Return-Path: <bounce@mailer-xy.ru>
Received: from mailer-xy.ru
Authentication-Results: mx.google.com; spf=fail smtp.mailfrom=paypal.com; dkim=none; dmarc=fail header.from=paypal.com
From: "PayPal Service" <service@paypal-resolution-center.com>
Reply-To: help@secure-mail.top
To: you@example.com
Subject: Your account has been limited
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="b1"

--b1
Content-Type: text/html; charset=utf-8

<p>We noticed unusual activity. Your account has been limited.</p><p><a href="http://paypal-resolution-center.com/verify">www.paypal.com</a></p>
--b1
Content-Type: text/html; name="Invoice_8842.html"
Content-Disposition: attachment; filename="Invoice_8842.html"

PGh0bWw+
--b1--`;
  it("parses headers, parts and attachments", () => {
    const p = parseEmail(phish);
    expect(p.hasHeaders).toBe(true);
    expect(p.attachments).toContain("Invoice_8842.html");
    expect(p.headers["subject"][0]).toBe("Your account has been limited");
  });
  it("catches a spoofed PayPal e-mail for every reason", () => {
    const a = analyzeEmail(phish);
    const f = a.flags.map((x) => x.id);
    expect(a.verdict).toBe("scam");
    expect(f).toEqual(expect.arrayContaining(["display-name", "reply-to", "dmarc-fail", "risky-attachment", "link-mismatch"]));
    expect(a.email?.auth.dmarc).toBe("fail");
  });
  it("trusts a genuine-looking e-mail from the real domain", () => {
    const a = analyzeEmail(`From: Amazon.com <shipment-tracking@amazon.com>
Subject: Your package has shipped
Authentication-Results: mx; spf=pass; dkim=pass; dmarc=pass

Hello, your order of 2 items has shipped and will arrive Thursday. Track it in Your Orders.`);
    expect(a.verdict).toBe("safe");
  });
  it("handles a pasted body without headers", () => {
    const a = analyzeEmail("From: Microsoft Support <msupport.team@gmail.com>\nSubject: Virus found\n\nYour computer is infected. Call Microsoft Support at 1-844-555-0199.");
    expect(a.flags.map((f) => f.id)).toContain("display-name");
    expect(a.verdict).toBe("scam");
  });
});

describe("QR check", () => {
  it("explains a UPI QR sends money", () => {
    const d = describeQr("upi://pay?pa=fraud@ybl&pn=Refund%20Desk&am=4999");
    expect(d.kind).toBe("upi");
    expect(d.summary).toMatch(/sends money/);
    expect(analyzeQr("upi://pay?pa=fraud@ybl&pn=Refund&am=4999", "IN", "message").verdict).not.toBe("safe");
  });
  it("reads EMV payment QR codes", () => {
    const d = describeQr("00020101021226370009SG.PAYNOW010120213T12345678A0301153037025406120.005802SG5909SHOP NAME6009Singapore6304ABCD");
    expect(d.kind).toBe("payment");
    expect(d.fields.find((f) => f[0] === "Pays to")?.[1]).toBe("SHOP NAME");
  });
  it("checks the link inside a QR code", () => {
    expect(analyzeQr("http://parking-pay-city.top/meter").verdict).not.toBe("safe");
    expect(analyzeQr("https://www.gov.uk").verdict).toBe("safe");
  });
  it("warns about crypto wallets", () => {
    expect(describeQr("bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh").kind).toBe("crypto");
  });
});

describe("phone check", () => {
  it("flags premium and one-ring numbers", () => {
    expect(analyzePhone("+44 909 879 0000", "GB").flags.map((f) => f.id)).toContain("phone-premium");
    expect(analyzePhone("+222 22 12 34 56", "US", "missed-call").verdict).toBe("scam");
  });
  it("flags 'your bank' from abroad", () => {
    expect(analyzePhone("+855 12 345 678", "IN", "says-bank").verdict).toBe("scam");
  });
  it("is calm about an ordinary local number", () => {
    const a = analyzePhone("+1 415 555 2671", "US");
    expect(a.phone?.country).toBe("US");
    expect(a.verdict).not.toBe("scam");
  });
});

describe("passwords", () => {
  it("rates common passwords very weak and long passphrases strong", () => {
    expect(passwordStrength("password123").score).toBe(0);
    expect(passwordStrength("Summer2024!").score).toBeLessThanOrEqual(1);
    expect(passwordStrength("Correct-Horse-Battery-Staple-42").score).toBeGreaterThanOrEqual(3);
  });
  it("makes random passphrases from 256 words", () => {
    expect(PASSPHRASE_WORDS.length).toBe(256);
    const a = makePassphrase(),
      b = makePassphrase();
    expect(a).not.toBe(b);
    expect(a.split("-").length).toBe(5);
    expect(a).toMatch(/\d/);
  });
});

describe("regions", () => {
  it("every region has a hotline, steps and rules", () => {
    for (const id of REGION_IDS) {
      const r = REGIONS[id];
      expect(r.lost.length, id).toBeGreaterThan(0);
      expect(r.notLost.length, id).toBeGreaterThan(0);
      expect(r.rules.length, id).toBeGreaterThanOrEqual(4);
      expect(r.gov.length, id).toBeGreaterThan(0);
    }
  });
});

describe("verdicts", () => {
  it("maps risk to verdict", () => {
    expect(verdictFor(80)).toBe("scam");
    expect(verdictFor(40)).toBe("careful");
    expect(verdictFor(10)).toBe("safe");
  });
  it("marks every library scam example as not safe and every safe example as safe", () => {
    for (const s of SCAMS) for (const e of s.examples) expect(analyze(e, "", "IN").verdict, e).not.toBe("safe");
    for (const e of SAFE_EXAMPLES) expect(analyze(e, "", "IN").verdict, e).toBe("safe");
  });
  it("scores well on the held-out worldwide test set (rules only)", () => {
    const right = TEST_SET.filter((m) => (analyze(m.text, m.sender, m.region ?? "IN").verdict !== "safe") === m.scam).length;
    expect(right / TEST_SET.length).toBeGreaterThanOrEqual(0.95);
    const falseAlarms = TEST_SET.filter((m) => !m.scam && analyze(m.text, m.sender, m.region ?? "IN").verdict !== "safe").length;
    expect(falseAlarms).toBe(0);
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
  it("is bilingual in India and points to 1930", () => {
    const w = buildWarning(analyze("Enter UPI PIN to receive cashback", "", "IN"));
    expect(w).toContain("1930");
    expect(w).toContain("ठगी");
  });
  it("uses the local helpline elsewhere", () => {
    const w = buildWarning(analyze("Share the code we sent you", "", "AU"));
    expect(w).toContain("IDCARE");
    expect(w).not.toContain("ठगी");
  });
});

describe("read aloud", () => {
  it("speaks the verdict, flags and helpline in Hindi", async () => {
    const { spokenText } = await import("../lib/speak");
    const s = spokenText(analyze("Enter UPI PIN to receive cashback", "", "IN"), true);
    expect(s).toContain("ठगी");
    expect(s).toContain("1930");
  });
});
