import type { Toll, Undertaking } from '../clans/creations.ts';

export type Chore = 'quarry' | 'haulStone' | 'prospect' | 'haulCrystal' | 'labour';

export const BLOCK = 3;
export const SHARDS = 2;
export const SHIFT = 6;
export const RECOVERY = 2.5;

const TOWNSFOLK = 10, SETTLED_BY = 3, KEPT_FOR_HOMES = 5, LARGEST_CREW = 4;

export const established = (people: number, day: number): boolean => people >= TOWNSFOLK && day >= SETTLED_BY;

export const crewSize = (grown: number): number => (grown < 6 ? 0 : Math.min(LARGEST_CREW, Math.max(2, Math.floor(grown / 7))));

export const spareStone = (stock: number, promised: number): number => Math.max(0, stock - KEPT_FOR_HOMES - promised);

export function nextChore(work: Undertaking, coming: Toll, spare: { stone: number; crystal: number }): Chore | null {
  if (work.complete) return null;
  const need = work.creation.stages[work.stage].toll, lacks = work.lacks();
  let furthest: keyof Toll | null = null, most = 1e-6;
  for (const part of ['stone', 'crystal', 'labour'] as const) {
    const missing = (lacks[part] - coming[part]) / need[part];
    if (missing <= most) continue;
    most = missing;
    furthest = part;
  }
  if (furthest === 'stone') return spare.stone > 0 ? 'haulStone' : 'quarry';
  if (furthest === 'crystal') return spare.crystal > 0 ? 'haulCrystal' : 'prospect';
  return furthest;
}
