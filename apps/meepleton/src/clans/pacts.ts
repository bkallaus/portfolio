export type Power = { id: number; strength: number; foes: readonly number[] };

const GIANT = 1.35;
const OVERBEARING = 1.7;

export function commonCause(a: Power, b: Power, all: readonly Power[]): number | null {
  if (a.foes.includes(b.id) || b.foes.includes(a.id)) return null;
  const usual = all.reduce((sum, one) => sum + one.strength, 0) / Math.max(1, all.length);
  let cause: Power | null = null;
  for (const other of all) {
    if (other.id === a.id || other.id === b.id || Math.max(a.strength, b.strength) > other.strength * OVERBEARING) continue;
    const both = a.foes.includes(other.id) && b.foes.includes(other.id);
    const either = a.foes.includes(other.id) || b.foes.includes(other.id);
    if ((both || (either && other.strength > usual * GIANT)) && (!cause || other.strength > cause.strength)) cause = other;
  }
  return cause?.id ?? null;
}
