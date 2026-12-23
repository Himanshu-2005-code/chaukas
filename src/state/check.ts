import { useSyncExternalStore } from "react";
import { analyze } from "../engine/analyze";
import type { Analysis } from "../engine/types";
import { checkWithAi } from "../lib/check";
import { addHistory, getSettings } from "./store";

export type AiNote =
  | { kind: "pending" }
  | { kind: "off" }
  | { kind: "unavailable" }
  | { kind: "match"; safe: boolean; similarity: number; example: string };

export interface CheckState {
  id: number;
  text: string;
  sender: string;
  a: Analysis | null;
  ai: AiNote;
}

let state: CheckState = { id: 0, text: "", sender: "", a: null, ai: { kind: "off" } };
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

/** Check a message: rules give an answer at once, the on-device AI refines it. */
export function runCheck(text: string, sender: string): CheckState {
  const body = text.trim();
  const id = state.id + 1;
  const aiOn = getSettings().ai;
  const a = analyze(body, sender);
  set({ id, text: body, sender, a, ai: aiOn ? { kind: "pending" } : { kind: "off" } });
  if (!aiOn) {
    addHistory({ text: body, sender, verdict: a.verdict, risk: a.risk });
    return state;
  }
  checkWithAi(body, sender)
    .catch(() => null)
    .then((fused) => {
      if (state.id !== id) return;
      if (fused?.semantic) {
        set({
          ...state,
          a: fused,
          ai: { kind: "match", safe: fused.semantic.type === "safe", similarity: fused.semantic.similarity, example: fused.semantic.example },
        });
      } else set({ ...state, ai: { kind: "unavailable" } });
      addHistory({ text: body, sender, verdict: state.a!.verdict, risk: state.a!.risk });
    });
  return state;
}
