import type { Clan, Meeple, Point } from '../realm.ts';
import type { Company } from './company.ts';
import { type Field, gap, type Task } from './field.ts';

export type Scouts = {
  readonly posted: ReadonlyMap<Clan, Meeple>;
  sees(clan: Clan, company: Company): boolean;
  sim(dt: number, onSight: (clan: Clan, company: Company) => void): void;
};

const LOOK = 0.7;
const FOLK = 6.5;
const HOUSE = 8.5;
const POST = 10;
const TOWER = 16;
const SCOUT = 11;
const BELL = 25;
const SHIFT = 34;
const AFIELD = 0.38;
const BEACON = 14;

export function createScouts(field: Field): Scouts {
  const { realm } = field;
  const posted = new Map<Clan, Meeple>();
  const watching = new Set<Meeple>();
  let look = 0;

  const onTheMove = (company: Company) => company.stage !== 'over' && company.stage !== 'withdraw' && company.stage !== 'defend' && company.stage !== 'lurk';

  function sees(clan: Clan, company: Company): boolean {
    const { centre } = company;
    if (field.yards.has(clan, 'belfry') && gap(field.hearth(clan), centre) < BELL) return true;
    for (const post of field.frontier.heldBy(clan)) {
      if (gap(post, centre) >= (post.kind === 'watch' ? TOWER : POST)) continue;
      if (post.kind === 'watch') post.lit = BEACON;
      return true;
    }
    for (const b of realm.buildings) if (b.clan === clan && !b.outpost && b.done && Math.hypot(b.cx - centre.x, b.cz - centre.z) < HOUSE) return true;
    for (const m of realm.meeples) if (m.clan === clan && !m.inside && m.busy !== 'war' && gap(m, centre) < (watching.has(m) ? SCOUT : FOLK)) return true;
    return false;
  }

  function* watch(m: Meeple, at: Point, rival: Clan): Task {
    posted.set(m.clan, m);
    try {
      m.doing = `Scouting the road to ${rival.name}`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkTo(m, realm.tI(at.x), realm.tJ(at.z)))) return;
      m.busy = 'work';
      m.doing = `Watching for ${rival.name}, and eating a pie`;
      watching.add(m);
      const there = field.hearth(rival);
      for (let k = 0; k < SHIFT / 2 && posted.get(m.clan) === m && !alarmed(m); k++) {
        realm.faceTo(m, there.x, there.z);
        yield* realm.wait(2);
      }
    } finally {
      watching.delete(m);
      if (posted.get(m.clan) === m) posted.delete(m.clan);
    }
  }

  const alarmed = (m: Meeple) => field.threatened(m, m.clan, SCOUT);

  const nearestFoe = (clan: Clan) =>
    realm.clans
      .filter((other) => other !== clan && !other.fallen && field.hostile(clan, other))
      .sort((a, b) => gap(field.hearth(clan), field.hearth(a)) - gap(field.hearth(clan), field.hearth(b)))[0];

  realm.chores.push((m, offer) => {
    if (m.elder || posted.has(m.clan)) return;
    const rival = nearestFoe(m.clan);
    if (!rival) return;
    offer(12.5, () => {
      const road = field.ways.route(field.hearth(m.clan), field.hearth(rival), m.clan, false);
      const spot = road?.[Math.floor(road.length * AFIELD)];
      return watch(m, spot ? { x: realm.wx(spot[0]), z: realm.wz(spot[1]) } : m, rival);
    });
  });

  return {
    posted,
    sees,
    sim(dt, onSight) {
      look -= dt;
      if (look > 0) return;
      look = LOOK;
      for (const company of [...field.companies]) {
        if (!onTheMove(company)) continue;
        for (const clan of realm.clans) {
          if (clan === company.clan || clan.fallen || company.seenBy.has(clan) || !field.hostile(clan, company.clan) || !sees(clan, company)) continue;
          company.seenBy.add(clan);
          const scout = posted.get(clan);
          if (scout && watching.has(scout)) {
            scout.hop = 0.3;
            realm.emote(scout, 'exclaim', 2);
          }
          onSight(clan, company);
        }
      }
    },
  };
}
