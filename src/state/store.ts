import { useSyncExternalStore } from "react";
import type { CheckKind, RegionId, Verdict } from "../engine/types";
import { detectRegion } from "../engine/regions";

import { tr, type Lang } from "../i18n";
export type { Lang };
export type Theme = "auto" | "ink" | "night" | "print" | "festival" | "neon";
export type TextSize = "normal" | "large" | "xl";
export type Motion = "full" | "reduced" | "off";
export type LookupPref = "ask" | "always" | "never";

export interface Settings {
  lang: Lang;
  theme: Theme;
  region: RegionId;
  ai: boolean;
  textSize: TextSize;
  motion: Motion;
  scene3d: boolean;
  intro: boolean;
  lookup: LookupPref;
  voiceRate: number;
  history: boolean;
}

export interface HistoryItem {
  id: string;
  at: number;
  kind: CheckKind;
  text: string;
  sender: string;
  verdict: Verdict;
  risk: number;
}

const KEY = "unbait.v1";
const OLD_KEY = "chaukas.v1";
interface State {
  settings: Settings;
  history: HistoryItem[];
}
function defaults(): State {
  return {
    settings: { lang: "en", theme: "auto", region: detectRegion(), ai: true, textSize: "normal", motion: "full", scene3d: true, intro: true, lookup: "ask", voiceRate: 0.92, history: true },
    history: [],
  };
}

const OLD_THEMES: Record<string, Theme> = { stamp: "ink", raat: "night", akhbaar: "print", rangoli: "festival", system: "auto", light: "ink", dark: "night" };

function load(): State {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
    if (!raw) return d;
    const parsed = JSON.parse(raw) as Partial<State> & { settings?: Partial<Settings> & { bigText?: boolean } };
    const settings = { ...d.settings, ...parsed.settings } as Settings & { bigText?: boolean };
    if (OLD_THEMES[settings.theme as string]) settings.theme = OLD_THEMES[settings.theme as string];
    if (settings.bigText) settings.textSize = "large";
    delete settings.bigText;
    // Chaukas users were in India.
    if (!localStorage.getItem(KEY) && localStorage.getItem(OLD_KEY)) settings.region = "IN";
    const history = (parsed.history ?? []).map((h) => ({ ...h, kind: (h as HistoryItem).kind ?? "message" }));
    return { settings, history };
  } catch {
    return d;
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
  if (dup && dup.text === item.text && dup.sender === item.sender && dup.kind === item.kind) {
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
export function resetAll() {
  state = defaults();
  save();
}

/** Motion the user wants, combined with the system's reduce-motion setting. */
export function motionLevel(s: Settings = state.settings): Motion {
  let reduce = false;
  try {
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    /* ignore */
  }
  if (s.motion === "off") return "off";
  if (reduce || s.motion === "reduced") return "reduced";
  return "full";
}

/** Pick the string for the current language (English and Hindi inline; others from the dictionaries). */
export function useT() {
  const { settings } = useStore();
  return (en: string, hi: string) => tr(settings.lang, en, hi);
}
