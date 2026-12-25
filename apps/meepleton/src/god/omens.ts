import type { MiracleKind } from '../contracts.ts';

export type Omens = {
  season: number;
  raining: boolean;
  raid: boolean;
  day: number;
  population: number;
  children: number;
  food: number;
  growingFields: number;
  trees: number;
};

export type Weighted = { kind: MiracleKind; weight: number };

export function wishWeights(o: Omens): Weighted[] {
  if (o.raid) return [{ kind: 'champions', weight: 1 }];
  const weights: Weighted[] = [
    { kind: 'storm', weight: !o.raining && o.season !== 3 && o.growingFields > 0 ? 3 : 0 },
    { kind: 'bloom', weight: o.trees < 260 || o.season === 3 ? 3 : 1.5 },
    { kind: 'meteor', weight: o.food < o.population / 2 + 4 ? 4 : 1 },
    { kind: 'champions', weight: o.day >= 2 ? 1 : 0.3 },
    { kind: 'titan', weight: o.children > 0 ? 2 : 0.6 },
    { kind: 'dragon', weight: o.day >= 3 ? 1.4 : 0 },
  ];
  return weights.filter((entry) => entry.weight > 0);
}

export function drawWish(weights: Weighted[], roll: number, last: MiracleKind | null): MiracleKind {
  const fresh = weights.length > 1 ? weights.filter((entry) => entry.kind !== last) : weights;
  let left = roll * fresh.reduce((sum, entry) => sum + entry.weight, 0);
  for (const entry of fresh) {
    left -= entry.weight;
    if (left <= 0) return entry.kind;
  }
  return fresh[fresh.length - 1].kind;
}

export const FIRST_RAID = 75;

export const raidDelay = (dayLength: number, roll: number) => dayLength * (1.6 + roll);

export const altarStage = (believers: number) => (believers >= 26 ? 3 : believers >= 14 ? 2 : believers >= 6 ? 1 : 0);
