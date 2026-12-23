import { useSyncExternalStore } from "react";
import type { Verdict } from "../engine/types";

export type Lang = "en" | "hi";
export type Theme = "auto" | "stamp" | "raat" | "akhbaar" | "rangoli" | "neon";

export interface Settings {
  lang: Lang;
  theme: Theme;
  ai: boolean;
  bigText: boolean;
  history: boolean;
}

export interface HistoryItem {
  id: string;
  at: number;
  text: string;
  sender: string;
  verdict: Verdict;
  risk: number;
}

const KEY = "chaukas.v1";
interface State {
  settings: Settings;
  history: HistoryItem[];
}
const DEFAULTS: State = {
  settings: { lang: "en", theme: "auto", ai: true, bigText: false, history: true },
  history: [],
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<State>;
    const settings = { ...DEFAULTS.settings, ...parsed.settings };
    // Older versions stored system / light / dark.
    const old: Record<string, Theme> = { system: "auto", light: "stamp", dark: "raat" };
    if (old[settings.theme as string]) settings.theme = old[settings.theme as string];
    return { settings, history: parsed.history ?? [] };
  } catch {
    return DEFAULTS;
  }
}

let state: State = load();
const listeners = new Set<() => void>();
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode: keep working in memory */
  }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));

export function useStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
export function getSettings(): Settings {
  return state.settings;
}
export function setSettings(patch: Partial<Settings>) {
  state = { ...state, settings: { ...state.settings, ...patch } };
  if (patch.history === false) state = { ...state, history: [] };
  save();
}
export function addHistory(item: Omit<HistoryItem, "id" | "at">) {
  if (!state.settings.history) return;
  const dup = state.history[0];
  if (dup && dup.text === item.text && dup.sender === item.sender) {
    state = { ...state, history: [{ ...dup, verdict: item.verdict, risk: item.risk }, ...state.history.slice(1)] };
  } else {
    const entry = { ...item, id: Math.random().toString(36).slice(2, 10), at: Date.now() };
    state = { ...state, history: [entry, ...state.history].slice(0, 30) };
  }
  save();
}
export function clearHistory() {
  state = { ...state, history: [] };
  save();
}

/** Pick the English or Hindi string for the current language. */
export function useT() {
  const { settings } = useStore();
  return (en: string, hi: string) => (settings.lang === "hi" ? hi : en);
}
