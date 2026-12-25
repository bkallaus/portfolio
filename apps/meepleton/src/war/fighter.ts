import type { Combatant } from '../contracts.ts';
import type { Clan, Meeple, Point, Realm } from '../realm.ts';
import { mending, mightOf, vigour } from './arsenal.ts';
import { limp, recover } from './clash.ts';
import type { Company } from './company.ts';
import type { Task } from './field.ts';
import { type Rank, STATS } from './ranks.ts';

export type Spoil = { kind: 'food' | 'wood' | 'stone' | 'ore' | 'arms'; amount: number };
export type Perch = Point & { height: number };

export class Fighter implements Combatant {
  rank: Rank = 'folk';
  hp = STATS.folk.hp;
  full = STATS.folk.hp;
  alive = true;
  company: Company | null = null;
  enlisted = false;
  ready = false;
  foe: Fighter | null = null;
  cool = 0;
  swing = 0;
  landed = true;
  reel = 0;
  down = 0;
  grave = false;
  sought = 0;
  marks: Point[] = [];
  leg = 0;
  stale = 0;
  stuck = 0;
  misses = 0;
  clear = false;
  looked = 0;
  stand: Point | null = null;
  perch: Perch | null = null;
  spoil: Spoil | null = null;
  veteran = 0;
  drill = 0;
  steel = false;
  trophies = 0;
  charge = false;
  fled = false;
  home = false;
  torch = false;
  lunge = 0;
  wading = false;
  going = 1;
  readonly stride: number;

  constructor(readonly m: Meeple) {
    this.stride = m.stride;
  }

  get clan(): Clan {
    return this.m.clan;
  }
  get x(): number {
    return this.m.x;
  }
  set x(at: number) {
    this.m.x = at;
  }
  get z(): number {
    return this.m.z;
  }
  set z(at: number) {
    this.m.z = at;
  }
  get face(): number {
    return this.m.face;
  }
  set face(turn: number) {
    this.m.face = turn;
  }
  get might(): number {
    return mightOf({ veteran: this.veteran, drill: this.drill, steel: this.steel, unfed: this.clan.unfed ?? 0 });
  }
  get pace(): number {
    return this.going * this.stride * STATS[this.rank].pace * limp(this.hp, this.full);
  }
  get fit(): boolean {
    return this.enlisted && this.ready && this.alive && this.down <= 0;
  }

  arm(rank: Rank): void {
    const share = this.hp / this.full;
    this.rank = rank;
    this.full = STATS[rank].hp * vigour(this.steel);
    this.hp = this.full * share;
  }
}

export type Roster = {
  readonly all: ReadonlyMap<Meeple, Fighter>;
  of(m: Meeple): Fighter;
  forget(m: Meeple): void;
  enlist(f: Fighter, company: Company, rank: Rank, doing: string): void;
  discharge(f: Fighter): void;
  mend(seconds: number): void;
};

const BRISK = 0.25;

export function ford(f: Fighter, wading: boolean): void {
  f.wading = wading;
  f.going = 1;
  (f.m as Meeple & { swim: boolean }).swim = wading;
}

export function createRoster(realm: Realm, onArm: (f: Fighter) => void, onDisarm: (f: Fighter) => void, nursed: (clan: Clan) => boolean): Roster {
  const all = new Map<Meeple, Fighter>();

  const of = (m: Meeple): Fighter => {
    let fighter = all.get(m);
    if (!fighter) {
      fighter = new Fighter(m);
      all.set(m, fighter);
    }
    return fighter;
  };

  const settleStride = (f: Fighter) => {
    f.m.speed = f.stride * limp(f.hp, f.full);
  };

  function issue(f: Fighter): void {
    if (f.steel || realm.stock.arms < 1) return;
    realm.stock.arms--;
    f.steel = true;
  }

  function handIn(f: Fighter): void {
    if (!f.alive) return;
    realm.within(f.clan, () => {
      realm.stock.arms += f.trophies + (f.steel ? 1 : 0);
    });
    f.steel = false;
    f.trophies = 0;
    f.arm(f.rank);
  }

  function release(f: Fighter): void {
    ford(f, false);
    f.enlisted = f.ready = false;
    f.foe = null;
    f.stand = f.perch = null;
    f.marks.length = 0;
    f.leg = f.swing = f.reel = f.down = f.misses = f.stuck = f.lunge = 0;
    f.grave = f.fled = f.torch = f.home = f.charge = false;
    handIn(f);
    f.m.act = null;
    realm.setTool(f.m, null);
    if (f.spoil) {
      realm.setCarry(f.m, null);
      f.spoil = null;
    }
    settleStride(f);
    onDisarm(f);
  }

  function* serve(f: Fighter, company: Company, doing: string): Task {
    const { m } = f;
    try {
      m.busy = 'war';
      m.doing = doing;
      m.glide = false;
      if (!m.inside) realm.emote(m, 'exclaim', 1.2);
      yield* realm.goOut(m);
      realm.setCarry(m, null);
      onArm(f);
      f.ready = true;
      while (f.enlisted && f.company === company) yield;
    } finally {
      if (f.company === company) release(f);
    }
  }

  return {
    all,
    of,
    forget: (m) => void all.delete(m),
    enlist(f, company, rank, doing) {
      f.company = company;
      f.enlisted = true;
      f.ready = false;
      f.fled = f.home = f.grave = false;
      f.cool = realm.rnd() * 0.6;
      realm.within(f.m.clan, () => {
        issue(f);
        f.arm(rank);
        realm.claim(f.m, serve(f, company, doing));
        f.company = company;
        f.enlisted = true;
        f.m.co.next(0);
      });
    },
    discharge(f) {
      f.enlisted = false;
    },
    mend(seconds) {
      const days = seconds / realm.DAY;
      for (const f of all.values()) {
        if (f.hp >= f.full || f.enlisted) continue;
        f.hp = recover(f.hp, f.full, days * mending(nursed(f.clan)), !!f.m.inside);
        if (f.hp >= f.full - BRISK) f.hp = f.full;
        settleStride(f);
      }
    },
  };
}
