import type { Clan, Meeple, Point, Pool, Realm, Routine } from '../realm.ts';
import { circleSeats } from './ending.ts';

type Rocket = Point & { y: number; climb: number; fuse: number; colour: string };

const SKYLIGHT = 1.7;
const BRAZIERS = 6;
const BRAZIER_RING = 4.5;
const BANNER_RING = 4.9;
const FLAMES = ['#ffb040', '#ffe066', '#ff7a2a'];
const IRON = '#3f3a44';
const EMBER = '#ffb040';
const JOYS = ['music', 'heart', 'star', 'smile', 'mug'];
const MERRY = ['dance', 'dance', 'jump', 'hug', 'dance'] as const;

export function createFeast(realm: Realm, clan: Clan) {
  const fire: Point = { x: realm.wx(clan.i), z: realm.wz(clan.j) };
  const { primary, secondary, metal } = clan.livery;
  const colours = [primary, secondary, primary, secondary, metal];
  const guests = realm.meeples.filter((m) => m.clan === clan);
  const seated = new Set<Meeple>();
  const braziers: Point[] = [];
  const pools: (Pool | null)[] = [];
  let blaze = 0;
  let sparks = 0;
  let toss = 0;
  const rockets: Rocket[] = [];

  const dress = () => {
    const { THREE } = realm;
    const dressing = new THREE.Group();
    dressing.name = 'feast';
    for (let k = 0; k < BRAZIERS; k++) {
      const angle = ((k + 0.5) / BRAZIERS) * Math.PI * 2;
      const at = { x: fire.x + Math.cos(angle) * BRAZIER_RING, z: fire.z + Math.sin(angle) * BRAZIER_RING };
      const flag = { x: fire.x + Math.cos(angle + 0.2) * BANNER_RING, z: fire.z + Math.sin(angle + 0.2) * BANNER_RING };
      if (realm.passable(realm.tI(at.x), realm.tJ(at.z))) {
        for (const foot of [0, 2.1, 4.2]) realm.part(dressing, realm.cylG(0.018, 0.024, 0.34, 4), IRON, at.x + Math.cos(foot) * 0.1, 0, at.z + Math.sin(foot) * 0.1);
        realm.part(dressing, realm.cylG(0.17, 0.1, 0.13, 8), IRON, at.x, 0.3, at.z);
        realm.part(dressing, realm.cylG(0.14, 0.14, 0.02, 8), realm.glow(EMBER, EMBER, 1.2), at.x, 0.42, at.z);
        braziers.push(at);
        pools.push(realm.addPool(at.x, at.z, 3.4, EMBER));
      }
      if (realm.passable(realm.tI(flag.x), realm.tJ(flag.z))) realm.warBanner(dressing, flag.x, flag.z, 1.5, k % 2 ? secondary : primary);
    }
    realm.scene.add(dressing);
  };

  function* attend(m: Meeple, seat: Point, player: boolean): Routine {
    m.busy = 'play';
    m.doing = 'Coming to the fire';
    yield* realm.goOut(m);
    realm.setCarry(m, null);
    realm.setTool(m, null);
    const [i, j] = [realm.tI(seat.x), realm.tJ(seat.z)];
    const reached = realm.reached(i, j) && realm.passable(i, j) && (yield* realm.walkTo(m, i, j));
    if (reached) yield* realm.moveTo(m, seat.x, seat.z, 0.8);
    else yield* realm.walkNear(m, clan.i, clan.j, 2);
    seated.add(m);
    m.doing = player ? 'Playing for everyone who is left' : 'Dancing by the fire';
    if (player) realm.setTool(m, 'lute');
    for (;;) {
      realm.faceTo(m, fire.x, fire.z);
      if (player) {
        yield* realm.doAct(m, 'strum', realm.rr(4, 6), (beat) => {
          if (beat % 3 === 1) realm.emote(m, 'music', 1.2);
        });
        continue;
      }
      const near = m.partner && seated.has(m.partner) && Math.hypot(m.partner.x - m.x, m.partner.z - m.z) < 0.9;
      const act = realm.pick(MERRY);
      if (act === 'hug' && m.partner && near) realm.faceTo(m, m.partner.x, m.partner.z);
      if (realm.chance(0.3)) realm.emote(m, realm.pick(JOYS), 1.6);
      yield* realm.doAct(m, act === 'hug' && !near ? 'dance' : act, realm.rr(2, 4));
      if (realm.chance(0.35)) m.hop = 0.3;
      yield* realm.wait(realm.rr(0.1, 0.6));
    }
  }

  const seatsNearest = () => {
    const seats = circleSeats(guests.length).map((seat) => ({ x: fire.x + seat.x, z: fire.z + seat.z }));
    const couples = [...guests].sort((a, b) => Math.min(a.id, a.partner?.id ?? a.id) - Math.min(b.id, b.partner?.id ?? b.id));
    return couples.map((m, k) => ({ m, seat: seats[k] }));
  };

  const fly = (raw: number) => {
    for (let k = rockets.length - 1; k >= 0; k--) {
      const rocket = rockets[k];
      rocket.fuse -= raw;
      rocket.y += rocket.climb * raw;
      const { x, y, z, colour } = rocket;
      realm.emit(x, y, z, { n: 1, color: '#ffe9b0', v: 0.08, vy: [-0.4, 0], size: 0.05, life: [0.3, 0.6], grav: 0.4, glow: true, spread: 0.02 });
      if (rocket.fuse > 0) continue;
      rockets.splice(k, 1);
      realm.emit(x, y, z, { n: 40, color: [colour, colour, '#fff3d0'], v: 2.1, vy: [-1.2, 2.4], size: 0.085, life: [1.1, 2], grav: 1.3, glow: true, drag: 1.5, spin: 6 });
      realm.flash(x, y, z, colour, SKYLIGHT);
    }
  };

  return {
    fire,
    get gathered() {
      const present = guests.filter((m) => !m.dead);
      return present.length ? present.filter((m) => seated.has(m)).length / present.length : 1;
    },
    begin() {
      dress();
      realm.within(clan, () => {
        for (const [k, { m, seat }] of seatsNearest().entries()) {
          if (m.dead) continue;
          m.riding = null;
          realm.claim(m, attend(m, seat, k % 9 === 0 && m.age >= 1));
        }
      });
    },
    update(raw: number, dt: number, merry: boolean) {
      if (dt <= 0) return;
      blaze = Math.min(1, blaze + raw / 5);
      const glow = blaze * (0.42 + realm.nightF * 0.3);
      const flicker = Math.sin(sparks * 9) * 0.03 + Math.sin(sparks * 23) * 0.02;
      for (const pool of pools) realm.setPool(pool, glow + flicker);
      sparks += raw;
      for (const at of braziers) {
        if (!realm.chance(raw * 14 * blaze)) continue;
        realm.emit(at.x, 0.45, at.z, { n: 1, color: FLAMES, v: 0.1, vy: [0.7, 1.3], size: 0.075, life: [0.35, 0.7], grav: -0.2, glow: true, spread: 0.09 });
      }
      if (realm.chance(raw * 16 * blaze)) realm.emit(fire.x, 0.4, fire.z, { n: 1, color: FLAMES, v: 0.12, vy: [1, 1.9], size: 0.08, life: [0.5, 0.9], grav: -0.3, glow: true, spread: 0.18 });
      if (realm.chance(raw * 5 * blaze)) realm.emit(fire.x, 0.9, fire.z, { n: 1, color: FLAMES, v: 0.35, vy: [1.4, 2.4], size: 0.035, life: [1.8, 3], grav: -0.15, glow: true, spread: 0.2 });
      if (!merry || realm.reduced) return;
      fly(raw);
      toss -= raw;
      if (toss > 0) return;
      toss = realm.rr(1.1, 1.7);
      const angle = realm.rr(0, Math.PI * 2);
      const out = realm.rr(0.8, 3.4);
      rockets.push({ x: fire.x + Math.cos(angle) * out, y: 0.5, z: fire.z + Math.sin(angle) * out, climb: realm.rr(4.2, 5.4), fuse: realm.rr(0.75, 1), colour: realm.pick(colours) });
    },
  };
}

export type Feast = ReturnType<typeof createFeast>;
