import type { Point } from '../realm.ts';

type Structure = { type: string; cx: number; cz: number; done: boolean };

const BLOWS: Record<string, number> = { cottage: 2, house: 3, tavern: 3, bakery: 3, hall: 6, windmill: 2, statue: 4, fountain: 3, well: 2, stall: 1.5, field: 2, garden: 1.5, pen: 1.5 };
const GRANDEUR: Record<string, number> = { hall: 7, statue: 5, tavern: 4, house: 3.5, windmill: 3, bakery: 3, fountain: 2.5, cottage: 2, stall: 0.5, well: 0.5, pen: -2, garden: -2, field: -4 };
const REMNANT = 4;

export const ruinsAllowed = (standing: number): number => (standing < 3 ? 1 : Math.max(2, Math.round(standing * 0.38)));

export const deathsAllowed = (people: number): number => (people <= REMNANT ? 0 : Math.min(people - REMNANT, Math.floor(people * 0.22)));

export const blowsToFell = (type: string): number => BLOWS[type] ?? 2;

export const felled = (type: string, taken: number): boolean => taken >= blowsToFell(type) - 1e-6;

export function worthiest<B extends Structure>(buildings: readonly B[], from: Point): B | null {
  let best: B | null = null, bestScore = Number.NEGATIVE_INFINITY;
  for (const b of buildings) {
    if (!b.done) continue;
    const score = (GRANDEUR[b.type] ?? 1) - Math.hypot(b.cx - from.x, b.cz - from.z) * 0.75;
    if (score <= bestScore) continue;
    bestScore = score;
    best = b;
  }
  return best;
}

export function nearestFoe<C, F extends Point & { alive: boolean; clan: C }>(foes: readonly F[], from: Point, own: C, reach: number): F | null {
  let best: F | null = null, nearest = reach;
  for (const foe of foes) {
    if (!foe.alive || foe.clan === own) continue;
    const away = Math.hypot(foe.x - from.x, foe.z - from.z);
    if (away >= nearest) continue;
    nearest = away;
    best = foe;
  }
  return best;
}
