import type { Trade } from './prospects.ts';

export type Kind = 'food' | 'ore' | 'wood' | 'stone';
export type Store = Record<Kind, number>;

export const KINDS: readonly Kind[] = ['food', 'ore', 'wood', 'stone'];

export const SHIFT_YIELD: Record<Trade, Partial<Store>> = {
  mine: { ore: 2, stone: 1 },
  farmstead: { food: 3 },
  lodge: { wood: 2 },
  watch: {},
};

export const emptyStore = (): Store => ({ wood: 0, stone: 0, food: 0, ore: 0 });

export const bulk = (store: Store): number => KINDS.reduce((sum, kind) => sum + store[kind], 0);

export function loadUp(from: Store, room: number): Store {
  const load = emptyStore();
  let left = room;
  for (const kind of KINDS) {
    const taken = Math.min(left, from[kind]);
    from[kind] -= taken;
    load[kind] = taken;
    left -= taken;
  }
  return load;
}

export function takeShare(load: Store, most: number): { kind: Kind; amount: number } | null {
  const kind = KINDS.find((goods) => load[goods] > 0);
  if (!kind) return null;
  const amount = Math.min(most, load[kind]);
  load[kind] -= amount;
  return { kind, amount };
}
