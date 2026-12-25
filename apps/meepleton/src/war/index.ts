import { wrathDamage } from '../battle/wrath.ts';
import type { Frontier } from '../land/frontier.ts';
import { BEACON_HEIGHT } from '../towns/models.ts';
import { doctrineFor } from '../clans/doctrine.ts';
import type { Blow } from '../clans/ruin.ts';
import type { GreatWorks, Herald, MiracleKind, Stage, War } from '../contracts.ts';
import type { Clan, Fate, Point, Realm } from '../realm.ts';
import { createArmoury } from './arms.ts';
import { createArrows } from './arrows.ts';
import { createCompanies } from './company.ts';
import { createCouncil } from './council.ts';
import { type Field, gap } from './field.ts';
import { createRoster } from './fighter.ts';
import { createFlames } from './flames.ts';
import { createGraves } from './graves.ts';
import { fervour } from './outlook.ts';
import { createPuffs } from './puffs.ts';
import { createRubble } from './rubble.ts';
import { STATS } from './ranks.ts';
import { createScouts } from './scouts.ts';
import { createTown } from './town.ts';
import { createWalls } from './walls.ts';
import { createWays } from './ways.ts';
import { createYards } from './yards.ts';

const WRATH: Record<MiracleKind, { fate: Fate; blow: Blow | null; force: number }> = {
  storm: { fate: 'lightning', blow: 'torch', force: 4 },
  bloom: { fate: 'age', blow: null, force: 0 },
  meteor: { fate: 'fire', blow: 'meteor', force: 0.5 },
  champions: { fate: 'blade', blow: 'axe', force: 4 },
  titan: { fate: 'crushed', blow: 'golem', force: 0.6 },
  dragon: { fate: 'fire', blow: 'dragon', force: 0.6 },
};
const HARSH = 2.6;
const HEAT_AT = 10;
const CALMING = 5;
const WARY = 9;

export function createWar(realm: Realm, stage: Pick<Stage, 'sfx'>, works: GreatWorks, frontier: Frontier, herald: Herald): War {
  const link: { field: Field | null } = { field: null };
  const armoury = createArmoury(realm);
  const roster = createRoster(realm, armoury.arm, armoury.disarm, (clan) => field.yards.has(clan, 'infirmary'));
  const walls = createWalls(realm, link);
  const flames = createFlames(realm);
  const hearths = new Map<Clan, Point>(realm.clans.map((clan) => [clan, { x: realm.wx(clan.i), z: realm.wz(clan.j) }]));
  const doctrines = new Map(realm.clans.map((clan) => [clan, doctrineFor(clan.temper)]));

  const arrows = createArrows(realm, flames, (shot, struck) => {
    if (shot.ablaze) {
      const { target } = shot.by.company ?? {};
      if (target?.b) field.town.strike(target.b, 'torch', 0.55, shot.by.clan);
      else if (target?.post) walls.hit(target.post, 'torch', 0.4);
      return false;
    }
    if (!struck) return false;
    if (realm.chance(STATS[struck.rank].block * 1.1)) {
      stage.sfx('clash', 0.25);
      return false;
    }
    companies.hurt(struck, STATS.bow.harm * realm.rr(0.7, 1.3) * shot.by.might, 'blade', shot.by);
    return true;
  });

  const field = {
    realm, works, herald, frontier, roster, walls, armoury, arrows, flames,
    companies: [],
    sfx: (name, power) => stage.sfx(name, power),
    ways: createWays(realm, walls),
    puffs: createPuffs(realm),
    rubble: createRubble(realm),
    doctrine: (clan) => doctrines.get(clan),
    hearth: (clan) => hearths.get(clan),
    hostile: (a, b) => council.hostile(a, b),
    zeal: () => fervour(realm.day),
    threatened(at, clan, radius) {
      for (const company of field.companies) {
        if (company.clan === clan || company.stage === 'muster' || company.stage === 'lurk' || ((company.order === 'prey' || company.order === 'waylay') && company.stage === 'march') || !council.hostile(clan, company.clan)) continue;
        for (const f of company.members) if (f.fit && Math.abs(f.x - at.x) < radius && Math.abs(f.z - at.z) < radius && gap(f, at) < radius) return true;
      }
      return false;
    },
  } as Field;
  link.field = field;
  field.yards = createYards(field);
  field.town = createTown(field);
  field.graves = createGraves(field);

  const companies = createCompanies(
    field,
    (company) => council.over(company),
    (company) => {
      council.routed(company);
      if (company.against) herald({ kind: 'broke', clan: company.clan, on: company.against }, company.centre);
    },
  );
  const council = createCouncil(field, companies);
  const scouts = createScouts(field);

  const front = { x: 0, z: 0, heat: 0 };
  let survey = 0;
  let mending = 0;

  realm.on('death', (m, cause, by) => {
    const f = roster.all.get(m);
    const killer = by && typeof by !== 'string' ? by : null;
    if (f) companies.mourned(f);
    armoury.disarm(f ?? roster.of(m));
    roster.forget(m);
    council.lost(m.clan, killer?.clan ?? null);
    const plot = field.graves.lay(m);
    herald({ kind: 'death', meeple: m, cause, by: killer ? `${killer.name} of ${killer.clan.name}` : typeof by === 'string' ? by : '' }, { x: plot.x, z: plot.z });
  });
  realm.on('razed', (b, how, by) => {
    if (!field.town.razed(b, how, by)) return;
    council.burnt();
    if (b.done) field.yards.burned(b);
    const culprit = by && typeof by !== 'string' ? by : null;
    if (culprit && culprit !== b.clan && !culprit.fallen && !b.clan.fallen) council.feud.slight(culprit.id, b.clan.id, 'siege');
    if (!b.clan.fallen) herald({ kind: 'razed', building: b, clan: b.clan, by: culprit }, { x: b.cx, z: b.cz });
  });
  realm.on('clanfall', (clan) => {
    council.feud.forget(clan.id);
    walls.crumble(clan);
    herald({ kind: 'clanfall', clan, by: council.conquerors.get(clan) ?? null }, hearths.get(clan));
  });
  realm.on('day', () => council.day());

  function takeStock(): void {
    let best: Point | null = null;
    let most = 0;
    for (const f of companies.engaged) {
      let crowd = 0;
      for (const other of companies.engaged) if (gap(f, other) < 5) crowd++;
      if (crowd > most) {
        most = crowd;
        best = f;
      }
    }
    if (!best && field.town.burning.length) {
      const [{ b }] = field.town.burning;
      best = { x: b.cx, z: b.cz };
    }
    const heat = Math.min(1, (most + field.town.burning.length * 0.6) / HEAT_AT);
    front.heat += (heat - front.heat) * 0.35;
    if (!best) return;
    const leap = gap(front, best) > 9 || front.heat < 0.05 ? 1 : 0.3;
    front.x += (best.x - front.x) * leap;
    front.z += (best.z - front.z) * leap;
  }

  let clashed = -99;

  return {
    get fighting() {
      return realm.clock - clashed < CALMING;
    },
    get front() {
      return front.heat > 0.02 ? front : null;
    },
    get campaigns() {
      return field.companies;
    },
    danger: (at, clan) => field.threatened(at, clan, WARY),
    stance: (a, b) => council.feud.stance(a.id, b.id),
    strength: council.strength,
    foesNear(x, z, radius, of) {
      const foes = [];
      for (const m of realm.meeples) {
        if (m.clan === of || m.inside || Math.abs(m.x - x) > radius || Math.abs(m.z - z) > radius || Math.hypot(m.x - x, m.z - z) > radius || !council.hostile(of, m.clan)) continue;
        const f = roster.of(m);
        if (f.down <= 0) foes.push(f);
      }
      return foes;
    },
    smite(x, z, radius, how, spare) {
      const { fate, blow, force } = WRATH[how];
      if (!blow) {
        field.town.quench(x, z, radius);
        for (const f of roster.all.values()) if (Math.hypot(f.x - x, f.z - z) <= radius) f.hp = f.full;
        return 0;
      }
      let felled = 0;
      for (const m of [...realm.meeples]) {
        if (m.clan === spare || m.inside) continue;
        const harm = wrathDamage(how, Math.hypot(m.x - x, m.z - z), radius) * HARSH;
        if (harm > 0 && companies.hurt(roster.of(m), harm * realm.rr(0.7, 1.2), fate, how)) felled++;
      }
      for (const b of [...realm.buildings]) if (b.clan !== spare && Math.hypot(b.cx - x, b.cz - z) <= radius + b.size * 0.4) field.town.strike(b, blow, force, spare ?? how);
      walls.smite({ x, z }, radius, blow, force, spare ?? null);
      return felled;
    },
    sim(dt) {
      field.ways.refresh();
      field.yards.sim(dt);
      scouts.sim(dt, council.sighted);
      council.sim(dt);
      companies.sim(dt);
      arrows.sim(dt);
      field.town.sim(dt);
      field.graves.sim(dt);
      if (companies.engaged.length > 1) clashed = realm.clock;
      survey -= dt;
      if (survey <= 0) {
        survey = 0.4;
        takeStock();
      }
      mending -= dt;
      if (mending <= 0) {
        roster.mend(1);
        mending = 1;
      }
    },
    update(dt, _raw, now) {
      flames.begin(now);
      companies.update(dt, now);
      field.town.update(dt, now);
      field.graves.update(dt);
      walls.update(dt);
      arrows.update(now);
      for (const post of frontier.outposts) {
        if (post.lit <= 0 || post.kind !== 'watch' || !post.b?.done) continue;
        for (let k = 0; k < 3; k++) flames.lick(post.x + (k - 1) * 0.08, BEACON_HEIGHT, post.z + (k % 2) * 0.06, 0.55 - k * 0.09, post.i + k);
        flames.shine(post.x, BEACON_HEIGHT + 0.3, post.z, 3.4, 0.3 + realm.nightF * 0.5);
        flames.pool(post.x, post.z, 7, 0.4 * realm.nightF);
      }
      field.puffs.update(dt);
      flames.end();
    },
  };
}
