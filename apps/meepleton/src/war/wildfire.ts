import type { Fabric } from '../clans/ruin.ts';

const TINDER: Record<Fabric, number> = { hide: 1.5, timber: 1, stone: 0.08 };

export const LEAP = 2.6;
export const DOUSE = 5;

export function leapChance(gap: number, fabric: Fabric, rain: number, blaze: number, seconds: number): number {
  if (gap >= LEAP) return 0;
  const near = 1 - gap / LEAP;
  return Math.min(1, 0.05 * seconds * near * TINDER[fabric] * blaze * Math.max(0, 1 - rain * 1.4));
}

export const bearersWanted = (fire: number, gap: number) => (fire <= 0 ? 0 : Math.min(5, 2 + Math.floor(Math.max(0, gap - 4) / 4)));

export function harmShown(hp: number, full: number): number {
  const lost = 1 - Math.max(0, hp) / full;
  return lost < 0.04 ? 0 : Math.min(1, lost * 1.08);
}
