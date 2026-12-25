import type { Point } from '../realm.ts';

export type Orders<Q> = {
  reach: number;
  perTarget: number;
  limit: number;
  engaged: (quarry: Q) => number;
};

export function assignTargets<H extends Point, Q extends Point>(hunters: readonly H[], quarries: readonly Q[], orders: Orders<Q>): [H, Q][] {
  const options: { hunter: H; quarry: Q; distance: number }[] = [];
  for (const hunter of hunters) {
    for (const quarry of quarries) {
      const distance = Math.hypot(hunter.x - quarry.x, hunter.z - quarry.z);
      if (distance <= orders.reach) options.push({ hunter, quarry, distance });
    }
  }
  options.sort((a, b) => a.distance - b.distance);
  const pairs: [H, Q][] = [], busy = new Set<H>(), crowd = new Map<Q, number>();
  for (const { hunter, quarry } of options) {
    if (pairs.length >= orders.limit) break;
    const already = crowd.get(quarry) ?? orders.engaged(quarry);
    if (busy.has(hunter) || already >= orders.perTarget) continue;
    busy.add(hunter);
    crowd.set(quarry, already + 1);
    pairs.push([hunter, quarry]);
  }
  return pairs;
}
