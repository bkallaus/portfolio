import { type Blow, type Condition, condition, mend, raise, salvage, smoulder, strike, type Structure } from '../clans/ruin.ts';
import type { Building, Clan, Fate, Meeple, Point, Routine } from '../realm.ts';
import { type Field, gap, spareHands, type Task } from './field.ts';
import { DUST, SMOKE } from './puffs.ts';
import type { Heap } from './rubble.ts';
import { createScar, type Scar } from './scars.ts';
import { bearersWanted, DOUSE, harmShown, LEAP, leapChance } from './wildfire.ts';

export type Ruin = {
  b: Building;
  structure: Structure;
  scar: Scar | null;
  done: boolean;
  tent: boolean;
  by: Clan | string | null;
  struck: number;
  helpers: number;
  ember: number;
  smoke: number;
};

export type Town = {
  of(b: Building): Ruin;
  strike(b: Building, how: Blow, strength: number, by: Clan | string | null): Condition;
  quench(x: number, z: number, radius: number): void;
  razed(b: Building, how: Fate, by: Clan | string | undefined): boolean;
  blazes(clan: Clan): number;
  readonly burning: readonly Ruin[];
  sim(dt: number): void;
  update(dt: number, now: number): void;
};

type Husk = { b: Building; scar: Scar | null; age: number; tilt: number; turn: number; tall: number };

const FATES: Record<Blow, Fate> = { torch: 'fire', axe: 'crushed', ram: 'crushed', golem: 'crushed', dragon: 'fire', meteor: 'fire', bones: 'bones' };
const COLLAPSE = 1.15;
const TRAPPED = 0.14;
const SALVAGE_AFTER = 40;
const CALM = 12;

export function createTown(field: Field): Town {
  const { realm } = field;
  const ruins = new Map<Building, Ruin>();
  const hurt = new Set<Ruin>();
  const burning: Ruin[] = [];
  const husks: Husk[] = [];
  const shores = new Map<Clan, Point | null>();
  let survey = 0;
  let spread = 1;
  let duties = 0;
  let fated: Fate = 'fire';

  const of = (b: Building): Ruin => {
    let ruin = ruins.get(b);
    if (!ruin) {
      ruin = { b, structure: raise(b.type, b.tent), scar: null, done: b.done, tent: !!b.tent, by: null, struck: -99, helpers: 0, ember: 0, smoke: 0 };
      ruins.set(b, ruin);
    }
    return ruin;
  };

  function fall(ruin: Ruin): void {
    const { b } = ruin;
    const trapped = realm.meeples.filter((m) => m.inside === b);
    hurt.delete(ruin);
    realm.raze(b, fated, ruin.by ?? undefined);
    for (const m of trapped) if (realm.chance(TRAPPED)) realm.slay(m, fated === 'fire' ? 'fire' : 'crushed', typeof ruin.by === 'string' ? ruin.by : ruin.by?.name);
  }

  function evacuate(b: Building): void {
    for (const m of realm.meeples) {
      if (m.inside !== b || field.roster.all.get(m)?.enlisted) continue;
      realm.within(m.clan, () => {
        realm.claim(m, scramble(m));
        m.co.next(0);
      });
    }
  }

  function* scramble(m: Meeple): Task {
    m.busy = 'flee';
    m.doing = 'Running out, mostly on fire';
    yield* realm.goOut(m);
    realm.emote(m, 'exclaim', 1.5);
    const away = realm.nearestReached(realm.tI(m.x + realm.rr(-4, 4)), realm.tJ(m.z + realm.rr(-4, 4)));
    if (away) yield* realm.walkTo(m, away[0], away[1]);
    yield* realm.wait(2);
  }

  function hit(b: Building, how: Blow, strength: number, by: Clan | string | null): Condition {
    if (b.scrapped) return 'rubble';
    const ruin = of(b);
    const lit = ruin.structure.fire > 0;
    ruin.by = by ?? ruin.by;
    ruin.struck = realm.clock;
    ruin.done = b.done;
    if (!b.done) ruin.structure.hp = Math.min(ruin.structure.hp, ruin.structure.full * 0.35);
    const state = strike(ruin.structure, how, strength);
    hurt.add(ruin);
    fated = FATES[how];
    if (state === 'rubble') fall(ruin);
    else if (!lit && ruin.structure.fire > 0) evacuate(b);
    return state;
  }

  function leap(ruin: Ruin): void {
    const { b } = ruin;
    for (const other of realm.buildings) {
      if (other === b || other.scrapped || !other.done) continue;
      const away = Math.max(0, gap({ x: b.cx, z: b.cz }, { x: other.cx, z: other.cz }) - (b.size + other.size) / 2);
      if (away >= LEAP) continue;
      const next = of(other);
      if (next.structure.fire > 0 || !realm.chance(leapChance(away, next.structure.fabric, realm.weather.kind === 'rain' ? realm.weather.wet : 0, Math.min(1.4, ruin.structure.fire / 9), 1))) continue;
      hit(other, 'torch', 0.4, ruin.by);
    }
  }

  function waterNear(clan: Clan, at: Point): Point | null {
    let best: Point | null = null;
    let least = Infinity;
    const offer = (spot: Point) => {
      if (gap(spot, at) < least) {
        least = gap(spot, at);
        best = spot;
      }
    };
    for (const b of realm.buildings) if (b.clan === clan && b.done && (b.type === 'well' || b.type === 'fountain')) offer({ x: b.cx, z: b.cz });
    if (!shores.has(clan)) shores.set(clan, shoreOf(field.hearth(clan)));
    const shore = shores.get(clan);
    if (shore) offer(shore);
    return best;
  }

  function shoreOf(from: Point): Point | null {
    let best: Point | null = null;
    let least = Infinity;
    for (let j = 0; j < realm.N; j++)
      for (let i = 0; i < realm.N; i++) {
        const x = realm.wx(i);
        const z = realm.wz(j);
        const away = Math.hypot(x - from.x, z - from.z);
        if (away < least && realm.isWater(x, z) && !realm.passable(i, j) && (realm.passable(i + 1, j) || realm.passable(i - 1, j) || realm.passable(i, j + 1) || realm.passable(i, j - 1))) {
          least = away;
          best = { x, z };
        }
      }
    return best;
  }

  function* carryWater(m: Meeple, ruin: Ruin, water: Point): Routine {
    const stride = m.speed;
    ruin.helpers++;
    try {
      m.busy = 'fire';
      m.doing = 'Running with a bucket';
      m.speed = stride * 1.25;
      yield* realm.goOut(m);
      for (let trip = 0; trip < 7 && ruin.structure.fire > 0 && !ruin.b.scrapped; trip++) {
        if (!(yield* realm.walkNear(m, realm.tI(water.x), realm.tJ(water.z)))) return;
        realm.faceTo(m, water.x, water.z);
        yield* realm.doAct(m, 'crouch', 0.6);
        realm.setCarry(m, 'bucket');
        if (!(yield* realm.walkNear(m, ruin.b.i0, ruin.b.j0, ruin.b.size))) return;
        realm.faceTo(m, ruin.b.cx, ruin.b.cz);
        realm.setCarry(m, null);
        m.throwT = 0.45;
        yield* realm.wait(0.25);
        const dx = ruin.b.cx - m.x;
        const dz = ruin.b.cz - m.z;
        realm.emit(m.x, 0.55, m.z, { n: 9, color: ['#8cc9f2', '#cfeaf8', '#5aa0d0'], v: 0.35, vx: dx * 1.6, vz: dz * 1.6, vy: [1.4, 2.4], size: 0.055, life: [0.4, 0.7], grav: 6 });
        ruin.structure.fire = Math.max(0, ruin.structure.fire - DOUSE);
        field.puffs.blow(ruin.b.cx + realm.rr(-0.3, 0.3), 0.6, ruin.b.cz, { ...SMOKE, tint: '#cfd2d0', life: 1.6 });
        yield* realm.wait(0.35);
      }
    } finally {
      ruin.helpers--;
      m.speed = stride;
      realm.setCarry(m, null);
    }
  }

  function* patch(m: Meeple, ruin: Ruin): Routine {
    ruin.helpers++;
    try {
      m.busy = 'work';
      m.doing = `Mending the ${ruin.b.T.label}, and muttering`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkNear(m, ruin.b.i0, ruin.b.j0, ruin.b.size))) return;
      realm.faceTo(m, ruin.b.cx, ruin.b.cz);
      realm.setTool(m, 'hammer');
      while (!ruin.b.scrapped && ruin.structure.hp < ruin.structure.full && !field.threatened(m, m.clan, CALM)) {
        const { stock } = realm;
        if (realm.chance(0.3) && stock.wood > 0) {
          stock.wood--;
          realm.updPile();
        }
        yield* realm.doAct(m, 'hammer', 2, () => {
          mend(ruin.structure, 1);
          if (realm.chance(0.4)) realm.emit(ruin.b.cx, 0.3, ruin.b.cz, { n: 2, color: ['#c9a26a', '#8a5a2e'], v: 0.7, vy: [0.6, 1.2], size: 0.04, life: [0.3, 0.5] });
        });
      }
      realm.emote(m, 'hammer', 1.4);
    } finally {
      ruin.helpers--;
      realm.setTool(m, null);
    }
  }

  function* sift(m: Meeple, heap: Heap): Routine {
    heap.taken = true;
    try {
      m.busy = 'work';
      m.doing = 'Sifting what is left';
      yield* realm.goOut(m);
      if (!(yield* realm.walkTo(m, heap.i0, heap.j0))) return;
      realm.setTool(m, 'rake');
      while (heap.left > 0.05 && field.rubble.heaps.includes(heap)) {
        yield* realm.doAct(m, 'hoe', 1.6);
        field.rubble.shrink(heap, heap.left - 0.25 / heap.size);
        realm.emit(m.x, 0.1, m.z, { n: 4, color: ['#4d3a2e', '#8d8780'], v: 0.6, vy: [0.5, 1.2], size: 0.05, life: [0.3, 0.6] });
      }
      const goods = salvage(heap.cost);
      field.rubble.clear(heap);
      realm.stock.wood += goods.wood;
      realm.stock.stone += goods.stone;
      realm.updPile();
      realm.emote(m, goods.stone > goods.wood ? 'stone' : 'wood', 1.4);
    } finally {
      heap.taken = false;
      realm.setTool(m, null);
    }
  }

  const engage = (m: Meeple, routine: Routine) =>
    realm.within(m.clan, () => {
      realm.claim(m, routine);
      m.co.next(0);
    });

  function hand(clan: Clan): void {
    for (const ruin of hurt) {
      if (ruin.b.clan !== clan || ruin.b.scrapped) continue;
      const at = { x: ruin.b.cx, z: ruin.b.cz };
      if (ruin.structure.fire > 0) {
        if (field.threatened(at, clan, 3)) continue;
        const water = waterNear(clan, at);
        if (!water) continue;
        for (const m of spareHands(field, clan, at, bearersWanted(ruin.structure.fire, gap(water, at)) - ruin.helpers, true)) engage(m, carryWater(m, ruin, water));
      } else if (ruin.b.done && realm.clock - ruin.struck > 14 && !ruin.helpers && !field.threatened(at, clan, CALM)) {
        for (const m of spareHands(field, clan, at, 1)) engage(m, patch(m, ruin));
      }
    }
    if (field.threatened(field.hearth(clan), clan, CALM)) return;
    const heap = field.rubble.heaps.find((found) => !found.taken && found.age > SALVAGE_AFTER && realm.turfAt(found.i0, found.j0) === clan.id);
    if (heap && realm.phase() === 'work') for (const m of spareHands(field, clan, heap, 1)) engage(m, sift(m, heap));
  }

  function look(): void {
    for (const [b, ruin] of ruins) {
      if (b.scrapped) {
        ruins.delete(b);
        hurt.delete(ruin);
        ruin.scar?.dispose();
      } else if (ruin.tent !== !!b.tent) {
        const share = ruin.structure.hp / ruin.structure.full;
        ruin.scar?.dispose();
        ruin.scar = null;
        ruin.tent = !!b.tent;
        ruin.structure = raise(b.type, b.tent);
        ruin.structure.hp *= share;
      }
    }
    for (const b of realm.buildings) of(b).done = b.done;
    for (let k = field.rubble.heaps.length - 1; k >= 0; k--) {
      const heap = field.rubble.heaps[k];
      const built = realm.buildings.some((b) => Math.abs(b.cx - heap.x) < (b.size + heap.size) / 2 && Math.abs(b.cz - heap.z) < (b.size + heap.size) / 2);
      if (built) field.rubble.clear(heap);
    }
  }

  function burn(ruin: Ruin, dt: number): void {
    const { b, structure } = ruin;
    const heat = Math.min(1, structure.fire / 7);
    const tall = b.roofTop ?? 1;
    const spots = b.size === 2 ? 9 : 5;
    const reach = b.size * 0.36;
    for (let k = 0; k < spots; k++) {
      const a = realm.hash(b.id, k, 901) * 6.28;
      const out = Math.sqrt(realm.hash(b.id, k, 902)) * reach;
      const y = b.type === 'field' ? 0.04 : tall * (0.12 + realm.hash(b.id, k, 903) * 0.6);
      field.flames.lick(b.cx + Math.cos(a) * out, y, b.cz + Math.sin(a) * out, (0.36 + realm.hash(b.id, k, 904) * 0.42) * (0.45 + heat * 0.6) * (b.size === 2 ? 1.2 : 1), b.id * 1.7 + k);
    }
    const dusk = 0.3 + realm.nightF * 0.7;
    field.flames.shine(b.cx, tall * 0.55, b.cz, (1.8 + b.size * 1.5) * (0.8 + heat * 0.4), 0.42 * dusk * heat);
    field.flames.pool(b.cx, b.cz, 3.4 + b.size * 2.6, 0.62 * realm.nightF * heat);
    ruin.smoke -= dt;
    if (ruin.smoke > 0) return;
    ruin.smoke = realm.reduced ? 0.7 : 0.17 / b.size;
    field.puffs.blow(b.cx + realm.rr(-0.3, 0.3) * b.size, tall * 0.8, b.cz + realm.rr(-0.3, 0.3) * b.size, SMOKE);
    if (realm.chance(0.6)) realm.emit(b.cx, tall * 0.6, b.cz, { n: 2, color: ['#ff9a40', '#ffd772', '#e0643e'], v: 0.4, vy: [0.9, 2.1], size: 0.035, life: [0.7, 1.5], grav: -0.5, glow: true, fall: true, drag: 0.6, spread: 0.3 * b.size });
  }

  function settle(husk: Husk, dt: number): boolean {
    husk.age += dt;
    const share = Math.min(1, husk.age / COLLAPSE);
    const { g } = husk.b;
    const drop = share * share;
    g.position.y = -drop * husk.tall * 0.42;
    g.scale.set(1 + drop * 0.12, 1 - drop * 0.72, 1 + drop * 0.12);
    g.rotation.x = husk.tilt * drop * 0.22;
    g.rotation.z = Math.sin(husk.age * 34) * 0.02 * (1 - share) + husk.turn * drop * 0.22;
    husk.scar?.show(0.72 + drop * 0.5, 1 - share);
    if (realm.chance(dt * 26)) field.puffs.blow(husk.b.cx + realm.rr(-0.5, 0.5) * husk.b.size, 0.15, husk.b.cz + realm.rr(-0.5, 0.5) * husk.b.size, DUST);
    if (share < 1) return false;
    realm.scene.remove(g);
    husk.scar?.dispose();
    g.traverse((part) => {
      if (part.userData.baked) (part as import('three').Mesh).geometry.dispose();
    });
    for (let k = 0; k < 5 * husk.b.size; k++) field.puffs.blow(husk.b.cx + realm.rr(-0.5, 0.5) * husk.b.size, 0.15, husk.b.cz + realm.rr(-0.5, 0.5) * husk.b.size, DUST);
    return true;
  }

  return {
    of,
    burning,
    strike: hit,
    quench(x, z, radius) {
      for (const ruin of hurt) if (Math.hypot(ruin.b.cx - x, ruin.b.cz - z) <= radius) ruin.structure.fire = 0;
    },
    blazes: (clan) => burning.reduce((sum, ruin) => sum + (ruin.b.clan === clan ? 1 : 0), 0),
    razed(b, how) {
      const ruin = ruins.get(b);
      ruins.delete(b);
      if (ruin) hurt.delete(ruin);
      if (ruin ? !ruin.done : !b.T) {
        ruin?.scar?.dispose();
        return false;
      }
      const scar = ruin?.scar ?? createScar(realm, b);
      b.g.userData.bld = null;
      realm.scene.add(b.g);
      husks.push({ b, scar, age: 0, tilt: realm.rr(-1, 1), turn: realm.rr(-1, 1), tall: b.roofTop ?? 1 });
      const heap = field.rubble.spill(b, ruin?.structure.fabric ?? 'timber');
      heap.smoke = how === 'fire' ? 24 : 6;
      field.sfx('rumble', b.size === 2 ? 0.8 : 0.45);
      realm.shake(b.size === 2 ? 0.1 : 0.04);
      return true;
    },
    sim(dt) {
      survey -= dt;
      if (survey <= 0) {
        survey = 1;
        look();
      }
      const rain = realm.weather.kind === 'rain' ? realm.weather.wet : realm.weather.kind === 'snow' ? realm.weather.wet * 0.3 : 0;
      burning.length = 0;
      for (const ruin of hurt) {
        if (ruin.structure.fire <= 0) continue;
        fated = 'fire';
        if (smoulder(ruin.structure, dt, rain) === 'rubble') fall(ruin);
        else if (ruin.structure.fire > 0) burning.push(ruin);
      }
      spread -= dt;
      if (spread <= 0) {
        spread = 1;
        for (let k = burning.length - 1; k >= 0; k--) leap(burning[k]);
      }
      duties -= dt;
      if (duties <= 0) {
        duties = 1.4;
        for (const clan of realm.clans) if (!clan.fallen) hand(clan);
      }
      for (const heap of field.rubble.heaps) heap.age += dt;
    },
    update(dt, now) {
      for (const ruin of hurt) {
        const { b, structure } = ruin;
        ruin.ember += ((structure.fire > 0 ? 1 : 0) - ruin.ember) * Math.min(1, dt * 2);
        const harm = harmShown(structure.hp, structure.full);
        if (condition(structure) === 'sound' && harm === 0 && ruin.ember < 0.05) {
          ruin.scar?.heal();
          if (structure.hp >= structure.full) hurt.delete(ruin);
          continue;
        }
        if (harm > 0 && b.type !== 'field') {
          ruin.scar ??= createScar(realm, b);
          ruin.scar.show(harm, ruin.ember * (0.8 + Math.sin(now / 130 + b.id) * 0.2));
        }
        if (structure.fire > 0) burn(ruin, dt);
      }
      for (let k = husks.length - 1; k >= 0; k--) if (settle(husks[k], dt)) husks.splice(k, 1);
      for (const heap of field.rubble.heaps) {
        if (heap.smoke <= 0) continue;
        heap.smoke -= dt;
        if (realm.chance(dt * 2.2)) field.puffs.blow(heap.x + realm.rr(-0.3, 0.3) * heap.size, 0.2, heap.z + realm.rr(-0.3, 0.3) * heap.size, SMOKE);
        if (heap.smoke > 12) field.flames.lick(heap.x + 0.12, 0.03, heap.z - 0.1, 0.2 + (heap.smoke - 12) * 0.015, heap.x);
      }
    },
  };
}
