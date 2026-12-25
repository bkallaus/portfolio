import { openKit } from '../beasts/kit.ts';
import type { Undertaking } from '../clans/creations.ts';
import type { Actor, Combatant, GreatWorks, Herald, Stage } from '../contracts.ts';
import type { Clan, Meeple, Realm } from '../realm.ts';
import { type Cargo, openCargo } from './cargo.ts';
import { toil } from './crew.ts';
import { crewSize, established, nextChore, RECOVERY, spareStone } from './pacing.ts';
import { openArena } from './rampage.ts';
import { beginWork, foundSite, harmSite, RADIUS, type Site } from './site.ts';
import { choosePit, chooseSite, type Land, type Plot } from './siting.ts';
import { rouse } from './sortie.ts';

export type Creations = GreatWorks & { readonly abroad: readonly Combatant[] };

const SURVEY = 4, CALL = 1.4, WORKING = new Set(['work', 'evening', 'dawn']), SPAN = 14;

export function createGreatWorks(realm: Realm, stage: Stage, herald: Herald): Creations {
  const works = new Map<Clan, Undertaking>(realm.clans.map((clan) => [clan, beginWork(clan)])), sites = new Map<Clan, Site>(), arena = openArena(), kit = openKit(realm);
  const cargo: Cargo = openCargo(realm, kit), dragging: Meeple[] = [], bearing: Meeple[] = [];
  let survey = 1, call = 0;

  const of = (clan: Clan): Undertaking => {
    let work = works.get(clan);
    if (!work) {
      work = beginWork(clan);
      works.set(clan, work);
    }
    return work;
  };

  const settle = (clan: Clan, plot: Plot, land: Land) => {
    const { hearth } = realm, { i, j } = plot;
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) realm.blockTile(i + a, j + c);
    const pit = choosePit(land, plot, hearth);
    if (pit) realm.blockTile(pit.i, pit.j);
    const rival = rivalOf(clan), toward = rival ?? { i: realm.HALF, j: realm.HALF };
    sites.set(clan, foundSite(realm, stage, herald, clan, of(clan), plot, pit, Math.atan2(toward.i - i, toward.j - j)));
  };
  const rivalOf = (clan: Clan): Clan | null => {
    let best: Clan | null = null, nearest = Number.POSITIVE_INFINITY;
    for (const other of realm.clans) {
      const far = Math.hypot(other.i - clan.i, other.j - clan.j);
      if (other === clan || other.fallen || far >= nearest) continue;
      nearest = far;
      best = other;
    }
    return best;
  };
  const surveyFor = (clan: Clan) => {
    const { hearth } = realm, people = realm.meeples.filter((m) => m.clan === clan).length;
    if (sites.has(clan) || !established(people, realm.day)) return;
    const land: Land = { size: realm.N, open: realm.openGrass, clear: realm.passable, ours: (i, j) => realm.turfAt(i, j) === clan.id };
    let town = 5;
    for (const b of realm.buildings) if (b.clan === clan && b.type !== 'field') town = Math.max(town, Math.min(SPAN, Math.hypot(b.i0 - hearth.i, b.j0 - hearth.j)));
    const { lake } = realm, water = of(clan).creation.kind === 'dragon' ? { i: realm.tI(lake.x), j: realm.tJ(lake.z) } : null;
    const plot = chooseSite(land, { hearth, town, water, rival: rivalOf(clan) });
    if (plot) settle(clan, plot, land);
  };
  const callHands = (site: Site) => {
    const { clan, work, at, crew } = site;
    if (site.fallen || site.away || site.shaken > 0 || work.complete || !WORKING.has(realm.phase())) return;
    const grown = realm.meeples.filter((m) => m.clan === clan && m.age >= 1);
    if (crew.size >= crewSize(grown.length)) return;
    const promised = realm.buildings.reduce((sum, b) => sum + (b.clan === clan && !b.done ? b.T.cost.stone : 0), 0);
    const chore = nextChore(work, site.coming, { stone: spareStone(realm.stock.stone, promised), crystal: realm.stock.crystal });
    if (!chore) return;
    let best: Meeple | null = null, nearest = Number.POSITIVE_INFINITY;
    for (const m of grown) {
      const far = Math.hypot(m.x - at.x, m.z - at.z);
      if (m.busy !== 'idle' || m.inside || m.riding || m.elder || crew.has(m) || far >= nearest) continue;
      nearest = far;
      best = m;
    }
    if (best) realm.claim(best, toil(realm, best, site, chore));
  };

  realm.on('clanfall', (clan) => {
    sites.get(clan)?.ruin();
    for (const body of arena.bodies) if (body.clan === clan) body.hp = 0;
  });

  return {
    of,
    get abroad() {
      return arena.bodies;
    },
    site(clan) {
      const site = sites.get(clan);
      return site && !site.fallen ? { ...site.at, radius: RADIUS } : null;
    },
    harm(clan, share) {
      const site = sites.get(clan);
      if (site) harmSite(realm, stage, site, share);
    },
    ready(clan) {
      const site = sites.get(clan);
      return !!site && !site.fallen && !site.away && site.work.complete && !clan.fallen;
    },
    unleash(clan, against): Actor | null {
      const site = sites.get(clan);
      if (!site || site.fallen || site.away || clan.fallen || against.fallen || clan === against || !site.work.spendInWar()) return null;
      site.away = true;
      site.shattered = false;
      site.refresh(true);
      herald({ kind: 'unleashed', clan, against, name: site.work.creation.name }, { ...site.at, half: 9 });
      const actor = rouse({ realm, stage, clan, against, site, arena, name: site.work.creation.name });
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        actor.dispose();
        site.away = false;
        site.weary = true;
        site.shaken = realm.DAY * RECOVERY;
        site.refresh(true);
      };
      return {
        update(dt, raw, now) {
          if (!over && actor.update(dt, raw, now)) end();
          return over;
        },
        dispose: end,
      };
    },
    sim(dt) {
      survey -= dt;
      if (survey <= 0) {
        survey = SURVEY;
        realm.each(surveyFor);
      }
      call -= dt;
      if (call > 0) return;
      call = CALL;
      for (const [clan, site] of sites) if (!clan.fallen) realm.within(clan, () => callHands(site));
    },
    update(dt, _raw, now) {
      dragging.length = bearing.length = 0;
      for (const site of sites.values()) {
        site.update(dt, now);
        dragging.push(...site.dragging);
        bearing.push(...site.bearing);
      }
      cargo.show(dragging, bearing, now);
    },
  };
}
