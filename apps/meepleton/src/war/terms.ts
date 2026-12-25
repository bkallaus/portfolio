export type Purse = { wood: number; stone: number; food: number };
export type Side = { adults: number; mercy: number; pride: number; purse: Purse };
export type Terms = { kind: 'refused' } | { kind: 'truce' } | { kind: 'tribute'; goods: Purse };

const SHARE = 0.4;
const NOTHING: Purse = { wood: 0, stone: 0, food: 0 };
const NAMES: readonly (readonly [keyof Purse, string])[] = [['food', 'food'], ['wood', 'timber'], ['stone', 'stone']];

export const tribute = (purse: Purse): Purse => ({ wood: Math.floor(purse.wood * SHARE), stone: Math.floor(purse.stone * SHARE), food: Math.floor(purse.food * SHARE) });

export function weigh(beaten: Side, victor: Side, fervour: number): Terms {
  const odds = victor.adults / Math.max(1, beaten.adults);
  if (odds * victor.pride * fervour > 2.4 * victor.mercy) return { kind: 'refused' };
  const goods = tribute(beaten.purse);
  return goods.food + goods.wood + goods.stone > 5 && odds > 0.8 ? { kind: 'tribute', goods } : { kind: 'truce' };
}

export type Weariness = { day: number; odds: number; losses: number; people: number; mercy: number; treaties: number; burnt: number };

const TIRED_AFTER = 8;
const ENDLESS = 28;
const ENOUGH_ASH = 3;

export function reconciliation({ day, odds, losses, people, mercy, treaties, burnt }: Weariness): number {
  if (day < TIRED_AFTER || treaties < 1 || burnt < ENOUGH_ASH) return 0;
  const even = Math.min(odds, 1 / Math.max(0.01, odds));
  if (even < 0.55) return 0;
  const grief = Math.min(1.5, losses / Math.max(1, people));
  return Math.min(0.5, (day > ENDLESS ? 0.13 : 0.042) * even * (0.5 + grief) * mercy * Math.min(3, treaties));
}

export const yields = (standing: number, adults: number, buildings: number) => adults <= 2 || (standing === 0 && (adults <= 4 || buildings <= adults));

export function wording(goods: Purse = NOTHING): string {
  const parts = NAMES.filter(([kind]) => goods[kind] > 0).map(([kind, name]) => `${goods[kind]} ${name}`);
  if (!parts.length) return 'a truce, and nobody mentions it at dinner';
  return `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]}, paid grudgingly`;
}
