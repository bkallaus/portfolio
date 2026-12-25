export type Stance = 'war' | 'feud' | 'wary' | 'peace' | 'allied';

export type Temper = {
  name: string;
  pride: number;
  greed: number;
  mercy: number;
};

export type Slight = 'border' | 'theft' | 'killing' | 'siege' | 'blasphemy';
export type Kindness = 'trade' | 'wedding' | 'tribute' | 'rescue' | 'sharedWonder';

export const TEMPERS: readonly Temper[] = [
  { name: 'proud', pride: 1.5, greed: 0.8, mercy: 0.7 },
  { name: 'grasping', pride: 0.8, greed: 1.6, mercy: 0.8 },
  { name: 'patient', pride: 0.7, greed: 0.8, mercy: 1.5 },
  { name: 'devout', pride: 1.2, greed: 0.6, mercy: 1.1 },
];

const SLIGHTS: Record<Slight, number> = { border: 8, theft: 14, killing: 22, siege: 30, blasphemy: 12 };
const KINDNESSES: Record<Kindness, number> = { trade: 6, wedding: 30, tribute: 24, rescue: 26, sharedWonder: 10 };

const WORST = -100;
const BEST = 100;
const LINE: readonly [Stance, number][] = [
  ['war', -60],
  ['feud', -25],
  ['wary', 20],
  ['peace', 60],
];
const RELIEF = 12;

const naturalStance = (regard: number): Stance => LINE.find(([, limit]) => regard < limit)?.[0] ?? 'allied';

export type Feud = {
  regard(a: number, b: number): number;
  stance(a: number, b: number): Stance;
  slight(offender: number, victim: number, how: Slight): Stance;
  please(giver: number, receiver: number, how: Kindness): Stance;
  settle(a: number, b: number): Stance;
  passDay(): void;
  enemiesOf(clan: number): number[];
  forget(clan: number): void;
};

export function createFeud(tempers: readonly Temper[]): Feud {
  const regards = new Map<string, number>();
  const wars = new Set<string>();
  const gone = new Set<number>();
  const pair = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`);
  const regard = (a: number, b: number) => regards.get(pair(a, b)) ?? 0;

  const shift = (a: number, b: number, by: number): Stance => {
    const key = pair(a, b);
    const next = Math.max(WORST, Math.min(BEST, regard(a, b) + by));
    regards.set(key, next);
    if (naturalStance(next) === 'war') wars.add(key);
    else if (next >= LINE[0][1] + RELIEF) wars.delete(key);
    return stance(a, b);
  };
  const stance = (a: number, b: number): Stance => (wars.has(pair(a, b)) ? 'war' : naturalStance(regard(a, b)));

  return {
    regard,
    stance,
    slight: (offender, victim, how) => shift(offender, victim, -SLIGHTS[how] * tempers[victim].pride),
    please: (giver, receiver, how) => shift(giver, receiver, KINDNESSES[how] * tempers[receiver].mercy),
    settle(a, b) {
      regards.set(pair(a, b), Math.max(regard(a, b), -10));
      wars.delete(pair(a, b));
      return stance(a, b);
    },
    passDay() {
      for (const [key, value] of regards) {
        if (wars.has(key)) continue;
        const [a, b] = key.split(':').map(Number);
        const calm = 2 * (tempers[a].mercy + tempers[b].mercy) * 0.5;
        regards.set(key, value > 0 ? Math.max(0, value - 1) : Math.min(0, value + calm));
      }
    },
    enemiesOf: (clan) => tempers.map((_, k) => k).filter((k) => k !== clan && !gone.has(k) && !gone.has(clan) && stance(clan, k) === 'war'),
    forget(clan) {
      gone.add(clan);
      for (const key of [...wars]) if (key.split(':').map(Number).includes(clan)) wars.delete(key);
    },
  };
}

export type Muster = { adults: number; wounded: number; food: number };

export function warbandSize(clan: Muster, temper: Temper): number {
  const fit = clan.adults - clan.wounded;
  if (fit < 6 || clan.food < clan.adults / 2) return 0;
  return Math.max(3, Math.min(14, Math.floor(fit * 0.3 * (0.7 + temper.pride * 0.3))));
}

export function suesForPeace(clan: Muster, lost: number, temper: Temper): boolean {
  const before = clan.adults + lost;
  return before > 0 && lost / before > 0.22 / temper.mercy;
}
