export type Rank = 'horned' | 'kettle' | 'broken' | 'captain';

export const MAX_RAID = 12;
export const RAIDER_HP = 2;
export const CAPTAIN_HP = 5;

const CAPTAINED_FROM = 5;
const RANK_AND_FILE: readonly Rank[] = ['horned', 'kettle', 'broken'];

export function raidSize(population: number, requested?: number): number {
  const size = requested ?? 3 + Math.floor(population / 8);
  return Math.min(MAX_RAID, Math.max(1, Math.floor(size)));
}

export function musterRanks(size: number): Rank[] {
  const captainAt = size >= CAPTAINED_FROM ? Math.floor(size / 2) : -1;
  return Array.from({ length: size }, (_, k) => (k === captainAt ? 'captain' : RANK_AND_FILE[k % RANK_AND_FILE.length]));
}
