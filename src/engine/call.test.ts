import { describe, expect, it } from "vitest";
import { coachCall } from "./call";

describe("call coach", () => {
  it("says hang up when the caller asks for the code", () => {
    const s = coachCall("hello this is your bank fraud team please read me the code we just sent to your phone");
    expect(s.level).toBe("hang-up");
    expect(s.hits[0].id).toBe("call-code");
  });
  it("catches a digital arrest script", () => {
    const s = coachCall("this is the CBI officer, a case has been registered against you for money laundering, do not hang up");
    expect(s.level).toBe("hang-up");
    expect(s.hits.map((h) => h.id)).toEqual(expect.arrayContaining(["call-arrest", "call-stay"]));
  });
  it("catches safe-account and gift-card requests", () => {
    expect(coachCall("you need to move your savings to a safe account today").level).toBe("hang-up");
    expect(coachCall("go to the store and buy some gift cards").level).not.toBe("listening");
  });
  it("catches remote access apps", () => {
    expect(coachCall("please download anydesk so I can fix your computer").hits[0].id).toBe("call-app");
  });
  it("works in Hinglish", () => {
    expect(coachCall("sir otp batao jaldi, phone mat kaatna").level).toBe("hang-up");
  });
  it("stays calm on an ordinary call", () => {
    const s = coachCall("hi it's Sam, are we still on for dinner on Friday? I'll bring the dessert");
    expect(s.level).toBe("listening");
    expect(s.hits).toHaveLength(0);
  });
  it("counts boxes the person ticked", () => {
    expect(coachCall("", ["call-arrest"]).level).toBe("hang-up");
    expect(coachCall("", ["call-blocked"]).level).toBe("careful");
  });
});

import { redact, scamKey } from "./redact";
describe("redact for the community feed", () => {
  const m = "Dear Priya Sharma, your SBI account 1234567890 is blocked. Update KYC at https://sbi-kyc-update.top/login?id=88231 or call +91 98765 43210. OTP 482913. Email help@sbi-care.top";
  it("removes names, numbers, codes, e-mails and link paths", () => {
    const r = redact(m);
    expect(r).not.toMatch(/Priya|1234567890|98765|482913|help@|88231/);
    expect(r).toContain("sbi-kyc-update.top");
    expect(r).toContain("Dear [name]");
  });
  it("gives the same key when only the numbers change", () => {
    expect(scamKey(m)).toBe(scamKey(m.replace("482913", "111222").replace("Priya Sharma", "Ravi Kumar")));
  });
});
