import type { Meeple, Point, Realm, Routine } from '../realm.ts';
import { unless } from './unless.ts';

export type Show = { over: boolean; salutes: number };

const CROWD = 8, EARSHOT = 10, APPRENTICES = 3;
const ROWS = [1.35, 1.85, 2.35], FILES = [-0.21, 0.21, -0.63, 0.63, -1.05, 1.05];

function* attend(realm: Realm, m: Meeple, seat: Point, stageAt: Point, show: Show): Routine {
  const over = () => show.over, child = m.age < 1;
  try {
    m.doing = child ? 'Practising the salute' : 'Staring at the champions';
    realm.setCarry(m, null);
    realm.emote(m, 'exclaim', 1.2);
    if (!(yield* unless(over, realm.walkTo(m, realm.tI(seat.x), realm.tJ(seat.z))))) return;
    yield* unless(over, realm.moveTo(m, seat.x, seat.z, 0.7));
    let seen = show.salutes, spent = 0;
    while (!show.over && spent < 50) {
      const dt = yield;
      spent += dt;
      realm.faceTo(m, stageAt.x, stageAt.z);
      if (show.salutes > seen) {
        seen = show.salutes;
        m.hop = 0.3;
        realm.emote(m, child ? 'hammer' : realm.pick(['star', 'heart', 'music']), 1.4);
        if (child) yield* unless(over, realm.doAct(m, 'stretch', 1.4));
      } else if (realm.chance(dt * 0.2)) {
        m.hop = 0.3;
        realm.emote(m, realm.pick(['star', 'exclaim', 'heart', 'smile']), 1.3);
      }
    }
  } finally {
    m.act = null;
  }
}

export function gatherCrowd(realm: Realm, stageAt: Point, facing: number, show: Show): void {
  const near = realm.meeples
    .filter((m) => !m.inside && !m.riding && (m.busy === 'idle' || m.busy === 'work') && !realm.isWater(m.x, m.z) && !realm.meeples.some((other) => other.riding === m))
    .map((m) => ({ m, away: Math.hypot(m.x - stageAt.x, m.z - stageAt.z) }))
    .filter(({ away }) => away < EARSHOT)
    .sort((a, b) => a.away - b.away);
  const children = near.filter(({ m }) => m.age < 1).slice(0, APPRENTICES), grown = near.filter(({ m }) => m.age >= 1);
  const seats = ROWS.flatMap((out) => FILES.map((file) => ({ x: stageAt.x + Math.sin(facing + file) * out, z: stageAt.z + Math.cos(facing + file) * out })))
    .filter((seat) => realm.reached(realm.tI(seat.x), realm.tJ(seat.z)));
  [...children, ...grown].slice(0, Math.min(CROWD, seats.length)).forEach(({ m }, k) => {
    realm.claim(m, attend(realm, m, seats[k], stageAt, show));
  });
}
