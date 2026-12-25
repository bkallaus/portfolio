export type Blow = 'missed' | 'blocked' | 'wounded' | 'floored' | 'felled';
export type Striker = { harm: number; shove: number; might: number };
export type Target = { hp: number; block: number; reeling: boolean };

const MISS = 0.12;
const SPREAD = 0.35;
const HEAVY = 0.3;

export function exchange(striker: Striker, target: Target, roll: () => number): { blow: Blow; harm: number } {
  if (!target.reeling) {
    if (roll() < MISS) return { blow: 'missed', harm: 0 };
    if (roll() < target.block / striker.might) return { blow: 'blocked', harm: 0 };
  }
  const harm = striker.harm * striker.might * (1 - SPREAD + roll() * SPREAD * 2);
  if (harm >= target.hp) return { blow: 'felled', harm };
  const floored = roll() < striker.shove + (harm > target.hp * 0.5 ? HEAVY : 0);
  return { blow: floored ? 'floored' : 'wounded', harm };
}

export const MERCY = 0.46;

export const dies = (roll: number, mercy = MERCY) => roll >= mercy;

export const limp = (hp: number, full: number) => (hp >= full * 0.7 ? 1 : 0.55 + (hp / full) * 0.45);

export const recover = (hp: number, full: number, days: number, abed: boolean) => Math.min(full, hp + full * days * (abed ? 1.1 : 0.45));
