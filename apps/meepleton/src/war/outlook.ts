import type { Order, Prize } from '../clans/doctrine.ts';

const PRIZES: Record<string, Prize> = {
  cottage: 'home', house: 'home', tavern: 'hall', hall: 'hall', bakery: 'pantry', windmill: 'field', stall: 'pantry',
  field: 'field', pen: 'field', garden: 'altar', fountain: 'altar', statue: 'altar', well: 'field',
  barracks: 'yard', smithy: 'yard', range: 'yard', warpit: 'yard', belfry: 'yard', granary: 'pantry', hoard: 'pantry', infirmary: 'home', chapel: 'altar',
};
const CALM_UNTIL = 12;
const LARGEST_BAND = 18;

export const CONQUEST_FROM = 16;

export const restless = (living: number, day: number) => living === 2 && day >= CONQUEST_FROM;

export const spent = (people: number, neighbours: number, day: number) => day >= CONQUEST_FROM && people <= 2 && neighbours >= 10;

export const appetite = (day: number) => 1 + Math.floor(Math.max(0, day - 3) * 0.4);

export const prizeOf = (type: string): Prize => PRIZES[type] ?? 'home';

export const fervour = (day: number) => 1 + Math.max(0, day - CALM_UNTIL) * 0.055;

export function bandSize(adults: number, share: number, order: Order, zeal: number): number {
  const kept = order === 'crusade' ? 1 : 2;
  const wanted = Math.round(adults * Math.min(0.92, share * zeal));
  return Math.max(0, Math.min(LARGEST_BAND, adults - kept, Math.max(4, wanted)));
}

export const musterers = (attackers: number, order: Order, seconds: number) => Math.ceil(attackers * (order === 'raid' ? 0.8 : 0.95)) + 1 + Math.floor(seconds / (order === 'raid' ? 9 : 7));

export const looming = (strength: number, usual: number) => (strength > usual * 1.3 ? Math.min(1, 0.55 + (strength / Math.max(1, usual) - 1.3) * 0.5) : 0);

export const truceDays = (zeal: number) => 2.4 / zeal ** 1.5;

export function fairHour(order: Order, t: number): boolean {
  if (order === 'raid') return t > 0.62 || t < 0.12;
  if (order === 'crusade') return t > 0.24 && t < 0.7;
  return (t > 0.26 && t < 0.52) || (t > 0.68 && t < 0.9);
}

export function patienceFor(order: Order): number {
  if (order === 'raid') return 46;
  return order === 'crusade' ? 170 : 120;
}
