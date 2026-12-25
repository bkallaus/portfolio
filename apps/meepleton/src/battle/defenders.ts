import type { Meeple, Point, Realm, Routine } from '../realm.ts';
import { assignTargets } from './assign.ts';
import { followTrail, plotTrail } from './trail.ts';
import { unless } from './unless.ts';

export type Combatant = Point & { hp: number; alive: boolean };

export type Field<F extends Combatant> = {
  readonly foes: readonly F[];
  readonly active: boolean;
  errand(foe: F): string;
  engage(foe: F, by: Meeple): void;
  strike(foe: F, damage: number, by: Meeple): boolean;
  riposte(foe: F): number;
  winsExchange(foe: F): boolean;
  loseExchange(m: Meeple, foe: F): Generator<undefined, void, number>;
};

export type Defenders = { sim(dt: number): void };

type Duty<F> = { meeple: Meeple; routine: Routine; foe: F | null };
type Task = Generator<undefined, void, number>;
type Arms = { tool: string; act: string; swing: number };

const ARMS: Partial<Record<Meeple['role'], Arms>> = {
  builder: { tool: 'hammer', act: 'hammer', swing: 0.8 },
  miner: { tool: 'pick', act: 'mine', swing: 0.9 },
  woodcutter: { tool: 'axe', act: 'chop', swing: 0.85 },
};
const TICK = 0.3, SCARE = 3.5, COURAGE = 5, PER_FOE = 2, PARTY = 6, ARM_REACH = 0.62, BLOW_REACH = 1.2, WEARY = 6;
const SHAKEN = new Set(['', 'idle', 'work', 'play', 'chat']), READY = new Set(['', 'idle', 'work']);

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export function createDefenders<F extends Combatant>(realm: Realm, field: Field<F>): Defenders {
  const duties = new Map<Meeple, Duty<F>>(), rested = new WeakMap<Meeple, number>();
  let wait = 0;

  const available = (m: Meeple) =>
    !m.inside && !m.riding && !duties.has(m) && !realm.isWater(m.x, m.z) && (rested.get(m) ?? 0) <= realm.clock && !realm.meeples.some((other) => other.riding === m);
  const threatened = (at: Point, distance: number) => field.foes.some((foe) => foe.alive && gap(foe, at) < distance);

  function* pursue(m: Meeple, foe: F): Generator<undefined, boolean, number> {
    let marks: Point[] = [], leg = 0, stale = 0, spent = 0;
    while (field.active && foe.alive && spent < 14) {
      if (gap(m, foe) < ARM_REACH) return true;
      const dt = yield;
      spent += dt;
      stale -= dt;
      if (stale <= 0 || leg >= marks.length) {
        const plotted = plotTrail(realm, m, foe);
        if (!plotted) return false;
        marks = plotted;
        leg = 0;
        stale = 0.8;
      }
      leg = followTrail(m, marks, leg, m.speed * 1.3 * dt);
      m.moving = true;
    }
    return false;
  }

  function* fight(m: Meeple, foe: F, arms: Arms): Task {
    try {
      m.doing = field.errand(foe);
      realm.emote(m, 'exclaim', 1);
      realm.setCarry(m, null);
      realm.setTool(m, arms.tool);
      while (field.active && foe.alive) {
        if (!(yield* pursue(m, foe))) break;
        field.engage(foe, m);
        realm.faceTo(m, foe.x, foe.z);
        yield* realm.doAct(m, arms.act, arms.swing);
        if (!foe.alive || !field.active) break;
        if (gap(m, foe) > BLOW_REACH) continue;
        if (field.strike(foe, 1, m)) {
          m.hop = 0.3;
          realm.emote(m, 'star', 1.6);
          yield* realm.wait(0.5);
          break;
        }
        yield* realm.wait(field.riposte(foe));
        if (foe.alive && field.winsExchange(foe)) {
          yield* field.loseExchange(m, foe);
          if (!realm.meeples.includes(m)) break;
          m.doing = field.errand(foe);
        }
      }
      if (foe.alive) rested.set(m, realm.clock + WEARY);
    } finally {
      m.act = null;
      realm.setTool(m, null);
    }
  }

  function refuge(m: Meeple): [number, number] | null {
    const foe = field.foes.reduce<F | null>((nearest, other) => (!nearest || gap(other, m) < gap(nearest, m) ? other : nearest), null);
    if (!foe) return null;
    const away = Math.atan2(m.x - foe.x, m.z - foe.z), edge = realm.N - 2;
    return realm.nearestReached(realm.clamp(realm.tI(m.x + Math.sin(away) * 6), 1, edge), realm.clamp(realm.tJ(m.z + Math.cos(away) * 6), 1, edge));
  }

  function* flee(m: Meeple): Task {
    const stride = m.speed;
    try {
      m.speed = stride * 1.35;
      m.doing = m.elder ? 'Leaving at a dignified run' : 'Running home, screaming politely';
      realm.emote(m, 'exclaim', 1.4);
      m.hop = 0.3;
      const { home } = m;
      let hidden = false;
      if (home?.done) hidden = yield* realm.enterB(m, home);
      if (!hidden) {
        const spot = refuge(m);
        if (spot) yield* unless(() => !field.active, realm.walkTo(m, spot[0], spot[1]));
      }
      m.doing = hidden ? 'Hiding under the bed' : 'Being somewhere else';
      while (field.active && threatened(m, 7)) {
        if (realm.chance((yield) * 0.18)) realm.emote(m, 'exclaim', 1.2);
      }
    } finally {
      m.speed = stride;
      m.act = null;
    }
  }

  function enlist(m: Meeple, foe: F | null, routine: Routine): void {
    realm.claim(m, routine);
    duties.set(m, { meeple: m, routine, foe });
  }

  function react(): void {
    for (const { meeple, routine } of duties.values()) {
      if (meeple.co !== routine || !realm.meeples.includes(meeple)) duties.delete(meeple);
    }
    if (!field.active || !field.foes.length) return;
    const brave: Meeple[] = [];
    for (const m of realm.meeples) {
      if (m.age < 1 || m.elder) {
        if (SHAKEN.has(m.busy) && threatened(m, SCARE) && available(m)) enlist(m, null, flee(m));
      } else if (ARMS[m.role] && READY.has(m.busy) && threatened(m, COURAGE) && available(m) && realm.reached(realm.tI(m.x), realm.tJ(m.z))) brave.push(m);
    }
    let fighting = 0;
    for (const duty of duties.values()) if (duty.foe) fighting++;
    const engaged = (foe: F) => {
      let ganged = 0;
      for (const duty of duties.values()) if (duty.foe === foe) ganged++;
      return ganged;
    };
    for (const [m, foe] of assignTargets(brave, field.foes, { reach: COURAGE, perTarget: PER_FOE, limit: PARTY - fighting, engaged })) {
      enlist(m, foe, fight(m, foe, ARMS[m.role]));
    }
  }

  return {
    sim(dt) {
      wait -= dt;
      if (wait > 0) return;
      wait = TICK;
      react();
    },
  };
}
