import { analyze, fuse, PATTERNS, semanticVote, type Pattern } from "../engine/analyze";
import type { Analysis, RegionId } from "../engine/types";
import { embed } from "./ai";

let library: Array<Pattern & { vec: number[] }> | null = null;

async function getLibrary(): Promise<Array<Pattern & { vec: number[] }> | null> {
  if (library) return library;
  const vecs = await embed(PATTERNS.map((p) => p.text));
  if (!vecs) return null;
  library = PATTERNS.map((p) => ({ ...p, vec: vecs[p.text] }));
  return library;
}

/** The on-device AI's vote on some words: how close they are in meaning to known scams. */
export async function aiVote(text: string): Promise<ReturnType<typeof semanticVote> | null> {
  const lib = await getLibrary();
  if (!lib) return null;
  const v = await embed([text]);
  if (!v) return null;
  return semanticVote(v[text], lib);
}

/** Rules first (instant), then the on-device AI refines any result. */
export async function refineWithAi(base: Analysis, words: string): Promise<Analysis | null> {
  const vote = await aiVote(words);
  return vote ? fuse(base, vote) : null;
}

export async function checkManyWithAi(items: Array<{ text: string; sender?: string; region?: RegionId }>): Promise<Analysis[] | null> {
  const lib = await getLibrary();
  if (!lib) return null;
  const v = await embed(items.map((i) => i.text));
  if (!v) return null;
  return items.map((i) => fuse(analyze(i.text, i.sender, i.region ?? "IN"), semanticVote(v[i.text], lib)));
}
