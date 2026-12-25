import type { Realm } from '../realm.ts';

export type Stock = Realm['stock'];
export type LootKind = keyof Stock;
export type Loot = { kind: LootKind; amount: number };

const TASTES: readonly LootKind[] = ['food', 'wood', 'stone'];

export function chooseLoot(stock: Readonly<Stock>, appetite: number): Loot | null {
  const kind = TASTES.find((taste) => stock[taste] > 0);
  return kind ? { kind, amount: Math.min(appetite, stock[kind]) } : null;
}
