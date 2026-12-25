import type { Battle, MiracleKind, Raider, Stage } from '../contracts.ts';
import type { Gate, Meeple, Point, Realm } from '../realm.ts';
import { boneKit, type BoneRig } from './boneModels.ts';
import { countWord, leadWord, raidReport } from './chronicle.ts';
import { createDefenders, type Combatant } from './defenders.ts';
import { chooseLoot, type Loot, type LootKind, type Stock } from './loot.ts';
import { CAPTAIN_HP, musterRanks, RAIDER_HP, raidSize, type Rank } from './muster.ts';
import { createRemains, type Ending, type Remains } from './remains.ts';
import { followTrail, plotTrail } from './trail.ts';
import { wrathDamage } from './wrath.ts';

type Errand = 'pantry' | 'grab' | 'gate';

type Bonewalker = Combatant & {
  rank: Rank;
  opponent: Point | null;
  brawl: number;
  swing: number;
  face: number;
  order: number;
  lane: Point;
  errand: Errand;
  marks: Point[];
  leg: number;
  replot: number;
  strayed: number;
  grab: number;
  loot: Loot | null;
  walking: boolean;
  stagger: number;
  age: number;
  gait: number;
  rig: BoneRig;
};

type Raid = { came: number; pending: Rank[]; next: number; age: number; felled: number; stolen: Stock; feats: Map<Meeple, number> };

const PACE = 0.85, SPACING = 0.7, GRAB_TIME = 1.3, STRAY_LIMIT = 8, PATIENCE = 220, GREEN_FOR = 1.5, REPLY = 0.5, ELBOW_ROOM = 0.5, JOSTLE = 0.6;
const NEIGHBOURS: readonly [number, number][] = [[-1, 0], [1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const LOOT_ICON: Record<LootKind, string> = { food: 'wheat', wood: 'wood', stone: 'stone' };
const OPENINGS: readonly ((n: number) => string)[] = [
  (n) => `The gate coughs and turns green. ${leadWord(n)} bone raiders step out. They have brought sacks.`,
  (n) => `The gate opens for ${countWord(n)} bone raiders. They are not here for the view.`,
  (n) => `${leadWord(n)} bone raiders have come about the pantry.`,
];

export function createBattle(realm: Realm, stage: Stage): Battle {
  const walkers: Bonewalker[] = [];
  let raid: Raid | null = null, remains: Remains | null = null;

  const defenders = createDefenders<Bonewalker>(realm, {
    foes: walkers,
    get active() {
      return raid !== null;
    },
    errand: (foe) => (foe.rank === 'captain' ? 'Having words with the raid captain' : 'Defending the pantry'),
    engage(foe, by) {
      foe.opponent = by;
      foe.brawl = 2;
    },
    strike: (foe, damage, by) => (parries(foe) ? false : wound(foe, damage, 'blow', by)),
    riposte(foe) {
      foe.swing = REPLY;
      return REPLY * 0.65;
    },
    winsExchange: (foe) => realm.chance(foe.rank === 'captain' ? 0.55 : 0.4),
    loseExchange,
  });

  function parries(walker: Bonewalker): boolean {
    if (!walker.alive || !realm.chance(walker.rank === 'captain' ? 0.45 : 0.35)) return false;
    stage.sfx('clash', 0.6);
    realm.emit(walker.x + Math.sin(walker.face) * 0.25, 0.4, walker.z + Math.cos(walker.face) * 0.25, { n: realm.reduced ? 2 : 4, color: ['#ffffff', '#a9adb8'], v: 1.2, vy: [0.6, 1.6], size: 0.04, life: [0.15, 0.3], glow: true, spread: 0.05 });
    return true;
  }

  function* loseExchange(m: Meeple, foe: Point): Generator<undefined, void, number> {
    const away = Math.atan2(m.x - foe.x, m.z - foe.z);
    m.doing = 'Reconsidering, horizontally';
    stage.sfx('clash', 0.5);
    realm.emote(m, 'exclaim', 1);
    realm.emit(m.x, 0.3, m.z, { n: realm.reduced ? 2 : 6, color: ['#ffe066', '#ffffff'], v: 0.9, vy: [0.8, 1.6], size: 0.05, life: [0.3, 0.6], glow: true });
    for (let slid = 0; slid < 0.4; ) {
      const step = Math.min(0.4 - slid, (yield) * 2.6), x = m.x + Math.sin(away) * step, z = m.z + Math.cos(away) * step;
      if (!realm.passable(realm.tI(x), realm.tJ(z))) break;
      m.x = x;
      m.z = z;
      slid += step + 0.001;
    }
    yield* realm.doAct(m, 'lie', 1.5);
    m.hop = 0.3;
  }

  function pantryDoors(): Point[] {
    const { pile } = realm;
    return NEIGHBOURS.map(([di, dj]) => [pile.i + di, pile.j + dj] as const)
      .filter(([i, j]) => realm.passable(i, j) && realm.reached(i, j))
      .map(([i, j]) => ({ x: realm.wx(i), z: realm.wz(j) }));
  }

  function plot(walker: Bonewalker, gate: Gate): boolean {
    walker.leg = 0;
    walker.replot = 0.6;
    if (walker.errand === 'gate') {
      const home = plotTrail(realm, walker, gate, walker.lane);
      walker.marks = home ? [...home, { x: gate.x - gate.dx * 0.22, z: gate.z - gate.dz * 0.22 }] : [];
      return home !== null;
    }
    const doors = pantryDoors();
    for (let k = 0; k < doors.length; k++) {
      const trail = plotTrail(realm, walker, doors[(walker.order + k) % doors.length], walker.lane);
      if (trail) {
        walker.marks = trail;
        return true;
      }
    }
    walker.marks = [];
    return false;
  }

  const inward = (at: Point, gate: Gate) => (at.x - gate.x) * gate.dx + (at.z - gate.z) * gate.dz;

  function stepOut(rank: Rank, order: number, gate: Gate): void {
    const rig = boneKit(realm).raise(rank), hp = rank === 'captain' ? CAPTAIN_HP : RAIDER_HP, side = realm.rr(-0.3, 0.3);
    const walker: Bonewalker = {
      x: gate.x - gate.dx * 0.12 + gate.dz * side, z: gate.z - gate.dz * 0.12 + gate.dx * side,
      hp, alive: true, rank, opponent: null, brawl: 0, swing: 0, face: Math.atan2(gate.dx, gate.dz), order,
      lane: { x: realm.rr(-0.18, 0.18), z: realm.rr(-0.18, 0.18) },
      errand: 'pantry', marks: [], leg: 0, replot: 0, strayed: 0, grab: 0, loot: null, walking: true, stagger: 0, age: 0, gait: realm.rr(0, 6), rig,
    };
    plot(walker, gate);
    rig.root.rotation.y = walker.face;
    pose(walker, 0, gate);
    realm.scene.add(rig.root);
    walkers.push(walker);
    gate.flare = Math.max(gate.flare, 0.6);
    realm.emit(walker.x + gate.dx * 0.2, 0.4, walker.z + gate.dz * 0.2, { n: realm.reduced ? 4 : 12, color: ['#7dff5a', '#d0ffb0', '#2f5040'], v: 0.5, vx: gate.dx * 0.8, vz: gate.dz * 0.8, vy: [0.4, 1.4], size: 0.07, life: [0.5, 1], grav: 0.8, glow: true, sy: 0.4 });
    stage.sfx('step', rank === 'captain' ? 1 : 0.5);
  }

  function removeAt(walker: Bonewalker): void {
    walker.alive = false;
    const at = walkers.indexOf(walker);
    if (at >= 0) walkers.splice(at, 1);
  }

  function dropSack(walker: Bonewalker): void {
    const { loot } = walker;
    if (!loot) return;
    walker.loot = null;
    realm.stock[loot.kind] += loot.amount;
    realm.updPile();
    realm.worldEmote(walker.x, 0.5, walker.z, LOOT_ICON[loot.kind], 2);
  }

  function fell(walker: Bonewalker, how: Ending, by: Meeple | null): void {
    removeAt(walker);
    dropSack(walker);
    remains?.bury(walker.rig, how);
    stage.sfx('bones', walker.rank === 'captain' ? 1 : 0.7);
    realm.worldEmote(walker.x, 0.8, walker.z, 'star', 1.6);
    if (!raid) return;
    raid.felled++;
    if (by) raid.feats.set(by, (raid.feats.get(by) ?? 0) + 1);
  }

  function wound(walker: Bonewalker, damage: number, how: Ending, by: Meeple | null): boolean {
    if (!walker.alive || damage <= 0) return false;
    walker.hp -= damage;
    walker.stagger = 0.3;
    if (how === 'blow') {
      stage.sfx('clash', 0.7);
      realm.emit(walker.x, 0.42, walker.z, { n: realm.reduced ? 3 : 8, color: ['#fff4b0', '#ffffff', '#ffb040'], v: 1.6, vy: [0.6, 2], size: 0.05, life: [0.15, 0.4], glow: true, spread: 0.08 });
    }
    if (walker.hp > 0) return false;
    fell(walker, how, by);
    return true;
  }

  function grab(walker: Bonewalker): void {
    const { pile, stock } = realm;
    walker.loot = chooseLoot(stock, realm.ri(1, 2));
    walker.errand = 'gate';
    walker.replot = 0;
    walker.marks = [];
    walker.leg = 0;
    if (!walker.loot) {
      realm.worldEmote(walker.x, 0.9, walker.z, 'question', 1.6);
      return;
    }
    stock[walker.loot.kind] -= walker.loot.amount;
    realm.updPile();
    walker.rig.sack.visible = true;
    realm.worldEmote(walker.x, 0.9, walker.z, LOOT_ICON[walker.loot.kind], 1.4);
    realm.emit(pile.x, 0.25, pile.z, { n: realm.reduced ? 3 : 8, color: ['#d9c49a', '#e3c877', '#8a5a2e'], v: 0.8, vy: [0.6, 1.5], size: 0.05, life: [0.3, 0.7] });
  }

  function slipAway(walker: Bonewalker, gate: Gate): void {
    if (raid && walker.loot) raid.stolen[walker.loot.kind] += walker.loot.amount;
    removeAt(walker);
    realm.scene.remove(walker.rig.root);
    gate.flare = Math.max(gate.flare, 0.6);
    realm.emit(gate.x, 0.5, gate.z, { n: realm.reduced ? 3 : 9, color: ['#7dff5a', '#d0ffb0'], v: 0.5, vy: [0.3, 1.1], size: 0.06, life: [0.4, 0.8], grav: 0, glow: true, sy: 0.5 });
  }

  function arrive(walker: Bonewalker, gate: Gate): void {
    if (walker.errand === 'gate') {
      slipAway(walker, gate);
      return;
    }
    walker.errand = 'grab';
    walker.grab = GRAB_TIME;
    walker.face = Math.atan2(realm.pile.x - walker.x, realm.pile.z - walker.z);
  }

  function march(walker: Bonewalker, dt: number, gate: Gate): void {
    walker.replot -= dt;
    const mark = walker.marks[walker.leg];
    const blocked = !mark || (inward(mark, gate) > -0.1 && !realm.passable(realm.tI(mark.x), realm.tJ(mark.z)));
    if (blocked) {
      walker.strayed += dt;
      if (walker.replot <= 0 && plot(walker, gate)) walker.strayed = 0;
      else if (walker.strayed > STRAY_LIMIT) fell(walker, 'blow', null);
      return;
    }
    const lurch = 1 + Math.sin(walker.gait * 2) * 0.55;
    walker.walking = true;
    walker.leg = followTrail(walker, walker.marks, walker.leg, PACE * lurch * dt);
    if (walker.leg >= walker.marks.length) arrive(walker, gate);
  }

  function jostle(walker: Bonewalker, dt: number): void {
    for (const other of walkers) {
      const dx = walker.x - other.x, dz = walker.z - other.z, gap = Math.hypot(dx, dz);
      if (other === walker || gap >= ELBOW_ROOM || gap < 1e-4) continue;
      const push = (JOSTLE * dt * (1 - gap / ELBOW_ROOM)) / gap, x = walker.x + dx * push, z = walker.z + dz * push;
      if (!realm.passable(realm.tI(x), realm.tJ(z))) continue;
      walker.x = x;
      walker.z = z;
    }
  }

  function live(walker: Bonewalker, dt: number, gate: Gate): void {
    walker.walking = false;
    walker.brawl = Math.max(0, walker.brawl - dt);
    walker.swing = Math.max(0, walker.swing - dt);
    walker.stagger = Math.max(0, walker.stagger - dt);
    if (inward(walker, gate) > 0.6) jostle(walker, dt);
    if (walker.brawl > 0 && walker.opponent) {
      walker.face = Math.atan2(walker.opponent.x - walker.x, walker.opponent.z - walker.z);
      return;
    }
    walker.opponent = null;
    if (walker.errand !== 'grab') march(walker, dt, gate);
    else {
      walker.grab -= dt;
      if (walker.grab <= 0) grab(walker);
    }
  }

  function conclude(ended: Raid): void {
    raid = null;
    let hero: { name: string; felled: number } | null = null, champion: Meeple | null = null;
    for (const [m, felled] of ended.feats) {
      if (hero && hero.felled >= felled) continue;
      hero = { name: realm.esc(m.name), felled };
      champion = m;
    }
    const report = raidReport({ came: ended.came, felled: ended.felled, stolen: ended.stolen, hero });
    realm.logEvent(report.log);
    realm.toast(report.kicker, report.toast);
    if (!report.repelled) return;
    let cheering = 0;
    for (const m of realm.meeples) {
      if (m.inside || m.busy === 'sleep' || (m !== champion && cheering >= 8)) continue;
      cheering++;
      m.hop = 0.3;
      realm.emote(m, m === champion ? 'star' : realm.pick(['star', 'heart', 'music', 'smile']), 2);
    }
  }

  function pose(walker: Bonewalker, dt: number, gate: Gate): void {
    const { root, body, cape, arm } = walker.rig, along = inward(walker, gate), across = Math.abs((walker.x - gate.x) * gate.dz) + Math.abs((walker.z - gate.z) * gate.dx);
    const onSteps = across < 1.25, lift = !onSteps || along > 0.62 ? 0 : along > 0.42 ? 0.1 : 0.17;
    walker.age += dt;
    root.position.set(walker.x, realm.lerp(root.position.y, lift, Math.min(1, dt * 14)), walker.z);
    const turn = walker.face - root.rotation.y;
    root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 8);
    const through = walker.errand === 'gate' && onSteps ? realm.clamp((along + 0.25) / 0.5, 0.05, 1) : realm.smooth(realm.clamp(walker.age / 0.45, 0.05, 1));
    root.scale.setScalar(through);
    if (walker.walking) walker.gait += dt * 4.4;
    const step = walker.walking ? Math.sin(walker.gait) : 0, drag = walker.walking ? Math.cos(walker.gait) : 0;
    let lean = 0.13 + (walker.walking ? Math.abs(drag) * 0.12 : Math.sin(walker.age * 2.2) * 0.025), raise = 0.85 + step * 0.22;
    if (walker.errand === 'grab') lean = 0.42 + Math.sin(walker.age * 13) * 0.09;
    if (walker.loot) lean += 0.12;
    if (walker.brawl > 0) raise = -0.25 + Math.sin(walker.age * 5) * 0.12;
    if (walker.swing > 0) {
      const blow = 1 - walker.swing / REPLY;
      raise = blow < 0.55 ? realm.lerp(-0.25, -1.5, blow / 0.55) : realm.lerp(-1.5, 1.7, (blow - 0.55) / 0.45);
      lean += blow < 0.55 ? -0.16 : 0.24;
    }
    if (walker.stagger > 0) lean -= Math.sin((walker.stagger / 0.3) * Math.PI) * 0.5;
    body.rotation.set(lean, drag * 0.14, step * 0.17);
    body.position.set(step * 0.03, Math.max(0, step) * 0.07, 0);
    arm.rotation.set(raise, 0, -0.32);
    cape.rotation.x = 0.16 + Math.abs(step) * 0.22 + Math.sin(walker.age * 3.1) * 0.04;
  }

  return {
    get active() {
      return raid !== null;
    },
    get raiders() {
      return walkers;
    },
    raid(size) {
      const { gate } = realm;
      if (raid || !gate || !pantryDoors().some((door) => plotTrail(realm, gate, door))) return false;
      const came = raidSize(realm.meeples.length, size);
      remains ??= createRemains(realm, boneKit(realm));
      raid = { came, pending: musterRanks(came), next: 1.1, age: 0, felled: 0, stolen: { food: 0, wood: 0, stone: 0 }, feats: new Map() };
      gate.hostile = came * SPACING + 4;
      gate.flare = 1.3;
      stage.sfx('horn');
      stage.sfx('gate');
      realm.shake(0.07);
      realm.logEvent(came === 1 ? 'One bone raider has come through the gate, alone, with a sack and a dream.' : realm.pick(OPENINGS)(came));
      realm.toast('The gate has gone green', came === 1 ? 'A bone raider. Just the one.' : `${leadWord(came)} bone raiders. Mind the pantry.`, true);
      if (realm.touring) realm.cine(5, 5, gate.x + gate.dx * 1.6, gate.z + gate.dz * 1.6);
      return true;
    },
    sim(dt) {
      const { gate } = realm;
      if (!raid || !gate) return;
      raid.age += dt;
      raid.next -= dt;
      gate.hostile = Math.max(gate.hostile, GREEN_FOR);
      if (raid.pending.length && raid.next <= 0) {
        const order = raid.came - raid.pending.length;
        stepOut(raid.pending.shift(), order, gate);
        raid.next = SPACING;
      }
      for (let k = walkers.length - 1; k >= 0; k--) live(walkers[k], dt, gate);
      if (raid.age > PATIENCE) while (walkers.length) fell(walkers[0], 'blow', null);
      defenders.sim(dt);
      if (!raid.pending.length && !walkers.length) conclude(raid);
    },
    update(dt) {
      const { gate } = realm;
      remains?.update(dt);
      if (!walkers.length || !gate) return;
      boneKit(realm).eyeglow.opacity = 0.3 + realm.nightF * 0.5;
      for (const walker of walkers) pose(walker, dt, gate);
    },
    smite(x, z, radius, how: MiracleKind) {
      let destroyed = 0;
      for (const walker of [...walkers]) {
        if (wound(walker, wrathDamage(how, Math.hypot(walker.x - x, walker.z - z), radius), how, null)) destroyed++;
      }
      return destroyed;
    },
    hit(raider: Raider, damage) {
      const walker = walkers.find((other) => other === raider);
      return walker ? wound(walker, damage, 'blow', null) : false;
    },
  };
}
