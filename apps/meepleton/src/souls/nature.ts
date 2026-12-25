import { NATURES } from './copy/natures/index.ts';
import type { NatureVoice } from './copy/voice.ts';

const NATURE_SALT = 5501;

export function natureIndex(id: number, hash: (i: number, j: number, k: number) => number): number {
  const size = NATURES.length;
  const cohort = Math.floor((id - 1) / size);
  const order = NATURES.map((_, i) => i).sort((a, b) => hash(cohort, a, NATURE_SALT) - hash(cohort, b, NATURE_SALT));
  return order[(id - 1) % size];
}

export function natureOf(id: number, hash: (i: number, j: number, k: number) => number): NatureVoice {
  return NATURES[natureIndex(id, hash)];
}
