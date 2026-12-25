import './saga.css';
import type { Headline, Saga, Souls } from '../contracts.ts';
import type { Clan, Point, Realm } from '../realm.ts';
import { createDirector } from './director.ts';
import { createFinale, type Finale, nextAge, outcomeOf } from './ending.ts';
import { createFeast, type Feast } from './feast.ts';
import { createScout, type Hooks } from './scout.ts';
import type { Subject } from './shots.ts';

const TAKE = 0.6;
const HASTE = 0.36;
const FEAST_HALF = 4.4;
const RUIN_HALF = 6;
const PULL_BACK = 34;
const WEDDED_FOR = 20;

export function createSaga(realm: Realm, _souls: Souls, hooks: Hooks): Saga & { readonly watching: string | null } {
  const film = realm.cine;
  const scout = createScout(realm, hooks);
  const portrait = () => Math.min(1, innerWidth / Math.max(1, innerHeight));

  const director = createDirector({
    across: realm.N,
    widest: realm.HALF * 0.9,
    eye: () => ({ x: realm.focus.x, z: realm.focus.z, half: realm.camHalf * portrait() }),
    free: () => realm.touring && !realm.selected && !realm.reduced,
    running: () => realm.speed > 0,
    pace: () => Math.max(1, realm.speed) ** HASTE,
    film: ({ x, z, half }) => film(TAKE, half, x, z),
  });

  realm.cine = (seconds, half, x = 0, z = 0, track = null) => {
    const at: Point = track ?? { x, z };
    director.invite({ half, seconds, where: () => at });
  };
  realm.endCine = () => director.dismiss();

  let finale: Finale | null = null;
  let feasts: Feast[] = [];
  let united = 0;
  let nightfall: HTMLElement | null = null;
  let departed = false;
  let last: { shot: Subject; from: number; to: number; age: number } | null = null;

  const hearthOf = (clan: Clan): Point => ({ x: realm.wx(clan.i), z: realm.wz(clan.j) });
  const folk = (clan: Clan) => realm.meeples.filter((m) => m.clan === clan).length;
  const hold = (at: Point, from: number, to: number) => {
    last = { shot: { key: 'finale', kind: 'feast', clan: null, importance: 999, half: from, climax: true, where: () => at }, from, to, age: 0 };
    director.insist(last.shot);
  };
  const pullBack = (raw: number) => {
    if (!last || realm.speed === 0) return;
    last.age += raw;
    const share = Math.min(1, last.age / PULL_BACK);
    last.shot.half = last.from + (last.to - last.from) * share * share * (3 - 2 * share);
  };

  const conclude = (clans: Clan[], outcome: ReturnType<typeof outcomeOf>) => {
    finale = createFinale(outcome, realm.DAY);
    feasts = clans.sort((a, b) => folk(b) - folk(a)).map((clan) => createFeast(realm, clan));
  };

  const judge = (dt: number) => {
    const war = hooks.war();
    const outcome = outcomeOf(realm.clans, war ? (a, b) => war.stance(a, b) : null);
    united = outcome === 'union' ? united + dt : 0;
    if (outcome === 'playing' || (outcome === 'union' && united < WEDDED_FOR)) return;
    conclude(
      realm.clans.filter((clan) => !clan.fallen),
      outcome,
    );
  };

  const slowDown = () => {
    if (realm.speed > 1) realm.setPace(1);
  };

  const gather = () => {
    slowDown();
    realm.isFestival = () => true;
    realm.setWeather('clear', realm.DAY);
    for (const feast of feasts) feast.begin();
    if (feasts[0]) hold(feasts[0].fire, FEAST_HALF, FEAST_HALF * 1.35);
  };

  const darken = (dark: number) => {
    if (!nightfall) {
      nightfall = document.createElement('div');
      nightfall.id = 'nightfall';
      nightfall.setAttribute('aria-hidden', 'true');
      document.body.append(nightfall);
    }
    nightfall.style.opacity = String(dark * dark * (3 - 2 * dark));
  };

  const close = (dt: number, raw: number) => {
    if (!finale || departed) return;
    const before = finale.chapter;
    finale.update(raw, dt, realm.dayT(), feasts[0]?.gathered ?? 0);
    const { chapter, dark } = finale;
    if (chapter !== before && chapter === 'gathering') gather();
    if (chapter !== 'aftermath') for (const feast of feasts) feast.update(raw, dt, chapter !== 'gathering');
    if (dark > 0) darken(dark);
    if (chapter !== 'over') return;
    departed = true;
    location.replace(nextAge(location.href, realm.size, Math.floor(Math.random() * 1e6)));
  };

  realm.on('clanfall', (clan) => {
    if (realm.clans.every((other) => other.fallen)) hold(hearthOf(clan), RUIN_HALF, RUIN_HALF * 2.2);
  });

  return {
    get watching() {
      return director.subject?.key ?? null;
    },
    herald: (news: Headline, at) => scout.report(news, at),
    sim(dt) {
      if (!finale) judge(dt);
    },
    update(dt, raw) {
      if (realm.speed > 0) scout.pass(raw);
      close(dt, raw);
      pullBack(raw);
      director.update(raw, scout.look);
    },
  };
}
