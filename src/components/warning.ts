import type { Analysis } from "../engine/types";
import { REGIONS } from "../engine/regions";

/** A short warning to forward to the family group, in English and, for India, Hindi too. */
export function buildWarning(a: Analysis, name?: string, nameHi?: string) {
  const top = a.flags.slice(0, 3);
  const r = REGIONS[a.region];
  const help = r.hotline.tel ? `If money is lost, call ${r.hotline.label}.` : `If money is lost, call your bank's fraud line, then report it: ${r.hotline.label}.`;
  const lines = [
    `⚠️ Scam alert${name ? `: ${name}` : ""}`,
    top.length ? `Signs: ${top.map((f) => f.title).join("; ")}.` : "",
    `Never share a code or PIN. ${help}`,
  ];
  if (a.region === "IN") {
    lines.push(
      "",
      `⚠️ ठगी से सावधान${nameHi ? `: ${nameHi}` : ""}`,
      top.length ? `संकेत: ${top.map((f) => f.titleHi).join("; ")}।` : "",
      "OTP/PIN कभी न बताएँ। पैसे गए हों तो 1930 पर कॉल करें।",
    );
  }
  lines.push("", "Checked with Unbait · unbait-app.vercel.app");
  return lines.filter((l, i, arr) => l || arr[i - 1]).join("\n");
}
