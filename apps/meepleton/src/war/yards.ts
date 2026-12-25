import type { Building, Clan, Meeple } from '../realm.ts';
import { drilled, enough, wantsArms } from './arsenal.ts';
import type { Field, Task } from './field.ts';
import { CALLING } from './ranks.ts';

export type Yards = {
  has(clan: Clan, type: string): boolean;
  burned(b: Building): void;
  sim(dt: number): void;
};

const LOOK = 1;
const CLASS = 3;
const RESTED = 0.45;
const HURT = 0.7;
const ACTS = { shield: 'slash', axe: 'chop', spear: 'thrust', bow: 'draw' } as const;

export function createYards(field: Field): Yards {
  const { realm, roster } = field;
  const standing = new Map<Clan, Map<string, Building>>();
  const busy = new Map<Building, number>();
  const lesson = new WeakMap<Meeple, number>();
  let look = 0;

  const find = (clan: Clan, type: string) => {
    const b = standing.get(clan)?.get(type);
    return b && !b.scrapped && b.clan === clan ? b : null;
  };
  const adults = (clan: Clan) => realm.meeples.filter((m) => m.clan === clan && m.age >= 1 && !m.elder);
  const count = (b: Building, by: number) => busy.set(b, Math.max(0, (busy.get(b) ?? 0) + by));

  function survey(): void {
    standing.clear();
    for (const b of realm.buildings) {
      if (!b.done || b.outpost || b.scrapped) continue;
      let town = standing.get(b.clan);
      if (!town) {
        town = new Map();
        standing.set(b.clan, town);
      }
      town.set(b.type, b);
    }
  }

  function* drill(m: Meeple, b: Building): Task {
    count(b, 1);
    const rank = b.type === 'range' ? 'bow' : CALLING[m.role] === 'bow' ? 'spear' : CALLING[m.role];
    try {
      m.doing = b.type === 'range' ? `Going to the ${b.T.label}` : `Reporting to the ${b.T.label}`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkNear(m, b.i0, b.j0, b.size))) return;
      m.busy = 'work';
      m.doing = b.type === 'range' ? 'Practising, mostly at the target' : 'Drilling, left foot first';
      realm.avatars?.enlist(m, rank);
      for (let round = 0; round < 3 && !b.scrapped; round++) {
        realm.faceTo(m, b.cx, b.cz);
        yield* realm.doAct(m, ACTS[rank as keyof typeof ACTS], 2.6, () => {
          if (realm.chance(0.3)) field.sfx('clash', 0.12);
          if (b.type !== 'range' && realm.chance(0.5)) realm.emit(realm.lerp(m.x, b.cx, 0.4), 0.35, realm.lerp(m.z, b.cz, 0.4), { n: 2, color: ['#d3b264', '#c9a26a'], v: 0.7, vy: [0.6, 1.3], size: 0.035, life: [0.3, 0.6] });
        });
        yield* realm.wait(0.5);
      }
      const f = roster.of(m);
      f.drill = drilled(f.drill);
      lesson.set(m, realm.clock);
      if (enough(f.drill)) realm.emote(m, 'star', 1.6);
    } finally {
      count(b, -1);
      if (!roster.all.get(m)?.enlisted) realm.avatars?.enlist(m, null);
    }
  }

  function* forge(m: Meeple, b: Building): Task {
    count(b, 1);
    let held = false;
    try {
      m.doing = `Carrying ore to the ${b.T.label}`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkNear(m, realm.pile.i, realm.pile.j))) return;
      const { stock } = realm;
      if (stock.ore < 1 || stock.wood < 1) return;
      stock.ore--;
      stock.wood--;
      held = true;
      realm.updPile();
      realm.setCarry(m, 'stone');
      if (!(yield* realm.walkNear(m, b.i0, b.j0, b.size)) || b.scrapped) return;
      m.busy = 'work';
      m.doing = 'Forging blades, and singing at them';
      realm.setCarry(m, null);
      realm.setTool(m, 'hammer');
      realm.faceTo(m, b.cx, b.cz);
      yield* realm.doAct(m, 'hammer', 7, () => {
        realm.emit(realm.lerp(m.x, b.cx, 0.55), 0.35, realm.lerp(m.z, b.cz, 0.55), { n: 4, color: ['#ffe08a', '#ff9a40', '#ffffff'], v: 1.2, vy: [0.8, 2], size: 0.03, life: [0.15, 0.4], glow: true });
        if (realm.chance(0.25)) field.sfx('clash', 0.14);
      });
      if (b.scrapped) return;
      held = false;
      stock.arms++;
      realm.emote(m, 'star', 1.2);
    } finally {
      count(b, -1);
      realm.setTool(m, null);
      if (m.carry === 'stone') realm.setCarry(m, null);
      if (held) {
        realm.stock.ore++;
        realm.stock.wood++;
        realm.updPile();
      }
    }
  }

  function* convalesce(m: Meeple, b: Building): Task {
    m.doing = `Limping to the ${b.T.label}`;
    if (!(yield* realm.enterB(m, b))) return;
    m.busy = 'work';
    m.doing = 'Being bandaged and told off';
    const f = roster.of(m);
    for (let wait = 0; wait < 14 && f.hp < f.full && !b.scrapped; wait++) yield* realm.wait(2);
    yield* realm.goOut(m);
  }

  realm.chores.push((m, offer) => {
    if (m.elder || m.age < 1) return;
    const { clan } = m;
    const f = roster.all.get(m);
    const infirmary = find(clan, 'infirmary');
    if (infirmary && f && f.hp < f.full * HURT) offer(22, () => convalesce(m, infirmary));
    const smithy = find(clan, 'smithy');
    if (smithy && !busy.get(smithy) && wantsArms({ arms: realm.stock.arms, ore: realm.stock.ore, wood: realm.stock.wood - 1, adults: adults(clan).length })) offer(11 + (m.role === 'miner' || m.role === 'builder' ? 3 : 0), () => forge(m, smithy));
    if (enough(f?.drill ?? 0) || realm.clock - (lesson.get(m) ?? -999) < realm.DAY * RESTED) return;
    const yard = m.role === 'builder' ? (find(clan, 'range') ?? find(clan, 'barracks')) : (find(clan, 'barracks') ?? find(clan, 'warpit') ?? find(clan, 'range'));
    if (yard && (busy.get(yard) ?? 0) < CLASS) offer(9.5 + field.doctrine(clan).aggression * 2 + (realm.clans.some((other) => other !== clan && field.hostile(clan, other)) ? 2.5 : 0), () => drill(m, yard));
  });

  const lines: Record<string, (b: Building) => string[]> = {
    barracks: ({ clan }) => {
      const grown = adults(clan);
      return [`${grown.filter((m) => enough(roster.all.get(m)?.drill ?? 0)).length} of ${grown.length} fully drilled`];
    },
    smithy: ({ clan }) => realm.within(clan, () => [`${realm.stock.arms} sets of arms on the rack`, realm.stock.ore ? `${realm.stock.ore} ore waiting` : 'No ore to work']),
    infirmary: ({ occupants }) => [occupants ? `${occupants} being looked after` : 'Every bed is empty, for now'],
    granary: ({ clan }) => realm.within(clan, () => [`${realm.stock.food} food put by`]),
    range: () => ['Half the archers learned here'],
    warpit: () => ['Those who fight here first do not frighten easily'],
    hoard: () => ['Raiders of this clan can carry more home'],
    belfry: () => ['Rings when it sees an army, and it sees a long way'],
    chapel: () => ['Bands blessed here are quick to rally'],
  };
  const label = (b: Building) => {
    const line = lines[b.type];
    if (line && !b.outpost) b.report = () => line(b);
  };
  realm.on('built', label);

  return {
    has: (clan, type) => !!find(clan, type),
    burned(b) {
      const spoil = (share: number, kind: 'arms' | 'food') =>
        realm.within(b.clan, () => {
          realm.stock[kind] = Math.floor(realm.stock[kind] * share);
          realm.updPile();
        });
      if (b.type === 'smithy') spoil(0.25, 'arms');
      if (b.type === 'granary') spoil(0.5, 'food');
    },
    sim(dt) {
      look -= dt;
      if (look > 0) return;
      look = LOOK;
      survey();
    },
  };
}
