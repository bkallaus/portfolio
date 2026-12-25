import type { Point, Realm } from '../realm.ts';

export type Walker = Point & { face: number };

type Pathfinder = Pick<Realm, 'astar' | 'tI' | 'tJ' | 'wx' | 'wz' | 'clamp' | 'N'>;

const CENTRED: Point = { x: 0, z: 0 };

export function followTrail(walker: Walker, marks: readonly Point[], leg: number, distance: number): number {
  let reached = leg, left = distance;
  while (reached < marks.length && left > 0) {
    const mark = marks[reached], dx = mark.x - walker.x, dz = mark.z - walker.z, gap = Math.hypot(dx, dz);
    if (gap > 1e-6) walker.face = Math.atan2(dx, dz);
    if (gap > left) {
      walker.x += (dx / gap) * left;
      walker.z += (dz / gap) * left;
      return reached;
    }
    walker.x = mark.x;
    walker.z = mark.z;
    left -= gap;
    reached++;
  }
  return reached;
}

export function plotTrail(realm: Pathfinder, from: Point, to: Point, lane: Point = CENTRED): Point[] | null {
  const tile = (at: number) => realm.clamp(at, 0, realm.N - 1);
  const si = tile(realm.tI(from.x)), sj = tile(realm.tJ(from.z)), ti = tile(realm.tI(to.x)), tj = tile(realm.tJ(to.z));
  const end = { x: to.x, z: to.z };
  if (si === ti && sj === tj) return [end];
  const tiles = realm.astar(si, sj, ti, tj);
  if (!tiles) return null;
  const marks: Point[] = tiles.map(([i, j]) => ({ x: realm.wx(i) + lane.x, z: realm.wz(j) + lane.z }));
  marks[marks.length - 1] = end;
  return marks;
}
