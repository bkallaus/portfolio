import type { CreationKind, Toll } from '../clans/creations.ts';
import type { Clan, Meeple, Point, Realm, Routine } from '../realm.ts';
import { BLOCK, type Chore, SHARDS, SHIFT, spareStone } from './pacing.ts';
import type { Plot } from './siting.ts';

export type Yard = {
  clan: Clan;
  kind: CreationKind;
  plot: Plot;
  at: Point;
  pit: Plot | null;
  coming: Toll;
  crew: Set<Meeple>;
  dragging: Set<Meeple>;
  bearing: Set<Meeple>;
  barren: Map<object, number>;
  give(gift: Partial<Toll>): Toll;
};

type Task = { act: string; tool: string | null; doing: string };

const TASKS: Record<CreationKind, readonly Task[]> = {
  golem: [
    { act: 'hammer', tool: 'hammer', doing: 'Tapping a very large toe into shape' },
    { act: 'crank', tool: null, doing: 'Winding the crane' },
    { act: 'pave', tool: 'hammer', doing: 'Mortaring the hill' },
    { act: 'plant', tool: null, doing: 'Pressing moss into the joints' },
  ],
  dragon: [
    { act: 'count', tool: null, doing: 'Praying to something in the water' },
    { act: 'tell', tool: null, doing: 'Chanting at the lake' },
    { act: 'hammer', tool: 'hammer', doing: 'Cutting runes nobody can read' },
    { act: 'dance', tool: null, doing: 'Walking the dragon ring, backwards' },
  ],
  champions: [
    { act: 'hammer', tool: 'hammer', doing: 'Beating gold for the Oath' },
    { act: 'count', tool: null, doing: 'Praying to an empty helmet' },
    { act: 'tell', tool: null, doing: 'Reading the Oath aloud, all of it' },
    { act: 'stretch', tool: null, doing: 'Polishing armour three sizes too big' },
  ],
  bonehost: [
    { act: 'hoe', tool: 'hoe', doing: 'Digging, and not saying why' },
    { act: 'crouch', tool: null, doing: 'Listening at the trench' },
    { act: 'mine', tool: 'pick', doing: 'Digging toward the tapping' },
    { act: 'tell', tool: null, doing: 'Whispering down the hole' },
  ],
};

const CUT = 5, PROSPECT = 5, EVERY = 90, FOREIGN = 9;
const CHIPS = ['#a29c90', '#7b766d', '#c3bba9'], SHARD_LIGHT = ['#9ff0ff', '#d3b0ff', '#ffb6dc'];

export function yardWithRoom(realm: Realm, yard: Yard, m: Meeple): Routine {
  return realm.walkNear(m, yard.plot.i - 1, yard.plot.j - 1, 3);
}

function pickVein(realm: Realm, yard: Yard): Realm['veins'][number] | null {
  const { hearth, clock } = realm, others = realm.clans.filter((clan) => clan !== yard.clan && !clan.fallen);
  const near = realm.veins
    .filter((vein) => (yard.barren.get(vein) ?? 0) < clock && !others.some((clan) => Math.hypot(clan.i - vein.i, clan.j - vein.j) < FOREIGN))
    .sort((a, b) => Math.hypot(a.x - hearth.x, a.z - hearth.z) - Math.hypot(b.x - hearth.x, b.z - hearth.z));
  return near.length ? realm.pick(near.slice(0, 2)) : null;
}

export function* toil(realm: Realm, m: Meeple, yard: Yard, chore: Chore): Routine {
  const { coming, clan } = yard, pledge = { stone: 0, crystal: 0, labour: 0 };
  let stone = 0, crystal = 0;
  if (chore === 'quarry') pledge.stone = BLOCK;
  else if (chore === 'haulStone') pledge.stone = 2;
  else if (chore === 'labour') pledge.labour = SHIFT;
  else pledge.crystal = SHARDS;
  for (const part of ['stone', 'crystal', 'labour'] as const) coming[part] += pledge[part];
  yard.crew.add(m);
  const chips = (x: number, z: number, color: string[], glow: boolean) => realm.emit(x, 0.35, z, { n: 3, color, v: 1, vy: [0.8, 1.9], size: 0.05, life: [0.3, 0.7], glow });
  const carryHome = function* (): Routine {
    if (!(yield* yardWithRoom(realm, yard, m))) return false;
    realm.faceTo(m, yard.at.x, yard.at.z);
    const used = yard.give({ stone, crystal });
    stone -= used.stone;
    crystal -= used.crystal;
    m.hop = 0.3;
    yard.dragging.delete(m);
    yard.bearing.delete(m);
    realm.setCarry(m, null);
    chips(m.x + (yard.at.x - m.x) * 0.4, m.z + (yard.at.z - m.z) * 0.4, used.crystal ? SHARD_LIGHT : CHIPS, used.crystal > 0);
    yield* realm.wait(0.4);
    return true;
  };

  try {
    realm.setTool(m, null);
    realm.setCarry(m, null);
    yield* realm.goOut(m);
    m.busy = 'work';
    if (chore === 'quarry') {
      m.doing = 'Cutting stone for the great work';
      const { pit } = yard, face = pit ?? yard.plot;
      if (!(yield* realm.walkNear(m, pit ? pit.i : face.i - 1, pit ? pit.j : face.j - 1, pit ? 1 : 3))) return;
      const x = realm.wx(face.i), z = realm.wz(face.j);
      realm.faceTo(m, x, z);
      realm.setTool(m, 'pick');
      yield* realm.doAct(m, 'mine', CUT, () => chips(realm.lerp(m.x, x, 0.5), realm.lerp(m.z, z, 0.5), CHIPS, false));
      realm.setTool(m, null);
      stone = BLOCK;
      m.tally.stone++;
      m.doing = 'Dragging a block the size of a pony';
      yard.dragging.add(m);
      yield* carryHome();
    } else if (chore === 'haulStone') {
      m.doing = 'Hauling stone to the great work';
      if (!(yield* realm.walkNear(m, realm.pile.i, realm.pile.j))) return;
      realm.faceTo(m, realm.pile.x, realm.pile.z);
      yield* realm.wait(0.3);
      stone = Math.min(2, spareStone(realm.stock.stone, 0));
      if (!stone) return;
      realm.stock.stone -= stone;
      realm.updPile();
      realm.setCarry(m, 'stone');
      yield* carryHome();
    } else if (chore === 'prospect') {
      m.doing = 'Prospecting for crystal';
      const vein = pickVein(realm, yard);
      if (!vein || !(yield* realm.walkNear(m, vein.i, vein.j))) {
        if (vein) yard.barren.set(vein, realm.clock + EVERY);
        return;
      }
      realm.faceTo(m, vein.x, vein.z);
      realm.setTool(m, 'pick');
      yield* realm.doAct(m, 'mine', PROSPECT, () => chips(realm.lerp(m.x, vein.x, 0.6), realm.lerp(m.z, vein.z, 0.6), SHARD_LIGHT, true));
      realm.setTool(m, null);
      realm.setCarry(m, 'crystal');
      yard.bearing.add(m);
      m.doing = 'Carrying glowing crystal home, very carefully';
      if (!(yield* realm.walkNear(m, realm.pile.i, realm.pile.j))) return;
      realm.stock.crystal += SHARDS;
      m.hop = 0.3;
      realm.emit(realm.pile.x, 0.3, realm.pile.z, { n: 6, color: SHARD_LIGHT, v: 0.5, vy: [0.6, 1.4], size: 0.05, life: [0.4, 0.9], glow: true });
    } else if (chore === 'haulCrystal') {
      m.doing = 'Taking crystal to the great work';
      if (!(yield* realm.walkNear(m, realm.pile.i, realm.pile.j))) return;
      realm.faceTo(m, realm.pile.x, realm.pile.z);
      yield* realm.wait(0.3);
      crystal = Math.min(SHARDS, realm.stock.crystal);
      if (!crystal) return;
      realm.stock.crystal -= crystal;
      realm.setCarry(m, 'crystal');
      yard.bearing.add(m);
      yield* carryHome();
    } else {
      const task = realm.pick(TASKS[yard.kind]);
      m.doing = task.doing;
      if (!(yield* yardWithRoom(realm, yard, m))) return;
      const { plot } = yard, side = realm.ri(0, 3), step = realm.ri(-1, 1), ti = plot.i + (side === 0 ? -2 : side === 1 ? 2 : step), tj = plot.j + (side === 2 ? -2 : side === 3 ? 2 : step);
      if (realm.passable(ti, tj)) yield* realm.walkTo(m, ti, tj);
      realm.faceTo(m, yard.at.x, yard.at.z);
      realm.setTool(m, task.tool);
      if (task.act === 'tell' || task.act === 'count') realm.emote(m, 'star', 1.6);
      yield* realm.doAct(m, task.act, SHIFT, (beat) => {
        if (task.tool && beat % 2) chips(realm.lerp(m.x, yard.at.x, 0.3), realm.lerp(m.z, yard.at.z, 0.3), yard.kind === 'champions' ? ['#ffd98a', '#fff4c8'] : CHIPS, yard.kind === 'champions');
      });
      yard.give({ labour: SHIFT });
      m.tally.build++;
    }
  } finally {
    yard.crew.delete(m);
    yard.dragging.delete(m);
    yard.bearing.delete(m);
    for (const part of ['stone', 'crystal', 'labour'] as const) coming[part] -= pledge[part];
    m.act = null;
    realm.setTool(m, null);
    if (m.carry === 'stone' || m.carry === 'crystal') realm.setCarry(m, null);
    if (stone > 0 || crystal > 0) realm.within(clan, () => {
      realm.stock.stone += Math.floor(stone);
      realm.stock.crystal += Math.floor(crystal);
      realm.updPile();
    });
  }
}
