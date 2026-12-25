export type Spot = { i: number; j: number };
export type Trade = 'mine' | 'farmstead' | 'lodge' | 'watch';
export type Prospect = Spot & { kind: Trade };
export type Ground = { size: number; open(i: number, j: number): boolean; trees(i: number, j: number): number; veins: readonly Spot[] };
export type Settler = { hearth: Spot; rivals: readonly Spot[]; people: number; day: number; held: readonly Trade[]; temper: string; hungry: boolean };

const TRADES: readonly Trade[] = ['mine', 'farmstead', 'watch', 'lodge'];
const CLEAR = 9;
const BETWEEN = 6;
const MARGIN = 3;
const HEDGE = 4;
const FIRST_DAY = 3;
const FIRST_PEOPLE = 12;
const PEOPLE_EACH = 7;
const REACH = 26;

const TASTES: Record<string, Record<Trade, number>> = {
  proud: { mine: 0, watch: 6, lodge: 7, farmstead: 8 },
  grasping: { lodge: 1, farmstead: 2, mine: 3, watch: 9 },
  patient: { watch: 0, farmstead: 3, mine: 4, lodge: 6 },
  devout: { farmstead: 1, mine: 2, watch: 5, lodge: 6 },
};

const DOORS: readonly (readonly [number, number])[] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

export const apart = (a: Spot, b: Spot) => Math.hypot(a.i - b.i, a.j - b.j);

const nearest = (at: Spot, others: readonly Spot[]) => others.reduce((least, other) => Math.min(least, apart(at, other)), Number.POSITIVE_INFINITY);

function roomy(ground: Ground, i: number, j: number): boolean {
  let crowded = 0;
  for (let b = -1; b <= 2; b++)
    for (let a = -1; a <= 2; a++) {
      if (ground.open(i + a, j + b)) continue;
      if ((a === 0 || a === 1) && (b === 0 || b === 1)) return false;
      crowded++;
    }
  return crowded <= HEDGE;
}

function suits(kind: Trade, at: Spot, ground: Ground, hearths: readonly Spot[]): number {
  if (kind === 'mine') return -Math.min(20, nearest(at, ground.veins)) * 0.5;
  if (kind === 'lodge') return ground.trees(at.i, at.j) * 0.6;
  if (kind === 'farmstead') return -ground.trees(at.i, at.j) * 0.4;
  const reach = hearths.map((hearth) => apart(at, hearth)).sort((a, b) => a - b);
  return reach.length > 1 ? -Math.abs(reach[0] - reach[1]) * 0.5 : 0;
}

export function chooseProspects(ground: Ground, hearths: readonly Spot[], wanted: number): Prospect[] {
  const clear = ground.size > 40 ? CLEAR + 2 : CLEAR;
  const spots: Spot[] = [];
  for (let j = MARGIN; j < ground.size - MARGIN - 1; j++)
    for (let i = MARGIN; i < ground.size - MARGIN - 1; i++) if (nearest({ i, j }, hearths) >= clear && roomy(ground, i, j)) spots.push({ i, j });

  const found: Prospect[] = [];
  const share = hearths.map(() => 0);
  const owner = (at: Spot) => hearths.reduce((best, hearth, k) => (apart(at, hearth) < apart(at, hearths[best]) ? k : best), 0);
  for (let n = 0; n < wanted; n++) {
    const kind = TRADES[n % TRADES.length];
    let best: Spot | null = null;
    let most = Number.NEGATIVE_INFINITY;
    for (const at of spots) {
      if (nearest(at, found) < BETWEEN) continue;
      const crowd = share[owner(at)] - Math.min(...share);
      const worth = suits(kind, at, ground, hearths) - crowd * 9 - nearest(at, hearths) * 0.35;
      if (worth <= most) continue;
      most = worth;
      best = at;
    }
    if (!best) break;
    share[owner(best)]++;
    found.push({ ...best, kind });
  }
  return found;
}

export function nextClaim<T extends Prospect>(free: readonly T[], { hearth, rivals, people, day, held, temper, hungry }: Settler): T | null {
  if (day < FIRST_DAY || people < FIRST_PEOPLE + held.length * PEOPLE_EACH) return null;
  const taste = TASTES[temper] ?? TASTES.patient;
  let best: T | null = null;
  let least = Number.POSITIVE_INFINITY;
  for (const spot of free) {
    const walk = apart(spot, hearth);
    if (walk > REACH || nearest(spot, rivals) < Math.min(CLEAR, walk * 0.75)) continue;
    const cost = walk * 0.6 + taste[spot.kind] + held.filter((kind) => kind === spot.kind).length * 9 - (hungry && spot.kind === 'farmstead' ? 14 : 0);
    if (cost >= least) continue;
    least = cost;
    best = spot;
  }
  return best;
}

export function standFor({ i, j }: Spot, size: number, home: Spot): { turn: number; entry: Spot } {
  const di = home.i - i;
  const dj = home.j - j;
  const turn = Math.abs(di) > Math.abs(dj) ? (di > 0 ? 1 : 3) : dj > 0 ? 0 : 2;
  const [dx, dz] = DOORS[turn];
  return { turn, entry: { i: i + (dx > 0 ? size : dx), j: j + (dz > 0 ? size : dz) } };
}
