import type { MiracleKind } from '../contracts.ts';

const FULL_FORCE: Record<MiracleKind, number> = { storm: 3, dragon: 3, champions: 3, bloom: 5, meteor: 6, titan: 6 };
const HEART_OF_IT = 0.6;

export function wrathDamage(how: MiracleKind, distance: number, radius: number): number {
  if (distance > radius) return 0;
  const force = FULL_FORCE[how];
  return distance <= radius * HEART_OF_IT ? force : Math.ceil(force * 0.6);
}
