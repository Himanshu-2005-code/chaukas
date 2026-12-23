import type { Analysis } from "../engine/types";

export function buildWarning(a: Analysis, name?: string, nameHi?: string) {
  const top = a.flags.slice(0, 3);
  return [
    `⚠️ Scam alert${name ? `: ${name}` : ""}`,
    top.length ? `Signs: ${top.map((f) => f.title).join("; ")}.` : "",
    "Never share OTP/PIN. If money is lost, call 1930.",
    "",
    `⚠️ ठगी से सावधान${nameHi ? `: ${nameHi}` : ""}`,
    top.length ? `संकेत: ${top.map((f) => f.titleHi).join("; ")}।` : "",
    "OTP/PIN कभी न बताएँ। पैसे गए हों तो 1930 पर कॉल करें।",
    "",
    "Checked with Chaukas",
  ]
    .filter((l, i, arr) => l || arr[i - 1])
    .join("\n");
}
