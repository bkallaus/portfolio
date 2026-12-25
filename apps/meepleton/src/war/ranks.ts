import type { Meeple } from '../realm.ts';

export type Rank = 'captain' | 'shield' | 'axe' | 'spear' | 'bow' | 'folk';

export type Stats = {
  hp: number;
  harm: number;
  reach: number;
  pace: number;
  rest: number;
  block: number;
  shove: number;
  order: number;
};

export const STATS: Record<Rank, Stats> = {
  captain: { hp: 14, harm: 3, reach: 0.62, pace: 1.02, rest: 0.75, block: 0.35, shove: 0.24, order: 0 },
  shield: { hp: 11, harm: 1.8, reach: 0.58, pace: 0.94, rest: 0.95, block: 0.52, shove: 0.3, order: 1 },
  axe: { hp: 8, harm: 3.2, reach: 0.6, pace: 1.05, rest: 0.95, block: 0.12, shove: 0.2, order: 2 },
  spear: { hp: 8, harm: 2.4, reach: 0.98, pace: 1, rest: 0.8, block: 0.22, shove: 0.1, order: 3 },
  bow: { hp: 6, harm: 2.1, reach: 6.4, pace: 1.08, rest: 1.9, block: 0.06, shove: 0.04, order: 4 },
  folk: { hp: 4, harm: 0.9, reach: 0.55, pace: 1, rest: 1.4, block: 0.02, shove: 0.02, order: 5 },
};

export const CALLING: Record<Meeple['role'], Rank> = { miner: 'shield', woodcutter: 'axe', farmer: 'spear', builder: 'bow' };

export function enrol(roles: readonly Meeple['role'][], share = 0.34): Rank[] {
  let bows = 0;
  const most = Math.max(1, Math.floor(roles.length * share));
  return roles.map((role, k) => {
    const calling = CALLING[role];
    if (calling !== 'bow') return calling;
    if (bows < most) {
      bows++;
      return calling;
    }
    return k % 2 ? 'spear' : 'shield';
  });
}

export function ablest(crew: readonly { veteran: number; hp: number }[]): number {
  let best = -1;
  let most = -Infinity;
  crew.forEach(({ veteran, hp }, k) => {
    const worth = veteran * 4 + hp;
    if (worth > most) {
      most = worth;
      best = k;
    }
  });
  return best;
}
