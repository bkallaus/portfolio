import type { Belief, MiracleKind } from '../contracts.ts';
import { MIRACLE_NAMES, TALES } from './copy/miracles.ts';

const AWE: readonly MiracleKind[] = ['storm', 'bloom', 'meteor', 'champions', 'titan', 'dragon'];

export const unconvinced = (): Belief => ({ seen: null, heard: null, from: '', day: 0 });
export const believes = (belief: Belief) => belief.seen !== null || belief.heard !== null;
export const storyOf = (belief: Belief) => belief.seen ?? belief.heard;

export function see(belief: Belief, kind: MiracleKind, day: number): boolean {
  const newlyConvinced = !believes(belief);
  if (belief.seen === null || AWE.indexOf(kind) >= AWE.indexOf(belief.seen)) {
    belief.seen = kind;
    belief.day = day;
  }
  return newlyConvinced;
}

export function hear(belief: Belief, story: MiracleKind, teller: string, day: number): void {
  belief.heard = story;
  belief.from = teller;
  belief.day = day;
}

export function faithLine(belief: Belief, esc: (text: string) => string): string {
  if (belief.seen) return `Saw ${MIRACLE_NAMES[belief.seen]}, day ${belief.day}`;
  if (belief.heard) return `Heard about ${MIRACLE_NAMES[belief.heard]} from ${esc(belief.from)}. Pictures ${TALES[belief.heard]}`;
  return 'Unconvinced';
}
