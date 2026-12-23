import { analyze, fuse, PATTERNS, semanticVote, type Pattern } from "../engine/analyze";
import type { Analysis } from "../engine/types";
import { embed } from "./ai";

let library: Array<Pattern & { vec: number[] }> | null = null;

async function getLibrary(): Promise<Array<Pattern & { vec: number[] }> | null> {
  if (library) return library;
  const vecs = await embed(PATTERNS.map((p) => p.text));
  if (!vecs) return null;
  library = PATTERNS.map((p) => ({ ...p, vec: vecs[p.text] }));
  return library;
}

/** Rules first (instant), then the on-device AI refines the result if it is available. */
export async function checkWithAi(text: string, sender: string): Promise<Analysis | null> {
  const lib = await getLibrary();
  if (!lib) return null;
  const v = await embed([text]);
  if (!v) return null;
  return fuse(analyze(text, sender), semanticVote(v[text], lib));
}

export async function checkManyWithAi(items: Array<{ text: string; sender?: string }>): Promise<Analysis[] | null> {
  const lib = await getLibrary();
  if (!lib) return null;
  const v = await embed(items.map((i) => i.text));
  if (!v) return null;
  return items.map((i) => fuse(analyze(i.text, i.sender), semanticVote(v[i.text], lib)));
}
