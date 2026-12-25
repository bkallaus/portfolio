import type { Clan, Point, Realm } from '../realm.ts';
import type { Ways } from './ways.ts';

const SEARCH = 3;
const THICK = 2;

export function coverNear(realm: Realm, ways: Ways, at: Point, clan: Clan): Point | null {
  const ci = realm.tI(at.x);
  const cj = realm.tJ(at.z);
  const wooded = new Set<number>();
  for (const tree of realm.trees) if (tree && tree.state === 'standing' && Math.abs(tree.i - ci) <= SEARCH + 1 && Math.abs(tree.j - cj) <= SEARCH + 1) wooded.add(tree.j * realm.N + tree.i);
  let best: Point | null = null;
  let most = THICK - 0.5;
  for (let b = -SEARCH; b <= SEARCH; b++)
    for (let a = -SEARCH; a <= SEARCH; a++) {
      const x = realm.wx(ci + a);
      const z = realm.wz(cj + b);
      if (!ways.open(x, z, clan)) continue;
      let trees = 0;
      for (let d = -1; d <= 1; d++) for (let c = -1; c <= 1; c++) if (wooded.has((cj + b + d) * realm.N + ci + a + c)) trees++;
      const worth = Math.min(4, trees) - Math.hypot(a, b) * 0.35;
      if (trees < THICK || worth <= most) continue;
      most = worth;
      best = { x, z };
    }
  return best;
}
