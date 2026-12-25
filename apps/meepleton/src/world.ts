import type { Audio, Stage, War } from './contracts.ts';
import type { Realm } from './realm.ts';
import { createFrontier } from './land/frontier.ts';
import { createGreatWorks } from './creations/index.ts';
import { createSaga } from './saga/index.ts';
import { createSouls } from './souls/index.ts';
import { planTowns } from './towns/index.ts';
import { hangBrokenWorld } from './view/heavens.ts';
import { openLookWindow } from './view/lookWindow.ts';
import { createWar } from './war/index.ts';

export function beginWorld(realm: Realm, audio: Audio) {
  let war: War | null = null;
  const paintHeavens = hangBrokenWorld(realm);
  planTowns(realm, (clan) => realm.clans.some((other) => other !== clan && !other.fallen && war?.stance(clan, other) === 'war'));
  const souls = createSouls(realm, (id, words) => audio.babble(id, words));
  let works: ReturnType<typeof createGreatWorks> | null = null;
  const saga = createSaga(realm, souls, { war: () => war, works: () => works });

  const stage: Stage = {
    sfx: (name, power) => audio.sfx(name, power),
    witness: (kind, x, z, radius) => souls.witness(kind, x, z, radius),
    smite: (x, z, radius, how, spare = null) => war?.smite(x, z, radius, how, spare) ?? 0,
  };
  const creations = createGreatWorks(realm, stage, saga.herald);
  const frontier = createFrontier(realm, saga.herald, { danger: (at, clan) => war?.danger(at, clan) ?? false });
  const conflict = createWar(realm, stage, creations, frontier, saga.herald);
  works = creations;
  war = conflict;

  realm.greet = (m) => {
    if (!m.inside) souls.speak(m, souls.thought(m), 5);
  };
  openLookWindow(realm, souls);

  realm.on('sim', (dt) => {
    conflict.sim(dt);
    creations.sim(dt);
    frontier.sim(dt);
    souls.sim(dt);
    saga.sim(dt);
  });
  realm.on('frame', (dt, raw, now) => {
    conflict.update(dt, raw, now);
    creations.update(dt, raw, now);
    frontier.update(dt, now);
    souls.update(raw, now);
    saga.update(dt, raw, now);
    paintHeavens();
    const { weather } = realm;
    audio.mood({
      season: realm.seasonNow(),
      night: realm.nightF,
      rain: weather.kind === 'rain' ? weather.wet : 0,
      snow: weather.kind === 'snow' ? weather.wet : 0,
      festival: realm.isFestival(),
      battle: conflict.fighting,
      omen: creations.abroad.length ? 1 : 0,
      zoom: realm.camHalf,
    });
  });

  return { war: conflict, works: creations, frontier, souls, saga };
}

export type World = ReturnType<typeof beginWorld>;
