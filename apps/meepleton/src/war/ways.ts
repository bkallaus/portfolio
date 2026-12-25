import type { Clan, Point, Realm } from '../realm.ts';
import { followTrail } from '../battle/trail.ts';
import { createWayfinder, type Tile } from './wayfind.ts';

export type Mover = Point & { face: number; readonly clan: Clan; m: { moving: boolean }; marks: Point[]; leg: number; stale: number; looked: number; clear: boolean; stuck: number; misses: number };
export type Barrier = { holds(i: number, j: number): boolean; bars(i: number, j: number, clan: Clan): boolean };

export type Ways = {
  open(x: number, z: number, clan: Clan): boolean;
  wade(x: number, z: number, clan: Clan): boolean;
  route(from: Point, to: Point, clan: Clan, breach: boolean): Tile[] | null;
  marks(tiles: readonly Tile[]): Point[];
  steer(f: Mover, x: number, z: number, step: number): boolean;
  travel(f: Mover, x: number, z: number, pace: number, dt: number): boolean;
  clear(from: Point, x: number, z: number, clan: Clan): boolean;
  refuge(at: Point, clan: Clan): Point | null;
  refresh(): void;
};

const WALL_TOLL = 9;
const FORD_TOLL = 3.4;
const THICKET_TOLL = 3;
const REMAP = 120;
const MEADOW = 1;
const ROAD = 0.72;
const PLOTS_PER_STEP = 2;
const ARRIVED = 0.12;
const HEADWAY = 0.3;

export function createWays(realm: Realm, barrier: Barrier): Ways {
  const find = createWayfinder(realm.N);
  const wooded = new Set<number>();
  let budget = PLOTS_PER_STEP;
  let stale = 0;

  const openTile = (i: number, j: number, clan: Clan) => (barrier.holds(i, j) ? !barrier.bars(i, j, clan) : realm.passable(i, j));
  const open = (x: number, z: number, clan: Clan) => openTile(realm.tI(x), realm.tJ(z), clan);

  function roughness(i: number, j: number): number {
    if (!realm.inb(i, j) || realm.passable(i, j)) return Infinity;
    if (wooded.has(j * realm.N + i)) return THICKET_TOLL;
    return realm.isWater(realm.wx(i), realm.wz(j)) ? FORD_TOLL : Infinity;
  }
  const wade = (x: number, z: number, clan: Clan) => open(x, z, clan) || (!barrier.holds(realm.tI(x), realm.tJ(z)) && roughness(realm.tI(x), realm.tJ(z)) < Infinity);

  const refresh = () => {
    budget = PLOTS_PER_STEP;
    if (stale-- > 0) return;
    stale = REMAP;
    wooded.clear();
    for (const tree of realm.trees) if (tree && tree.state !== 'gone') wooded.add(tree.j * realm.N + tree.i);
  };

  function refuge(at: Point, clan: Clan): Point | null {
    const ci = realm.tI(at.x);
    const cj = realm.tJ(at.z);
    if (openTile(ci, cj, clan)) return at;
    for (let r = 1; r < 5; r++)
      for (let b = -r; b <= r; b++)
        for (let a = -r; a <= r; a++) {
          if (Math.max(Math.abs(a), Math.abs(b)) === r && openTile(ci + a, cj + b, clan)) return { x: realm.wx(ci + a), z: realm.wz(cj + b) };
        }
    return null;
  }

  function route(from: Point, to: Point, clan: Clan, breach: boolean): Tile[] | null {
    const start = refuge(from, clan);
    const end = refuge(to, clan);
    if (!start || !end) return null;
    return find(realm.tI(start.x), realm.tJ(start.z), realm.tI(end.x), realm.tJ(end.z), (i, j) => {
      if (barrier.holds(i, j)) return barrier.bars(i, j, clan) ? (breach ? WALL_TOLL : Infinity) : MEADOW;
      if (realm.passable(i, j)) return realm.openGrass(i, j) ? MEADOW : ROAD;
      return roughness(i, j);
    });
  }

  const marks = (tiles: readonly Tile[]) => tiles.map(([i, j]) => ({ x: realm.wx(i), z: realm.wz(j) }));

  function clear(from: Point, x: number, z: number, clan: Clan): boolean {
    const gap = Math.hypot(x - from.x, z - from.z);
    const hops = Math.ceil(gap / 0.34);
    for (let k = 1; k <= hops; k++) if (!open(from.x + ((x - from.x) * k) / hops, from.z + ((z - from.z) * k) / hops, clan)) return false;
    return true;
  }

  function steer(f: Mover, x: number, z: number, step: number): boolean {
    const dx = x - f.x;
    const dz = z - f.z;
    const gap = Math.hypot(dx, dz);
    if (gap < ARRIVED) return true;
    const share = Math.min(1, step / gap);
    const nx = f.x + dx * share;
    const nz = f.z + dz * share;
    const lost = !wade(f.x, f.z, f.clan);
    const { x: wasX, z: wasZ } = f;
    f.face = Math.atan2(dx, dz);
    if (lost || wade(nx, nz, f.clan)) {
      f.x = nx;
      f.z = nz;
    } else if (Math.abs(dx) > 0.02 && wade(nx, f.z, f.clan)) f.x = nx;
    else if (Math.abs(dz) > 0.02 && wade(f.x, nz, f.clan)) f.z = nz;
    f.m.moving = Math.hypot(f.x - wasX, f.z - wasZ) > Math.min(step, gap) * HEADWAY;
    if (!f.m.moving) f.stuck += step;
    return share >= 1;
  }

  function travel(f: Mover, x: number, z: number, pace: number, dt: number): boolean {
    const gap = Math.hypot(x - f.x, z - f.z);
    if (gap < ARRIVED) return true;
    f.looked -= dt;
    if (f.looked <= 0) {
      f.looked = 0.3;
      f.clear = gap < 9 && clear(f, x, z, f.clan);
    }
    if (f.clear || gap < 0.9) {
      f.marks.length = 0;
      return steer(f, x, z, pace * dt);
    }
    f.stale -= dt;
    const last = f.marks[f.marks.length - 1];
    const astray = !last || f.leg >= f.marks.length || Math.hypot(last.x - x, last.z - z) > 1.6;
    if (astray && f.stale <= 0 && budget > 0) {
      budget--;
      const tiles = route(f, { x, z }, f.clan, false);
      f.marks = tiles ? marks(tiles.length > 1 ? tiles.slice(1) : tiles) : [];
      f.leg = 0;
      f.misses = tiles ? 0 : Math.min(4, f.misses + 1);
      f.stale = (1 + realm.rnd() * 0.5) * 2 ** f.misses;
      if (!tiles) f.stuck += 0.5 * 2 ** f.misses;
    }
    if (f.leg < f.marks.length) {
      f.leg = followTrail(f, f.marks, f.leg, pace * dt);
      f.m.moving = true;
      f.stuck = Math.max(0, f.stuck - dt);
    } else if (gap < 9) steer(f, x, z, pace * dt * 0.6);
    return false;
  }

  return { open, wade, route, marks, steer, travel, clear, refuge, refresh };
}
