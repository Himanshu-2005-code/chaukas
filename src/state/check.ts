import { useSyncExternalStore } from "react";
import { addFlags, analyze } from "../engine/analyze";
import { analyzeEmail } from "../engine/email";
import { analyzeQr } from "../engine/qr";
import { lookupFlags } from "../engine/lookup";
import type { Analysis, CheckKind } from "../engine/types";
import type { PhoneContext } from "../engine/phone";
import { refineWithAi } from "../lib/check";
import { lookupLink } from "../lib/lookup";
import { addHistory, getSettings } from "./store";

export type AiNote =
  | { kind: "pending" }
  | { kind: "off" }
  | { kind: "unavailable" }
  | { kind: "skipped" }
  | { kind: "match"; safe: boolean; similarity: number; example: string };

export type LookupState = { kind: "idle" } | { kind: "loading"; url: string } | { kind: "done"; url: string } | { kind: "error"; url: string; message: string };

export interface CheckInput {
  kind: CheckKind;
  text: string;
  sender?: string;
  /** Where a QR code was found. */
  qrContext?: "public" | "message" | "unknown";
  phoneContext?: PhoneContext;
  /** A screenshot the text was read from, kept in memory for the evidence pack. */
  image?: string;
}

export interface CheckState {
  id: number;
  kind: CheckKind;
  text: string;
  sender: string;
  image?: string;
  a: Analysis | null;
  ai: AiNote;
  lookup: LookupState;
}

let state: CheckState = { id: 0, kind: "message", text: "", sender: "", a: null, ai: { kind: "off" }, lookup: { kind: "idle" } };
const listeners = new Set<() => void>();
const set = (s: CheckState) => {
  state = s;
  listeners.forEach((l) => l());
};

export function useCheck(): CheckState {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => state,
  );
}
export function getCheck() {
  return state;
}

function wordsOf(a: Analysis, text: string): string | null {
  if (a.kind === "message") return text;
  if (a.kind === "email") return [a.email?.subject, text].filter(Boolean).join("\n").slice(0, 2000);
  if (a.kind === "qr" && a.qr?.kind === "text") return text;
  return null;
}

function remember(s: CheckState) {
  if (!s.a) return;
  // Phone numbers and QR contents are kept too; passwords never reach here.
  addHistory({ kind: s.kind, text: s.text.slice(0, 4000), sender: s.sender, verdict: s.a.verdict, risk: s.a.risk });
}

/** Check something. Rules give an answer at once; the on-device AI and live lookup refine it. */
export async function runCheck(input: CheckInput): Promise<CheckState> {
  const body = input.text.trim();
  const sender = (input.sender ?? "").trim();
  const id = state.id + 1;
  const { ai: aiOn, region, lookup } = getSettings();
  let a: Analysis;
  if (input.kind === "email") a = analyzeEmail(body, region);
  else if (input.kind === "qr") a = analyzeQr(body, region, input.qrContext ?? "unknown");
  else if (input.kind === "phone") {
    const { analyzePhone } = await import("../engine/phone");
    a = analyzePhone(body, region, input.phoneContext ?? "unknown");
  } else a = analyze(body, sender, region, input.kind);

  const words = wordsOf(a, body);
  set({ id, kind: input.kind, text: body, sender, image: input.image, a, ai: !words ? { kind: "skipped" } : aiOn ? { kind: "pending" } : { kind: "off" }, lookup: { kind: "idle" } });

  const firstLink = a.links[0]?.url ?? (a.qr?.kind === "url" ? a.qr.raw : null);
  if (firstLink && (lookup === "always" || (input.kind === "link" && lookup !== "never"))) void runLookup(firstLink);

  if (!words || !aiOn) {
    remember(state);
    return state;
  }
  refineWithAi(a, words)
    .catch(() => null)
    .then((fused) => {
      if (state.id !== id || !state.a) return;
      if (fused?.semantic) {
        // Keep anything the live lookup added meanwhile.
        const extra = state.a.flags.filter((f) => f.id.startsWith("lookup-"));
        const merged = addFlags({ ...fused, lookup: state.a.lookup }, extra);
        set({ ...state, a: merged, ai: { kind: "match", safe: fused.semantic.type === "safe", similarity: fused.semantic.similarity, example: fused.semantic.example } });
      } else set({ ...state, ai: { kind: "unavailable" } });
      remember(state);
    });
  return state;
}

/** Look one link up live on the server (domain age, redirects, fake sign-in pages). */
export async function runLookup(url: string) {
  const id = state.id;
  set({ ...state, lookup: { kind: "loading", url } });
  try {
    const l = await lookupLink(url);
    if (state.id !== id || !state.a) return;
    const a = addFlags({ ...state.a, lookup: l }, lookupFlags(l, state.a.region));
    set({ ...state, a, lookup: { kind: "done", url } });
    remember(state);
  } catch (e) {
    if (state.id !== id) return;
    set({ ...state, lookup: { kind: "error", url, message: e instanceof Error ? e.message : "Lookup failed" } });
  }
}
