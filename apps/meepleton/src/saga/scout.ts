import type { GreatWorks, Headline, War } from '../contracts.ts';
import type { Building, Clan, Meeple, Point, Realm } from '../realm.ts';
import { activityOf } from '../souls/situation.ts';
import { charmOf, crowdAt, reachOf, screens } from './charm.ts';
import type { Kind, Subject } from './shots.ts';

export type Hooks = { war: () => War | null; works: () => GreatWorks | null };

type News = { subject: Subject; from: number; until: number };
type Break = { key: string; kind: Kind; clan: Clan | null; weight: number; half: number; life: number; delay?: number; climax?: boolean; where: () => Point | null };

const LANDMARKS: Record<string, number> = { hall: 92, windmill: 72, tavern: 72, house: 64, bakery: 66, statue: 64, fountain: 60, cottage: 50 };
const RAISED: Record<string, number> = { hall: 60, statue: 44, windmill: 46, tavern: 46, bakery: 40, fountain: 38, house: 36, pen: 38 };
const HOMELAND = 9;
const REFRAME = 7;
const BAND = 5;
const GRIEF = 22;
const FAME = 16;
const BIRTH = 14;

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const fixed = ({ x, z }: Point) => {
  const at = { x, z };
  return () => at;
};

export function createScout(realm: Realm, { war, works }: Hooks) {
  const news = new Map<string, News>();
  const stories = new WeakMap<Meeple, { pull: number; until: number }>();
  const felled = new WeakMap<Meeple, number>();
  const restingPlaces = new WeakMap<Meeple, Point>();
  let now = 0;
  let fightHalf = 7;
  let thick: Point | null = null;

  const hearthOf = (clan: Clan): Point => ({ x: realm.wx(clan.i), z: realm.wz(clan.j) });
  const inView = (m: Meeple) => !m.dead && !m.inside && m.g.visible && m.busy !== 'sleep';
  const storyOf = (m: Meeple) => {
    const story = stories.get(m);
    return story && story.until > realm.clock ? story.pull : 0;
  };
  const remember = (m: Meeple | null | undefined, pull: number, days: number) => {
    if (m && !m.dead) stories.set(m, { pull: Math.max(pull, storyOf(m)), until: realm.clock + realm.DAY * days });
  };

  const breakNews = ({ key, kind, clan, weight, half, life, delay = 0, climax, where }: Break) => {
    news.set(key, { subject: { key, kind, clan: clan?.id ?? null, importance: weight, half, climax, where }, from: now + delay, until: now + delay + life });
  };

  const bandOf = (clan: Clan) => {
    const hearth = hearthOf(clan);
    const away = realm.meeples.filter((m) => m.clan === clan && inView(m) && apart(m, hearth) > HOMELAND);
    const band = crowdAt(away, BAND);
    return band && band.size >= 2 ? band : null;
  };

  const collapse = (building: Building) => {
    const weight = LANDMARKS[building.type] ?? 34;
    const front = war()?.front;
    if (building.type !== 'hall' && front && apart(front, { x: building.cx, z: building.cz }) < 8) return;
    breakNews({ key: `razed:${building.id}`, kind: 'collapse', clan: building.clan, weight, half: 4 + building.size, life: 14, climax: building.type === 'hall', where: fixed({ x: building.cx, z: building.cz }) });
  };

  const lose = (m: Meeple, at?: Point) => {
    if (at) restingPlaces.set(m, { x: at.x, z: at.z });
    const founder = m.since <= 1 && !m.parents;
    const weight = 24 + (founder ? 10 : 0) + (m.age < 1 ? 14 : 0) + (m.partner && !m.partner.dead ? 8 : 0) + Math.min(14, 5 * (felled.get(m) ?? 0));
    remember(m.partner, GRIEF, 1.5);
    for (const parent of m.parents ?? []) remember(parent, GRIEF, 1.5);
    for (const [friend, bond] of m.bonds) if (bond >= 3) remember(friend, GRIEF / 2, 1);
    const held = news.get('grave');
    if (held && held.until > now && held.subject.importance > weight) return;
    breakNews({ key: 'grave', kind: 'grave', clan: m.clan, weight, half: 3.6, life: 70, delay: 14, where: fixed(restingPlaces.get(m) ?? m) });
  };

  const siteOf = (clan: Clan) => works()?.site(clan) ?? null;

  function report(headline: Headline, at?: Point & { half?: number }) {
    const half = (usual: number) => at?.half ?? usual;
    switch (headline.kind) {
      case 'war':
        return breakNews({ key: `war:${headline.by.id}`, kind: 'muster', clan: headline.by, weight: 62, half: half(6), life: 16, where: fixed(at ?? hearthOf(headline.by)) });
      case 'march': {
        const start = at ?? hearthOf(headline.by);
        const where = () => bandOf(headline.by) ?? start;
        return breakNews({ key: `march:${headline.by.id}`, kind: 'march', clan: headline.by, weight: 68, half: half(7.5 + Math.min(12, headline.size) * 0.2), life: 75, where });
      }
      case 'siege':
        news.delete(`march:${headline.by.id}`);
        news.delete(`war:${headline.by.id}`);
        return breakNews({ key: 'fight', kind: 'siege', clan: headline.on, weight: 78, half: half(8), life: 14, climax: true, where: () => thick ?? war()?.front ?? at ?? hearthOf(headline.on) });
      case 'razed':
        return collapse(headline.building);
      case 'death':
        return lose(headline.meeple, at);
      case 'peace':
        news.delete(`march:${headline.by.id}`);
        news.delete(`march:${headline.on.id}`);
        return breakNews({ key: `peace:${headline.by.id}:${headline.on.id}`, kind: 'peace', clan: headline.on, weight: 64, half: half(5.5), life: 18, where: fixed(at ?? hearthOf(headline.on)) });
      case 'broke': {
        const { clan, on } = headline;
        return breakNews({ key: `march:${clan.id}`, kind: 'march', clan, weight: 60, half: half(7.5), life: 22, where: () => bandOf(clan) ?? at ?? hearthOf(on) });
      }
      case 'rising':
      case 'finished': {
        const site = at ?? siteOf(headline.clan) ?? hearthOf(headline.clan);
        const done = headline.kind === 'finished';
        return breakNews({ key: `work:${headline.clan.id}`, kind: 'wonder', clan: headline.clan, weight: done ? 74 : 52, half: half(done ? 7 : 5.5), life: done ? 40 : 26, climax: done, where: fixed(site) });
      }
      case 'unleashed': {
        const site = siteOf(headline.clan) ?? hearthOf(headline.clan);
        return breakNews({ key: `unleashed:${headline.clan.id}`, kind: 'wonder', clan: headline.clan, weight: 94, half: half(8), life: 30, climax: true, where: () => at ?? site });
      }
      case 'clanfall':
        return breakNews({ key: `fall:${headline.clan.id}`, kind: 'fall', clan: null, weight: 97, half: half(6.5), life: 22, climax: true, where: fixed(at ?? hearthOf(headline.clan)) });
    }
  }

  realm.on('razed', (building) => collapse(building));
  realm.on('clanfall', (clan) => report({ kind: 'clanfall', clan, by: null }));
  realm.on('death', (m, _cause, by) => {
    if (by && typeof by !== 'string') {
      felled.set(by, (felled.get(by) ?? 0) + 1);
      remember(by, FAME, 1);
    }
    lose(m);
  });
  realm.on('built', (building) => {
    const weight = RAISED[building.type] ?? 28;
    breakNews({ key: `built:${building.id}`, kind: 'work', clan: building.clan, weight, half: 3.6 + building.size * 0.8, life: 14, where: () => (building.scrapped ? null : { x: building.cx, z: building.cz }) });
  });
  realm.on('meeple', (m) => {
    for (const relative of m.parents ? [m, ...m.parents] : []) remember(relative, BIRTH, 0.6);
  });

  const fight = (): Subject[] => {
    const conflict = war();
    const front = conflict?.front;
    if (!conflict || !front || !conflict.fighting) {
      thick = null;
      return [];
    }
    const near = realm.meeples.filter((m) => inView(m) && apart(m, front) < 11);
    const engaged = near.filter((m) => conflict.foesNear(m.x, m.z, 2.5, m.clan).length > 0);
    const middle = crowdAt(engaged, BAND) ?? front;
    const at = thick && apart(thick, middle) < REFRAME ? thick : middle;
    thick = { x: at.x + (middle.x - at.x) * 0.25, z: at.z + (middle.z - at.z) * 0.25 };
    fightHalf += (realm.clamp(reachOf(engaged.length ? engaged : near, thick) * 1.15 + 2.6, 5.5, 10) - fightHalf) * 0.12;
    const heat = realm.clamp(front.heat, 0, 1);
    const turf = realm.turfAt(realm.tI(front.x), realm.tJ(front.z));
    const battle: Subject = {
      key: 'fight',
      kind: 'siege',
      clan: turf < 0 ? null : turf,
      importance: 64 + heat * 20,
      half: fightHalf,
      climax: heat > 0.3,
      where: () => (war()?.fighting ? thick : null),
    };
    const duels = near.flatMap((m): Subject[] => {
      if (m.age < 1 || near.filter((other) => apart(m, other) < 2.6).length > 4) return [];
      const foes = conflict.foesNear(m.x, m.z, 1.5, m.clan).filter((foe) => foe.alive);
      if (foes.length !== 1) return [];
      const where = () => (m.dead || !foes[0].alive || apart(m, foes[0]) > 4 ? null : { x: (m.x + foes[0].x) / 2, z: (m.z + foes[0].z) / 2 });
      return [{ key: `duel:${m.id}`, kind: 'duel', clan: m.clan.id, importance: 85 + Math.min(6, storyOf(m) / 3), half: 2.9, climax: true, where }];
    });
    return [battle, ...duels];
  };

  const hidden = (m: Point) => {
    const angle = realm.az;
    return (
      realm.trees.some((tree) => tree?.state === 'standing' && screens(m, tree, 0.42, angle)) ||
      realm.buildings.some((building) => building.type !== 'field' && building.done && screens(m, { x: building.cx, z: building.cz }, building.size * 0.45, angle))
    );
  };

  const people = (): Subject[] => {
    const out = realm.meeples.filter(inView);
    const racing = realm.speed >= 4;
    return out
      .filter((m) => !m.riding)
      .map((m) => {
        const neighbours = out.filter((other) => other !== m && apart(m, other) < 1.6).length;
        const dark = realm.nightF * realm.clamp((apart(m, hearthOf(m.clan)) - 3) / 3, 0, 1);
        const charm = charmOf({ doing: m.doing, acting: m.act !== null && !m.moving, child: m.age < 1, neighbours, story: storyOf(m), shade: Math.max(dark, hidden(m) ? 1 : 0) });
        const importance = racing && m.moving ? charm / 2 : charm;
        return { key: `person:${m.id}`, kind: 'person', clan: m.clan.id, importance, half: 4.4, theme: activityOf(m.doing) ?? undefined, where: () => (inView(m) && !hidden(m) ? m : null) };
      });
  };

  const towns = (): Subject[] =>
    realm.clans
      .filter((clan) => !clan.fallen)
      .flatMap((clan) => {
        const at = hearthOf(clan);
        const where = () => (clan.fallen ? null : at);
        const homes = realm.buildings.filter((building) => building.clan === clan);
        const spread = Math.max(5, ...homes.map((home) => apart({ x: home.cx, z: home.cz }, at) + home.size));
        const gathered = realm.meeples.filter((m) => m.clan === clan && inView(m) && apart(m, at) < 3.6).length;
        const site = siteOf(clan);
        const progress = site ? (works()?.of(clan).progress ?? 0) : 0;
        const places: Subject[] = [{ key: `town:${clan.id}`, kind: 'town', clan: clan.id, importance: 28, half: spread * 0.82 + 1.5, where }];
        if (gathered >= 3 && (realm.phase() === 'evening' || realm.isFestival()))
          places.push({ key: `hearth:${clan.id}`, kind: 'hearth', clan: clan.id, importance: Math.min(46, 28 + gathered * 1.5) + (realm.isFestival() ? 10 : 0), half: 4.4, where });
        if (site && progress > 0)
          places.push({ key: `site:${clan.id}`, kind: 'work', clan: clan.id, importance: 24 + progress * 20, half: site.radius + 3, where: () => siteOf(clan) });
        return places;
      });

  return {
    report,
    pass(raw: number) {
      now += raw;
      for (const [key, item] of news) if (now > item.until) news.delete(key);
    },
    look(): Subject[] {
      const island: Subject = { key: 'island', kind: 'island', clan: null, importance: 17, half: realm.HALF * 0.98, where: () => ({ x: 0, z: 0 }) };
      const found = [...fight(), ...towns(), ...people(), island];
      const known = new Set(found.map((subject) => subject.key));
      const breaking = [...news.values()].filter((item) => now >= item.from && !known.has(item.subject.key)).map((item) => item.subject);
      return [...breaking, ...found];
    },
  };
}

export type Scout = ReturnType<typeof createScout>;
