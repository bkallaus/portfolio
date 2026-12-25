import type { CreationKind } from '../clans/creations.ts';
import type { Combatant, Stage } from '../contracts.ts';
import type { Building, Clan, Fate, Meeple, Point, Realm } from '../realm.ts';
import { blowsToFell, deathsAllowed, felled, ruinsAllowed } from './havoc.ts';

export type Body = Combatant & { y: number; full: number; girth: number; kind: CreationKind };

export type Arena = {
  readonly bodies: readonly Body[];
  enlist(body: Body): Body;
  dismiss(body: Body): void;
};

export type Rampage = {
  readonly spent: boolean;
  readonly targets: Building[];
  batter(b: Building, force: number, how: Fate): boolean;
  rout(x: number, z: number, radius: number): void;
  sweep(x: number, z: number, radius: number, how: Fate, peril: number): Meeple[];
  rally(body: Body, dt: number): void;
  update(dt: number): void;
  close(): void;
};

type Deed = Generator<undefined, void, number>;

const GREAT = 60, COURAGE = 7, MUSTER = 2.1, EARSHOT = 13, STANDOFF = 2.6, BURIED = 0.2, VOLLEY = 4;
const BUSY = new Set(['idle', 'work', 'play', '']);
const PEBBLES = ['#8f8a80', '#7b766d'];

export function openArena(): Arena {
  const bodies: Body[] = [];
  return {
    bodies,
    enlist(body) {
      bodies.push(body);
      return body;
    },
    dismiss(body) {
      body.alive = false;
      const at = bodies.indexOf(body);
      if (at >= 0) bodies.splice(at, 1);
    },
  };
}

function* flee(realm: Realm, m: Meeple, from: Point, name: string): Deed {
  const a = Math.atan2(m.x - from.x, m.z - from.z) + realm.rr(-0.7, 0.7), far = realm.rr(6, 9), limit = realm.HALF - 2;
  try {
    m.doing = `Making a dignified run from ${name}`;
    realm.setTool(m, null);
    realm.setCarry(m, null);
    yield* realm.goOut(m);
    realm.emote(m, 'exclaim', 1.6);
    const i = realm.tI(realm.clamp(m.x + Math.sin(a) * far, -limit, limit)), j = realm.tJ(realm.clamp(m.z + Math.cos(a) * far, -limit, limit)), haven = realm.reached(i, j) ? [i, j] : realm.nearestReached(i, j);
    const pace = m.speed;
    m.speed = pace * 1.7;
    try {
      if (haven) yield* realm.walkTo(m, haven[0], haven[1]);
    } finally {
      m.speed = pace;
    }
    realm.faceTo(m, from.x, from.z);
    yield* realm.doAct(m, 'crouch', realm.rr(2, 4));
  } finally {
    m.act = null;
  }
}

function* sprawl(realm: Realm, m: Meeple, from: Point, name: string): Deed {
  try {
    m.doing = `Considering ${name}, horizontally`;
    realm.setTool(m, null);
    realm.setCarry(m, null);
    const a = Math.atan2(m.x - from.x, m.z - from.z), x = m.x + Math.sin(a) * 0.9, z = m.z + Math.cos(a) * 0.9;
    m.hop = 0.3;
    if (realm.passable(realm.tI(x), realm.tJ(z))) yield* realm.moveTo(m, x, z, 2.4);
    yield* realm.doAct(m, 'lie', realm.rr(3, 6));
    yield* flee(realm, m, from, name);
  } finally {
    m.act = null;
  }
}

function* defy(realm: Realm, m: Meeple, foe: Body, name: string): Deed {
  try {
    m.doing = `Throwing rocks at ${name}`;
    m.busy = 'work';
    realm.setCarry(m, null);
    realm.setTool(m, null);
    yield* realm.goOut(m);
    const a = Math.atan2(m.x - foe.x, m.z - foe.z) + realm.rr(-0.8, 0.8), out = foe.girth + STANDOFF, i = realm.tI(foe.x + Math.sin(a) * out), j = realm.tJ(foe.z + Math.cos(a) * out);
    if (Math.hypot(m.x - foe.x, m.z - foe.z) > out + 2.5) {
      const spot = realm.reached(i, j) ? [i, j] : realm.nearestReached(i, j);
      if (!spot || !(yield* realm.walkTo(m, spot[0], spot[1]))) return;
    }
    for (let k = 0; k < VOLLEY && foe.alive; k++) {
      const far = Math.hypot(m.x - foe.x, m.z - foe.z);
      if (far > out + 5) return;
      realm.faceTo(m, foe.x, foe.z);
      m.throwT = 0.5;
      const flight = 0.55, rise = (Math.min(foe.y, 3) - 0.5) / flight + 3.5 * flight;
      realm.emit(m.x, 0.55, m.z, { n: 1, color: PEBBLES, v: 0, vx: (foe.x - m.x) / flight, vz: (foe.z - m.z) / flight, vy: [rise, rise], size: 0.11, life: [flight, flight], grav: 7, spread: 0.02, keep: true, spin: 6 });
      yield* realm.wait(flight);
      if (foe.alive) {
        foe.hp -= foe.full > GREAT ? 1.6 : 1;
        realm.emit(foe.x, Math.min(foe.y, 3), foe.z, { n: 2, color: ['#fff2c8', '#b7a88f'], v: 1.2, vy: [0.3, 1.2], size: 0.05, life: [0.2, 0.5], spread: foe.girth * 0.4 });
      }
      yield* realm.wait(realm.rr(0.5, 1.1));
    }
  } finally {
    m.act = null;
  }
}

export function openRampage(realm: Realm, stage: Stage, by: Clan, against: Clan, name: string): Rampage {
  const targets = realm.buildings.filter((b) => b.clan === against && b.done), folk = realm.meeples.filter((m) => m.clan === against).length;
  const taken = new Map<Building, number>(), shaken = new Map<Building, number>();
  let ruins = ruinsAllowed(targets.length), deaths = deathsAllowed(folk), muster = 1;

  const strike = (m: Meeple, routine: Deed) => {
    if (!m.dead) realm.within(m.clan, () => realm.claim(m, routine));
  };
  const harm = (m: Meeple, from: Point, how: Fate, peril: number): boolean => {
    if (m.clan !== against || deaths <= 0 || m.age < 1 || !realm.chance(peril)) {
      strike(m, sprawl(realm, m, from, name));
      return false;
    }
    deaths--;
    return realm.slay(m, how, name);
  };
  const outdoors = (m: Meeple) => m.clan !== by && !m.inside && !m.riding && m.g.visible;
  const still = (b: Building) => {
    b.g.rotation.x = b.g.rotation.z = 0;
    shaken.delete(b);
  };

  return {
    targets,
    get spent() {
      return ruins <= 0 || against.fallen || !targets.length;
    },
    batter(b, force, how) {
      if (b.scrapped) {
        drop(b);
        return true;
      }
      const sum = (taken.get(b) ?? 0) + force;
      taken.set(b, sum);
      shaken.set(b, 1);
      const height = b.roofTop ?? 0.8;
      realm.emit(b.cx, height * 0.6, b.cz, { n: realm.reduced ? 4 : 14, color: how === 'fire' ? ['#cfe9ff', '#6fb8ff', '#3a3440'] : ['#8f8a80', '#7d5a3e', '#b7a88f'], spread: b.size * 0.45, v: 1.8, vy: [1, 3.2], size: 0.09, life: [0.5, 1.1], grav: 6, spin: 6 });
      if (!felled(b.type, sum) || ruins <= 0) return false;
      ruins--;
      still(b);
      drop(b);
      realm.emit(b.cx, 0.3, b.cz, { n: realm.reduced ? 8 : 46, color: ['#b7a88f', '#8f877b', '#cdbfa4'], spread: b.size * 0.55, v: 1.7, vy: [0.3, 1.5], size: 0.12, life: [0.9, 2], grav: 0.2, grow: 1.5, drag: 1.4 });
      realm.emit(b.cx, height * 0.5, b.cz, { n: realm.reduced ? 5 : 18, color: [b.clan.roofs[0], '#7d5a3e', '#8f8a80'], spread: b.size * 0.4, v: 2.4, vy: [2, 4.6], size: 0.11, life: [0.8, 1.4], grav: 8, spin: 8 });
      realm.shake(0.16);
      stage.sfx('impact', 0.8);
      const within = realm.meeples.filter((m) => m.inside === b);
      realm.raze(b, how, by);
      for (const m of within) harm(m, { x: b.cx, z: b.cz }, how, BURIED);
      return true;
    },
    rout(x, z, radius) {
      const from = { x, z };
      for (const m of [...realm.meeples]) {
        if (!outdoors(m) || !BUSY.has(m.busy) || Math.hypot(m.x - x, m.z - z) > radius || m.doing.startsWith('Making a dignified') || m.doing.startsWith('Throwing')) continue;
        strike(m, flee(realm, m, from, name));
      }
    },
    sweep(x, z, radius, how, peril) {
      const lost: Meeple[] = [], from = { x, z };
      for (const m of [...realm.meeples]) {
        if (!outdoors(m) || Math.hypot(m.x - x, m.z - z) > radius || m.act === 'lie') continue;
        if (harm(m, from, how, peril)) lost.push(m);
      }
      return lost;
    },
    rally(body, dt) {
      muster -= dt;
      if (muster > 0) return;
      muster = MUSTER;
      const brave = realm.meeples.filter((m) => m.clan === against && m.doing === `Throwing rocks at ${name}`).length;
      if (brave >= COURAGE) return;
      const near = realm.meeples
        .filter((m) => m.clan === against && m.age >= 1 && !m.inside && !m.riding && (m.busy === 'idle' || m.busy === 'work') && Math.hypot(m.x - body.x, m.z - body.z) < EARSHOT)
        .sort((a, b) => Math.hypot(a.x - body.x, a.z - body.z) - Math.hypot(b.x - body.x, b.z - body.z));
      for (const m of near.slice(0, 2)) strike(m, defy(realm, m, body, name));
    },
    update(dt) {
      for (const [b, left] of shaken) {
        const now = left - dt * 1.7;
        if (now <= 0 || b.scrapped) {
          still(b);
          continue;
        }
        shaken.set(b, now);
        const worn = (taken.get(b) ?? 0) / blowsToFell(b.type);
        b.g.rotation.z = Math.sin(now * 38) * 0.05 * now * (0.6 + worn);
        b.g.rotation.x = Math.cos(now * 31) * 0.035 * now * (0.6 + worn);
      }
      for (let k = targets.length - 1; k >= 0; k--) if (targets[k].scrapped) targets.splice(k, 1);
    },
    close() {
      for (const b of [...shaken.keys()]) still(b);
    },
  };

  function drop(b: Building): void {
    const at = targets.indexOf(b);
    if (at >= 0) targets.splice(at, 1);
    shaken.delete(b);
  }
}
