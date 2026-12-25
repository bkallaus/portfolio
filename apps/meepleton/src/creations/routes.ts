import type { Spot } from '../beasts/track.ts';
import type { Point, Realm } from '../realm.ts';

type Ground = Pick<Realm, 'N' | 'wx' | 'wz' | 'tI' | 'tJ' | 'isWater' | 'astar'>;

const PACE_OUT = 2;

export function haltBefore(way: readonly Point[], goal: Point, halt: number): Point[] {
  const away = (p: Point) => Math.hypot(p.x - goal.x, p.z - goal.z), kept = [way[0]];
  for (let k = 1; k < way.length; k++) {
    const from = kept[kept.length - 1];
    if (away(from) <= halt) return kept;
    if (away(way[k]) > halt) {
      kept.push(way[k]);
      continue;
    }
    let near = 0, far = 1;
    const at = (f: number): Point => ({ x: from.x + (way[k].x - from.x) * f, z: from.z + (way[k].z - from.z) * f });
    for (let n = 0; n < 14; n++) {
      const middle = (near + far) / 2;
      if (away(at(middle)) > halt) near = middle;
      else far = middle;
    }
    kept.push(at(near));
    return kept;
  }
  return kept;
}

export function planWay(ground: Ground, from: Point, to: Point, byRoad = false): Point[] {
  const far = Math.hypot(to.x - from.x, to.z - from.z), steps = Math.max(1, Math.ceil(far / PACE_OUT));
  const straight = Array.from({ length: steps + 1 }, (_, k) => ({ x: from.x + ((to.x - from.x) * k) / steps, z: from.z + ((to.z - from.z) * k) / steps }));
  const dry = straight.every((p, k) => k === 0 || (!ground.isWater(p.x, p.z) && !ground.isWater((p.x + straight[k - 1].x) / 2, (p.z + straight[k - 1].z) / 2)));
  if (dry && (!byRoad || far < 1.5)) return straight;
  const tile = (v: number) => Math.max(0, Math.min(ground.N - 1, v));
  const path = ground.astar(tile(ground.tI(from.x)), tile(ground.tJ(from.z)), tile(ground.tI(to.x)), tile(ground.tJ(to.z)));
  if (!path?.length) return straight;
  return [from, ...path.filter((_, k) => k % 2 === 1 || k === path.length - 1).map(([i, j]) => ({ x: ground.wx(i), z: ground.wz(j) }))];
}

export function lobbed(from: Spot, to: Spot, flight: number, gravity: number): { vx: number; vy: number; vz: number } {
  return { vx: (to.x - from.x) / flight, vy: (to.y - from.y) / flight + (gravity * flight) / 2, vz: (to.z - from.z) / flight };
}
