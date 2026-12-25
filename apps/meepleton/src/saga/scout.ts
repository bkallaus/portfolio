import type { GreatWorks, Headline, War } from '../contracts.ts';
import type { Clan, Meeple, Point, Realm } from '../realm.ts';
import { crowdAt, reachOf } from './crowd.ts';
import type { Kind, Subject } from './shots.ts';

export type Hooks = { war: () => War | null; works: () => GreatWorks | null };

type News = { subject: Subject; until: number };

const REFRAME = 7;
const BAND = 5;

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export function createScout(realm: Realm, { war, works }: Hooks) {
  const news = new Map<string, News>();
  let now = 0;
  let fightHalf = 9;
  let thick: Point | null = null;

  const hearthOf = (clan: Clan): Point => ({ x: realm.wx(clan.i), z: realm.wz(clan.j) });
  const inView = (m: Meeple) => !m.dead && !m.inside && m.g.visible;
  const siteOf = (clan: Clan): Point => works()?.site(clan) ?? hearthOf(clan);

  const breakNews = (key: string, kind: Kind, importance: number, half: number, life: number, { x, z }: Point) => {
    const at = { x, z };
    news.set(key, { subject: { key, kind, importance, half, where: () => at }, until: now + life });
  };

  function report(headline: Headline, at?: Point & { half?: number }) {
    switch (headline.kind) {
      case 'march': {
        const from = hearthOf(headline.by);
        const to = hearthOf(headline.on);
        const middle = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 };
        breakNews(`march:${headline.by.id}`, 'march', 68, realm.clamp(apart(from, to) * 0.42 + 3, 9, realm.HALF * 0.9), 75, middle);
        break;
      }
      case 'siege':
        news.delete(`march:${headline.by.id}`);
        break;
      case 'razed': {
        const { building } = headline;
        if (building.type === 'hall') breakNews(`razed:${building.id}`, 'collapse', 86, 9, 20, { x: building.cx, z: building.cz });
        break;
      }
      case 'finished':
        breakNews(`work:${headline.clan.id}`, 'wonder', 74, 10, 45, at ?? siteOf(headline.clan));
        break;
      case 'unleashed':
        breakNews(`unleashed:${headline.clan.id}`, 'wonder', 94, 10, 35, at ?? siteOf(headline.clan));
        break;
      case 'seized': {
        const { building } = headline;
        breakNews(`seized:${building.id}`, 'collapse', building.type === 'hall' ? 84 : 58, 8, 24, { x: building.cx, z: building.cz });
        break;
      }
      case 'clanfall':
        breakNews(`fall:${headline.clan.id}`, 'fall', 97, 10, 24, at ?? hearthOf(headline.clan));
        break;
    }
  }

  realm.on('razed', (building) => report({ kind: 'razed', building, clan: building.clan, by: null }));
  realm.on('clanfall', (clan) => report({ kind: 'clanfall', clan, by: null }));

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
    fightHalf += (realm.clamp(reachOf(engaged.length ? engaged : near, thick) * 1.15 + 2.6, 8, 11) - fightHalf) * 0.12;
    return [{ key: 'fight', kind: 'siege', importance: 64 + realm.clamp(front.heat, 0, 1) * 20, half: fightHalf, where: () => (war()?.fighting ? thick : null) }];
  };

  const towns = (): Subject[] =>
    realm.clans
      .filter((clan) => !clan.fallen)
      .map((clan) => {
        const at = hearthOf(clan);
        const homes = realm.buildings.filter((building) => building.clan === clan && !building.outpost);
        const spread = Math.max(9, ...homes.map((home) => apart({ x: home.cx, z: home.cz }, at) + home.size));
        return { key: `town:${clan.id}`, kind: 'town', importance: 28, half: Math.min(13, spread * 0.82 + 1.5), where: () => (clan.fallen ? null : at) };
      });

  return {
    report,
    pass(raw: number) {
      now += raw;
      for (const [key, item] of news) if (now > item.until) news.delete(key);
    },
    look(): Subject[] {
      const island: Subject = { key: 'island', kind: 'island', importance: 17, half: realm.HALF * 0.98, where: () => ({ x: 0, z: 0 }) };
      return [...[...news.values()].map((item) => item.subject), ...fight(), ...towns(), island];
    },
  };
}
