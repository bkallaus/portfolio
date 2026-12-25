import type * as Three from 'three';
import type { Combatant } from '../contracts.ts';
import { breaksOff, nextPrize, type Order, type Prize } from '../clans/doctrine.ts';
import type { Building, Clan, Fate, Meeple, Point } from '../realm.ts';
import { dies, exchange } from './clash.ts';
import { arrayed, fileOf, pave, type Place, placeOn, type Road, rowOf } from './column.ts';
import { type Field, gap, type Task } from './field.ts';
import { type Fighter, ford, type Spoil } from './fighter.ts';
import { cornered, type Jolt, rallies, shaken, steadied, wavers } from './morale.ts';
import { appetite, CONQUEST_FROM, patienceFor, prizeOf } from './outlook.ts';
import { DUST } from './puffs.ts';
import { ablest, enrol, STATS } from './ranks.ts';
import type { Purse } from './terms.ts';
import { TOWER_HEIGHT, type WallPost } from './walls.ts';
import type { Mover } from './ways.ts';

export type Stage = 'muster' | 'march' | 'array' | 'assault' | 'withdraw' | 'defend' | 'over';

export type Target = Point & { prize: Prize; standing: boolean; distance: number; size: number; b?: Building; post?: WallPost; pile?: boolean; floor?: number };

export type Ram = Mover & { mesh: Three.Mesh; blow: number; cool: number; idle: number };

export type Company = {
  clan: Clan;
  against: Clan | null;
  order: Order;
  stage: Stage;
  members: Fighter[];
  captain: Fighter | null;
  raised: number;
  lost: number;
  forgiven: number;
  heart: number;
  tried: number;
  age: number;
  since: number;
  road: Road | null;
  head: number;
  halt: number;
  facing: number;
  centre: Point;
  target: Target | null;
  aimed: number;
  ram: Ram | null;
  razed: number;
  toppled: boolean;
  spoils: Purse;
  won: boolean;
  routed: boolean;
  lastStand: boolean;
  zest: number;
  quiet: number;
};

export type Companies = {
  raise(clan: Clan, against: Clan, order: Order, size: number): Company | null;
  rouse(clan: Clan, against: Clan, most: number): Company | null;
  recall(company: Company, won: boolean): void;
  guardOf(clan: Clan): Company | null;
  abroad(clan: Clan): Company | null;
  hurt(f: Fighter, harm: number, cause: Fate, by: Fighter | string | null): boolean;
  mourned(f: Fighter): void;
  ableIn(clan: Clan): Meeple[];
  readonly engaged: readonly Fighter[];
  readonly bloodied: number;
  sim(dt: number): void;
  update(dt: number, now: number): void;
};

const SIGHT = 5.2;
const BOWSHOT = 6.6;
const LEASH = 16;
const LANDS = 0.68;
const CROWDED = 1.3;
const ELBOW = 0.56;
const GRAB = 1.1;
const SACK = 3;
const TORCH_THROW = 9;
const FIREBRAND = 5;
const RAM_REST = 2.1;
const RAM_SIZE = 0.82;
const TOPPLED = 0.2;
const ACTS = { captain: 'slash', shield: 'slash', axe: 'chop', spear: 'thrust', bow: 'draw', folk: 'slash' } as const;
const LOADS: Record<Spoil['kind'], string> = { food: 'wheat', wood: 'log', stone: 'stone' };
const CREW: readonly Point[] = [{ x: -0.42, z: 0.35 }, { x: 0.42, z: 0.35 }, { x: -0.42, z: -0.4 }, { x: 0.42, z: -0.4 }];

export const TIMING: Record<string, number> = { slash: 0.6, thrust: 0.56, bash: 0.6, draw: 0.95 };

export function createCompanies(field: Field, onOver: (company: Company) => void, onRout: (company: Company) => void): Companies {
  const { realm, roster, ways, companies } = field;
  Object.assign(realm.beats, TIMING);
  const active: Fighter[] = [];
  const engaged: Fighter[] = [];
  const place: Place = { x: 0, z: 0, face: 0 };
  let bloodied = -99;
  let clashAt = -1;

  const ring = (name: 'clash' | 'step' | 'splash', power: number) => {
    if (realm.clock - clashAt < 0.16) return;
    clashAt = realm.clock;
    field.sfx(name, power);
  };

  const ableIn = (clan: Clan) =>
    realm.meeples.filter((m) => {
      if (m.clan !== clan || m.age < 1 || m.elder || m.riding) return false;
      const f = roster.all.get(m);
      return !f || (!f.enlisted && f.hp > f.full * 0.35);
    });

  const nerve = (company: Company) => field.doctrine(company.clan).nerve;
  const jolt = (company: Company, how: Jolt) => {
    company.heart = shaken(company.heart, how, company.raised, nerve(company));
  };

  function form(clan: Clan, against: Clan | null, order: Order, stage: Stage, people: Meeple[]): Company {
    const hearth = field.hearth(clan);
    const company: Company = {
      clan, against, order, stage, members: [], captain: null, raised: 0, lost: 0, forgiven: 0, toppled: false, heart: 1, tried: 0, age: 0, since: 0, road: null, head: 0, halt: 0, facing: 0,
      centre: { x: hearth.x, z: hearth.z }, target: null, aimed: 0, ram: null, razed: 0, spoils: { wood: 0, stone: 0, food: 0 }, won: false, routed: false, lastStand: false, zest: stage === 'defend' ? 1 : 1.12 + (field.zeal() - 1) * 0.35, quiet: 0,
    };
    companies.push(company);
    join(company, people);
    return company;
  }

  function join(company: Company, people: Meeple[]): void {
    const crew = people.map(roster.of);
    const ranks = enrol(people.map((m) => m.role));
    if (!company.captain) {
      const lead = ablest(crew);
      if (lead >= 0) ranks[lead] = 'captain';
    }
    crew.forEach((f, k) => {
      company.members.push(f);
      if (ranks[k] === 'captain') company.captain = f;
      const doing = company.stage === 'defend' ? 'Answering the horn' : ranks[k] === 'captain' ? `Raising the banner of ${company.clan.name}` : 'Looking for the other boot';
      roster.enlist(f, company, ranks[k], doing);
    });
    company.raised += crew.length;
    company.members.sort((a, b) => STATS[a.rank].order - STATS[b.rank].order);
  }

  function turnTo(company: Company, stage: Stage): void {
    company.stage = stage;
    company.since = 0;
    for (const f of company.members) {
      f.stand = null;
      f.stuck = 0;
    }
  }

  const say = (company: Company, doing: string) => {
    for (const f of company.members) if (!f.grave) f.m.doing = doing;
  };

  function plan(company: Company): boolean {
    const from = field.hearth(company.clan);
    const goal = field.hearth(company.against);
    const tiles = ways.route(from, goal, company.clan, true);
    if (!tiles || tiles.length < 4) return false;
    company.road = pave(ways.marks(tiles));
    company.head = 0.5;
    company.halt = company.road.length - 2;
    const theirs = realm.buildings.filter((b) => b.clan === company.against);
    for (let k = 0; k < tiles.length; k++) {
      const [i, j] = tiles[k];
      const mark = company.road.marks[k];
      const barred = field.walls.holds(i, j) && field.walls.bars(i, j, company.clan);
      const near = barred || theirs.some((b) => Math.hypot(b.cx - mark.x, b.cz - mark.z) < b.size * 0.5 + 4);
      if (!near) continue;
      company.halt = Math.max(1, company.road.along[k] - (barred ? 3.4 : 0.6));
      break;
    }
    return true;
  }

  function buildRam(company: Company): void {
    if (company.order === 'raid' || company.raised < 6) return;
    const mesh = field.armoury.forge('ram', company.clan);
    mesh.scale.setScalar(RAM_SIZE);
    realm.scene.add(mesh);
    company.ram = { mesh, x: company.centre.x, z: company.centre.z, face: 0, clan: company.clan, m: { moving: false }, marks: [], leg: 0, stale: 0, looked: 0, clear: false, stuck: 0, misses: 0, blow: 0, cool: 1, idle: 0 };
  }

  const rammable = (target: Target | null) => !!target && (!!target.post || target.prize === 'hall' || target.b?.size === 2);
  const crewOf = (company: Company) => company.members.filter((f) => f.fit && !f.fled && !f.home && f.rank !== 'bow' && f.rank !== 'captain').slice(0, 4);

  function pickTarget(company: Company): Target | null {
    const { against, clan, order, centre } = company;
    const doctrine = field.doctrine(clan);
    const options: Target[] = [];
    const add = (at: Point, prize: Prize, size: number, more: Partial<Target>) => options.push({ x: at.x, z: at.z, prize, size, standing: true, distance: gap(at, centre), ...more });
    for (const b of realm.buildings) if (b.clan === against && !b.scrapped && b.type !== 'field') add({ x: b.cx, z: b.cz }, prizeOf(b.type), b.size, { b });
    const site = field.works.site(against);
    const { progress } = field.works.of(against);
    if (site && !company.toppled && progress > 0.05 && progress < 1) add(site, 'creation', site.radius * 1.6, { floor: Math.max(0.02, progress - TOPPLED) });
    if (order === 'raid') {
      const pile = realm.within(against, () => ({ x: realm.pile.x, z: realm.pile.z, full: realm.stock.food + realm.stock.wood + realm.stock.stone }));
      if (pile.full > 0) add(pile, 'pantry', 1, { pile: true });
    }
    const best = options.find((option) => option.pile) ?? nextPrize(options, doctrine);
    if (!best) return null;
    const tiles = ways.route(centre, best, clan, true);
    const wall = tiles?.find(([i, j]) => field.walls.holds(i, j) && field.walls.bars(i, j, clan));
    const post = wall && field.walls.at(wall[0], wall[1]);
    return post ? { x: post.x, z: post.z, prize: 'wall', size: 1, standing: true, distance: gap(post, centre), post } : best;
  }

  const stands = (target: Target | null, against: Clan | null): boolean => {
    if (!target) return false;
    if (target.b) return !target.b.scrapped;
    if (target.post) return !target.post.broken;
    if (target.floor !== undefined) return !!against && !!field.works.site(against) && field.works.of(against).progress > target.floor;
    return !!against && realm.within(against, () => realm.stock.food + realm.stock.wood + realm.stock.stone > 0);
  };

  function lookFor(f: Fighter, company: Company, reach: number): Fighter | null {
    let best: Fighter | null = null;
    let least = reach;
    const bow = f.rank === 'bow';
    for (const other of active) {
      if (!other.fit || other.clan === f.clan || (other.perch && !bow) || !field.hostile(f.clan, other.clan)) continue;
      let away = Math.hypot(other.x - f.x, other.z - f.z);
      if (away >= reach) continue;
      if (company.stage === 'defend' && gap(other, field.hearth(company.clan)) > LEASH) continue;
      if (other.foe === f) away -= 1.4;
      if (other.fled) away += 1.6;
      if (!bow && other.foe && other.foe !== f) away += 0.7;
      if (away < least) {
        least = away;
        best = other;
      }
    }
    return best;
  }

  const menaces = (giant: Combatant, clan: Clan) => giant.clan !== clan && (!giant.clan || field.hostile(clan, giant.clan));

  function lookForGiant(f: Fighter): Combatant | null {
    return field.works.abroad.find((giant) => giant.alive && menaces(giant, f.clan) && Math.hypot(giant.x - f.x, giant.z - f.z) < SIGHT + 2) ?? null;
  }

  function swing(f: Fighter, act: string): void {
    f.m.act = act;
    f.m.actT = 0;
    f.swing = realm.beats[act] ?? 0.55;
    f.landed = false;
    f.cool = f.swing + STATS[f.rank].rest * realm.rr(0.7, 1.25);
  }

  function sparks(f: Fighter, foe: Fighter): void {
    const x = (f.x + foe.x) / 2;
    const z = (f.z + foe.z) / 2;
    realm.emit(x, 0.46, z, { n: realm.reduced ? 2 : 6, color: ['#ffffff', '#ffe9a8', '#ffb04a'], v: 1.5, vy: [0.6, 2], size: 0.035, life: [0.12, 0.34], glow: true, spread: 0.05 });
    ring('clash', 0.6);
  }

  function shove(foe: Fighter, from: Point, by: number): void {
    const away = Math.atan2(foe.x - from.x, foe.z - from.z);
    const x = foe.x + Math.sin(away) * by;
    const z = foe.z + Math.cos(away) * by;
    if (foe.perch || !ways.open(x, z, foe.clan)) return;
    foe.x = x;
    foe.z = z;
  }

  function hurt(f: Fighter, harm: number, cause: Fate, by: Fighter | string | null): boolean {
    if (!f.alive) return false;
    f.hp -= harm;
    f.m.hop = Math.max(f.m.hop, 0.12);
    realm.emit(f.x, 0.4, f.z, { n: realm.reduced ? 2 : 6, color: ['#8c2f2a', '#a8483a', '#c9b699'], v: 0.9, vy: [0.5, 1.5], size: 0.04, life: [0.2, 0.45], spread: 0.06 });
    if (f.hp > 0) return false;
    bloodied = realm.clock;
    const killer = by && typeof by !== 'string' ? by : null;
    if (killer) killer.veteran++;
    if (killer?.company) jolt(killer.company, 'kill');
    if (cause === 'blade' && f.enlisted && !f.grave && !dies(realm.rnd())) {
      f.hp = 0.6;
      f.grave = true;
      f.down = 24;
      f.foe = null;
      f.m.act = 'lie';
      f.m.actT = 0;
      f.m.doing = 'Bleeding, horizontally';
      if (f.company) jolt(f.company, 'comrade');
      return false;
    }
    f.alive = false;
    f.hp = 0;
    realm.slay(f.m, cause, killer?.m ?? (typeof by === 'string' ? by : undefined));
    return true;
  }

  function floor(f: Fighter): void {
    f.down = realm.rr(1.1, 1.7);
    f.swing = 0;
    f.m.act = 'lie';
    f.m.actT = 0;
    f.m.doing = 'Reconsidering, horizontally';
    field.puffs.blow(f.x, 0.08, f.z, { ...DUST, size: 0.12, life: 0.7 });
  }

  function cut(f: Fighter, foe: Fighter): void {
    const { harm, block, shove: push } = STATS[f.rank];
    const bash = f.m.act === 'bash';
    const desperate = (f.company?.zest ?? 1) * (f.company?.lastStand ? 1.2 : 1);
    const result = exchange({ harm: bash ? harm * 0.6 : f.rank === 'bow' ? 1 : harm, shove: bash ? 0.7 : push, might: f.might * desperate }, { hp: foe.hp, block: foe.swing > 0 ? block * 0.4 : STATS[foe.rank].block, reeling: foe.reel > 0 || foe.down > 0 }, realm.rnd);
    f.lunge = 0.16;
    if (result.blow === 'missed') return;
    if (result.blow === 'blocked') {
      sparks(f, foe);
      foe.reel = Math.max(foe.reel, 0.12);
      shove(foe, f, 0.05);
      return;
    }
    ring('clash', 0.85);
    foe.reel = Math.max(foe.reel, 0.25);
    shove(foe, f, result.blow === 'floored' ? 0.34 : 0.12);
    if (!foe.foe) foe.foe = f;
    const gone = hurt(foe, result.harm, 'blade', f);
    if (!gone && !foe.grave && result.blow === 'floored') floor(foe);
    else if (gone && realm.chance(0.25)) realm.emote(f.m, 'star', 1);
  }

  function loose(f: Fighter, to: Point & { y: number }, at: Fighter | null, ablaze: boolean): void {
    field.arrows.loose({ by: f, at, from: { x: f.x + Math.sin(f.face) * 0.2, y: (f.perch?.height ?? 0) + 0.5, z: f.z + Math.cos(f.face) * 0.2 }, to: { x: to.x + realm.rr(-0.16, 0.16), y: to.y, z: to.z + realm.rr(-0.16, 0.16) }, ablaze });
  }

  function land(f: Fighter, company: Company): void {
    f.landed = true;
    const { foe } = f;
    if (f.rank === 'bow') {
      if (foe?.alive && gap(f, foe) > CROWDED) loose(f, { x: foe.x, y: 0.4, z: foe.z }, foe, false);
      else if (foe?.alive) cut(f, foe);
      else if (company.target && stands(company.target, company.against)) loose(f, { x: company.target.x, y: company.target.b?.roofTop ?? 0.6, z: company.target.z }, null, true);
      return;
    }
    if (foe?.alive && gap(f, foe) < STATS[f.rank].reach + 0.4) {
      cut(f, foe);
      return;
    }
    const giant = lookForGiant(f);
    if (giant && Math.hypot(giant.x - f.x, giant.z - f.z) < 2.4) {
      giant.hp -= STATS[f.rank].harm * 0.3;
      ring('clash', 0.5);
      return;
    }
    if (company.stage === 'assault' && company.target) batter(f, company);
  }

  function batter(f: Fighter, company: Company): void {
    const { target, against, clan } = company;
    if (!target || !stands(target, against)) return;
    company.aimed = Math.max(company.aimed, 6);
    const at = { x: (f.x + target.x) / 2, z: (f.z + target.z) / 2 };
    realm.emit(at.x, 0.4, at.z, { n: realm.reduced ? 2 : 5, color: f.torch ? ['#ffb04a', '#ffe08a', '#e0643e'] : ['#8a6849', '#c9a26a', '#8d8780'], v: 0.9, vy: [0.6, 1.7], size: 0.05, life: [0.3, 0.6], glow: f.torch });
    if (target.post) field.walls.hit(target.post, 'axe', 1.1 * f.might);
    else if (target.floor !== undefined) {
      field.works.harm(against, 0.02);
      if (realm.chance(0.4)) ring('clash', 0.5);
      if (stands(target, against)) return;
      company.toppled = true;
      company.razed++;
      jolt(company, 'razed');
    } else if (target.b && field.town.strike(target.b, f.torch ? 'torch' : 'axe', (f.torch ? 0.95 : 0.9) * f.might, clan) === 'rubble') {
      company.razed++;
      jolt(company, 'razed');
    }
  }

  function carryOn(f: Fighter, company: Company, dt: number): void {
    f.swing -= dt;
    f.m.actT += dt;
    if (!f.landed && f.swing <= (realm.beats[f.m.act] ?? 0.55) * (1 - LANDS)) land(f, company);
    if (f.swing <= 0) f.m.act = null;
  }

  function duel(f: Fighter, foe: Fighter, dt: number): void {
    const stats = STATS[f.rank];
    const away = gap(f, foe);
    engaged.push(f);
    if (f.rank === 'bow' && away > CROWDED) {
      const reach = stats.reach + (f.perch ? 2.5 : 0);
      if (away > reach) {
        if (!f.perch) ways.travel(f, foe.x, foe.z, f.pace, dt);
        return;
      }
      realm.faceTo(f.m, foe.x, foe.z);
      if (f.cool <= 0) swing(f, 'draw');
      return;
    }
    if (f.perch) return;
    if (away > stats.reach) {
      ways.travel(f, foe.x, foe.z, f.pace * 1.15, dt);
      return;
    }
    realm.faceTo(f.m, foe.x, foe.z);
    if (away < stats.reach * 0.55 && f.rank !== 'shield') shove(f, foe, dt * 0.7);
    if (f.cool <= 0) swing(f, f.rank === 'shield' && realm.chance(0.34) ? 'bash' : ACTS[f.rank]);
  }

  function pickFight(f: Fighter, company: Company, reach: number, dt: number): boolean {
    f.sought -= dt;
    if (f.foe && (!f.foe.fit || gap(f, f.foe) > reach * 1.5 || (f.foe.perch && f.rank !== 'bow'))) f.foe = null;
    if (f.sought <= 0) {
      f.sought = 0.3 + (f.m.id % 5) * 0.03;
      f.foe = lookFor(f, company, f.rank === 'bow' ? Math.max(reach, BOWSHOT + (f.perch ? 2.5 : 0)) : reach) ?? null;
    }
    if (!f.foe) return false;
    duel(f, f.foe, dt);
    return true;
  }

  function giantSlaying(f: Fighter, dt: number): boolean {
    const giant = lookForGiant(f);
    if (!giant) return false;
    const away = Math.hypot(giant.x - f.x, giant.z - f.z);
    if (f.rank === 'bow' && away < BOWSHOT) {
      realm.faceTo(f.m, giant.x, giant.z);
      if (f.cool <= 0) {
        f.cool = STATS.bow.rest;
        loose(f, { x: giant.x, y: 1.6, z: giant.z }, null, false);
        giant.hp -= 0.5;
      }
    } else if (away > 1.9) ways.travel(f, giant.x, giant.z, f.pace, dt);
    else {
      realm.faceTo(f.m, giant.x, giant.z);
      if (f.cool <= 0) swing(f, ACTS[f.rank]);
    }
    return true;
  }

  function findStand(f: Fighter, target: Target): Point {
    const reach = target.size * 0.5 + (f.rank === 'bow' ? 3 : target.pile ? 0.55 : 0.45);
    const from = Math.atan2(f.x - target.x, f.z - target.z);
    for (let k = 0; k < 14; k++) {
      const a = from + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.42 + realm.rr(-0.18, 0.18);
      const x = target.x + Math.sin(a) * reach;
      const z = target.z + Math.cos(a) * reach;
      if (ways.open(x, z, f.clan)) return { x, z };
    }
    return ways.refuge(target, f.clan) ?? target;
  }

  function sackPile(f: Fighter, company: Company, dt: number): void {
    f.m.act = 'crouch';
    f.m.actT += dt;
    if (f.m.actT < GRAB) return;
    f.m.act = null;
    const spoil = realm.within(company.against, (): Spoil | null => {
      const { stock } = realm;
      const kind = (['food', 'wood', 'stone'] as const).find((goods) => stock[goods] > 0);
      if (!kind) return null;
      const amount = Math.min(SACK, stock[kind]);
      stock[kind] -= amount;
      realm.updPile();
      return { kind, amount };
    });
    if (spoil) {
      f.spoil = spoil;
      realm.setCarry(f.m, LOADS[spoil.kind]);
      field.sfx('arrive', 0.2);
    }
    f.home = true;
    partingGift(f, company);
    f.m.doing = spoil ? `Leaving ${company.against.name} with their ${spoil.kind}` : 'Leaving with nothing, briskly';
  }

  function volley(company: Company): void {
    const { centre } = company;
    const away = (b: Building) => Math.hypot(b.cx - centre.x, b.cz - centre.z);
    const roofs = realm.buildings.filter((b) => b.clan === company.against && b.done && b.type !== 'field' && away(b) < TORCH_THROW).sort((a, b) => away(a) - away(b));
    const throwers = company.members.filter((f) => f.fit);
    for (const b of roofs.slice(0, company.order === 'raid' ? 1 : 3)) {
      for (const f of throwers.splice(0, 3)) {
        realm.faceTo(f.m, b.cx, b.cz);
        f.m.throwT = 0.45;
        loose(f, { x: b.cx, y: b.roofTop ?? 0.8, z: b.cz }, null, true);
      }
      if (field.town.strike(b, 'torch', FIREBRAND, company.clan) === 'rubble') company.razed++;
    }
  }

  function partingGift(f: Fighter, company: Company): void {
    if (!realm.chance(field.doctrine(company.clan).arson * 0.6)) return;
    let nearest: Building | null = null;
    let least = 4.5;
    for (const b of realm.buildings) {
      const away = Math.hypot(b.cx - f.x, b.cz - f.z);
      if (b.clan !== company.against || !b.done || b.type === 'field' || away >= least) continue;
      least = away;
      nearest = b;
    }
    if (!nearest) return;
    realm.faceTo(f.m, nearest.cx, nearest.cz);
    f.m.throwT = 0.45;
    if (field.town.strike(nearest, 'torch', 1, company.clan) === 'rubble') company.razed++;
  }

  function press(f: Fighter, company: Company, dt: number): void {
    const { target } = company;
    if (!target) return;
    f.stand ??= findStand(f, target);
    if (f.stuck > 1.5) {
      f.stuck = 0;
      f.stand = findStand(f, target);
    }
    if (!ways.travel(f, f.stand.x, f.stand.z, f.pace, dt)) {
      if (f.m.act === 'crouch') f.m.act = null;
      return;
    }
    realm.faceTo(f.m, target.x, target.z);
    if (target.pile) sackPile(f, company, dt);
    else if (f.cool <= 0) swing(f, ACTS[f.rank]);
  }

  function goHome(f: Fighter, company: Company, dt: number): void {
    const hearth = field.hearth(f.clan);
    const weak = f.hp < f.full * 0.4;
    f.m.doing = f.spoil ? f.m.doing : weak ? 'Limping home' : company.routed ? 'Running home, screaming politely' : company.won ? 'Singing all the way home' : 'Trudging home';
    ways.travel(f, hearth.x + realm.hash(f.m.id, 3, 5) * 2 - 1, hearth.z + 1.4, f.pace * (company.routed && !weak ? 1.3 : f.spoil ? 1.12 : 1), dt);
    if (gap(f, hearth) > 2.9 && f.stuck < 4) return;
    if (f.spoil) {
      const { kind, amount } = f.spoil;
      realm.within(f.clan, () => {
        realm.stock[kind] += amount;
        realm.updPile();
      });
      company.spoils[kind] += amount;
      company.won = true;
      realm.emote(f.m, kind === 'food' ? 'wheat' : kind, 1.6);
    }
    roster.discharge(f);
  }

  function lieLow(f: Fighter, dt: number): void {
    f.m.act = 'lie';
    f.m.actT += dt;
    f.down -= dt;
    const safe = f.grave && f.down < 15 && !field.threatened(f, f.clan, 3.5);
    if (f.down > 0 && !safe) return;
    f.down = 0;
    f.m.act = null;
    if (!f.grave) {
      f.m.doing = 'Getting up, crossly';
      return;
    }
    if (!safe && realm.chance(0.5)) {
      f.alive = false;
      realm.slay(f.m, 'blade', 'wounds');
      return;
    }
    f.grave = false;
    f.hp = Math.max(f.hp, 1.4);
    f.home = true;
  }

  function takePost(f: Fighter, company: Company, dt: number): boolean {
    if (f.rank !== 'bow') return false;
    if (f.perch) return true;
    const towers = field.walls.towers(company.clan);
    let best: WallPost | null = null;
    let least = 14;
    for (const tower of towers) {
      if (company.members.some((other) => other !== f && other.stand === tower)) continue;
      const away = gap(tower, company.centre) + gap(tower, f) * 0.3;
      if (away < least) {
        least = away;
        best = tower;
      }
    }
    if (!best) return false;
    f.stand = best;
    const inward = Math.atan2(realm.wx(company.clan.i) - best.x, realm.wz(company.clan.j) - best.z);
    if (!ways.travel(f, best.x + Math.sin(inward) * 1.1, best.z + Math.cos(inward) * 1.1, f.pace * 1.15, dt)) return true;
    f.x = best.x;
    f.z = best.z;
    f.perch = { x: best.x, z: best.z, height: TOWER_HEIGHT };
    f.m.doing = 'Shooting from the watchtower';
    return true;
  }

  function hold(f: Fighter, company: Company, k: number, dt: number): void {
    if (takePost(f, company, dt)) return;
    const bows = company.members.reduce((sum, other) => sum + (other.rank === 'bow' ? 1 : 0), 0);
    if (company.lastStand) {
      const hearth = field.hearth(company.clan);
      const a = company.facing + (k - company.members.length / 2) * 0.55;
      place.x = hearth.x + Math.sin(a) * 1.5;
      place.z = hearth.z + Math.cos(a) * 1.5;
      place.face = a;
    } else arrayed(k, company.members.length, bows, company.centre, company.facing, place);
    if (ways.travel(f, place.x, place.z, f.pace * 1.15, dt)) f.face = place.face;
  }

  function keepRank(f: Fighter, company: Company, k: number, dt: number): void {
    placeOn(company.road, company.head - rowOf(k) - (company.ram && k > 0 ? 1.5 : 0), fileOf(k), place);
    if (!ways.wade(place.x, place.z, f.clan)) placeOn(company.road, company.head - rowOf(k), 0, place);
    const lag = gap(f, place);
    if (lag > 2.4) ways.travel(f, place.x, place.z, f.pace * 1.25, dt);
    else if (ways.steer(f, place.x, place.z, f.pace * (lag > 0.5 ? 1.3 : 1) * dt)) f.face = place.face;
  }

  function lineUp(f: Fighter, company: Company, k: number, dt: number): void {
    const bows = company.members.reduce((sum, other) => sum + (other.rank === 'bow' ? 1 : 0), 0);
    arrayed(k, company.members.length, bows, company.centre, company.facing, place);
    if (!ways.open(place.x, place.z, f.clan) || ways.steer(f, place.x, place.z, f.pace * dt)) f.face = company.facing;
  }

  function gather(f: Fighter, company: Company, k: number, dt: number): boolean {
    const hearth = field.hearth(company.clan);
    const a = company.facing + (k ? ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.46) : 0);
    const out = k ? 2.1 + Math.floor(k / 9) * 0.55 : 1.15;
    const x = hearth.x + Math.sin(a) * out;
    const z = hearth.z + Math.cos(a) * out;
    if (!ways.travel(f, x, z, f.pace, dt) && f.stuck < 3) return false;
    realm.faceTo(f.m, hearth.x, hearth.z);
    if (f === company.captain) {
      realm.faceTo(f.m, hearth.x + Math.sin(a) * 9, hearth.z + Math.cos(a) * 9);
      f.m.doing = `Shouting at people about ${company.against?.name ?? 'courage'}`;
    } else if (realm.chance(dt * 0.12)) {
      f.m.hop = 0.3;
      realm.emote(f.m, realm.pick(['exclaim', 'star']), 1);
    }
    return true;
  }

  function act(f: Fighter, company: Company, k: number, dt: number): void {
    f.cool -= dt;
    const rough = !ways.open(f.x, f.z, f.clan);
    const wading = rough && realm.isWater(f.x, f.z) && realm.seasonNow() !== 3;
    if (wading !== f.wading) ford(f, wading);
    f.going = wading ? 0.55 : rough ? 0.72 : 1;
    f.lunge = Math.max(0, f.lunge - dt);
    if (f.down > 0) {
      lieLow(f, dt);
      return;
    }
    if (f.perch && field.walls.at(realm.tI(f.perch.x), realm.tJ(f.perch.z))?.broken !== false) f.perch = f.stand = null;
    f.reel -= dt;
    if (f.swing > 0) {
      carryOn(f, company, dt);
      return;
    }
    if (f.reel > 0) return;
    if (f.home || f.fled || company.stage === 'withdraw') {
      const brave = !company.routed && !f.spoil && f.hp > f.full * 0.4;
      if (!(brave && pickFight(f, company, 2.2, dt)) && !(company.routed && f.cool <= 0 && f.hp > f.full * 0.3 && pickFight(f, company, 0.9, dt))) goHome(f, company, dt);
      return;
    }
    switch (company.stage) {
      case 'muster':
        if (gather(f, company, k, dt)) f.stand ??= { x: f.x, z: f.z };
        break;
      case 'march':
        if (!pickFight(f, company, 3.4, dt)) keepRank(f, company, k, dt);
        break;
      case 'array':
        if (!pickFight(f, company, 2.4, dt)) lineUp(f, company, k, dt);
        break;
      case 'assault':
        if (f.hp < f.full * 0.26 && field.doctrine(f.clan).nerve < 0.9) {
          f.home = true;
          break;
        }
        if (f.m.act === 'crouch' || !pickFight(f, company, company.order === 'raid' && company.target?.pile ? 1.5 : SIGHT, dt)) press(f, company, dt);
        break;
      case 'defend':
        if (!pickFight(f, company, company.lastStand ? 3.4 : SIGHT + 1.4, dt) && !giantSlaying(f, dt)) hold(f, company, k, dt);
        break;
    }
  }

  function jostle(dt: number): void {
    for (let a = 0; a < active.length; a++) {
      const one = active[a];
      if (one.down > 0 || one.perch) continue;
      for (let b = a + 1; b < active.length; b++) {
        const two = active[b];
        const dx = one.x - two.x;
        const dz = one.z - two.z;
        if (dx > ELBOW || dx < -ELBOW || dz > ELBOW || dz < -ELBOW || two.down > 0 || two.perch) continue;
        const away = Math.hypot(dx, dz);
        if (away >= ELBOW) continue;
        const push = Math.min(0.09, (ELBOW - away) * dt * 4.2) / Math.max(0.02, away);
        const ax = one.x + (dx + 0.004) * push;
        const az = one.z + dz * push;
        const bx = two.x - (dx + 0.004) * push;
        const bz = two.z - dz * push;
        if (ways.open(ax, az, one.clan)) {
          one.x = ax;
          one.z = az;
        }
        if (ways.open(bx, bz, two.clan)) {
          two.x = bx;
          two.z = bz;
        }
      }
    }
  }

  function recentre(company: Company): void {
    let x = 0;
    let z = 0;
    let count = 0;
    for (const f of company.members) {
      if (!f.ready || f.home || f.fled) continue;
      x += f.x;
      z += f.z;
      count++;
    }
    if (count) company.centre = { x: x / count, z: z / count };
  }

  function pushRam(company: Company, dt: number): void {
    const { ram, target } = company;
    if (!ram) return;
    const crew = crewOf(company);
    ram.m.moving = false;
    if (!crew.length || company.stage === 'withdraw') {
      ram.idle += dt;
      if (ram.idle > 5) {
        realm.scene.remove(ram.mesh);
        for (let k = 0; k < 6; k++) field.puffs.blow(ram.x, 0.3, ram.z, DUST);
        company.ram = null;
      }
      return;
    }
    ram.idle = 0;
    ram.cool -= dt;
    ram.blow = Math.max(0, ram.blow - dt);
    if (company.stage === 'march' || company.stage === 'array') {
      placeOn(company.road, company.head - 1.35, 0, place);
      if (gap(ram, place) > 0.1) ways.steer(ram, place.x, place.z, 1.9 * dt);
      ram.face = company.stage === 'array' ? company.facing : place.face;
    } else if (company.stage === 'assault' && rammable(target)) {
      const reach = target.size * 0.5 + 1.05;
      const a = Math.atan2(ram.x - target.x, ram.z - target.z);
      if (gap(ram, target) > reach + 0.15) ways.travel(ram, target.x + Math.sin(a) * reach, target.z + Math.cos(a) * reach, 0.95, dt);
      realm.faceTo(ram as unknown as Meeple, target.x, target.z);
      if (gap(ram, target) < reach + 0.7 && ram.cool <= 0 && crew.some((f) => gap(f, ram) < 1.2)) {
        ram.cool = RAM_REST / Math.min(1.4, 0.5 + crew.length * 0.25);
        ram.blow = 0.5;
        hammer(company, target);
      }
    }
  }

  function hammer(company: Company, target: Target): void {
    field.sfx('impact', 0.5);
    realm.shake(0.05);
    const x = target.x + Math.sin(Math.atan2(company.ram.x - target.x, company.ram.z - target.z)) * target.size * 0.5;
    const z = target.z + Math.cos(Math.atan2(company.ram.x - target.x, company.ram.z - target.z)) * target.size * 0.5;
    realm.emit(x, 0.4, z, { n: realm.reduced ? 4 : 14, color: ['#8a6849', '#9a948a', '#c9a26a'], v: 1.6, vy: [0.8, 2.4], size: 0.07, life: [0.4, 0.8], spin: 5 });
    field.puffs.blow(x, 0.3, z, DUST);
    if (target.post) field.walls.hit(target.post, 'ram', 1.5);
    else if (target.b && field.town.strike(target.b, 'ram', 1.3, company.clan) === 'rubble') {
      company.razed++;
      jolt(company, 'razed');
    }
  }

  function crewUp(company: Company, dt: number): Set<Fighter> | null {
    const { ram } = company;
    if (!ram || company.stage !== 'assault' || !rammable(company.target)) return null;
    const crew = crewOf(company);
    crew.forEach((f, k) => {
      if (f.down > 0 || f.reel > 0 || f.swing > 0 || (f.foe?.fit && gap(f, f.foe) < 1.5)) return;
      const spot = CREW[k];
      const x = ram.x + Math.cos(ram.face) * spot.x + Math.sin(ram.face) * spot.z;
      const z = ram.z - Math.sin(ram.face) * spot.x + Math.cos(ram.face) * spot.z;
      if (gap(f, { x, z }) > 0.16) ways.travel(f, x, z, f.pace * 1.2, dt);
      f.face = ram.face;
      f.m.doing = 'Swinging the ram and counting out loud';
    });
    return new Set(crew.filter((f) => f.down <= 0 && f.reel <= 0 && f.swing <= 0 && !(f.foe?.fit && gap(f, f.foe) < 1.5) && !active.some((other) => other.fit && other.clan !== f.clan && field.hostile(f.clan, other.clan) && !other.perch && gap(other, f) < 1.5)));
  }

  function rout(company: Company): void {
    if (rallies(nerve(company), company.tried, realm.rnd()) && company.captain?.fit) {
      company.tried++;
      company.heart = 0.5;
      company.forgiven = company.lost;
      const { captain } = company;
      captain.m.hop = 0.3;
      realm.emote(captain.m, 'exclaim', 2);
      field.sfx('horn', 0.6);
      realm.ripple(captain.x, captain.z, 2.2, 0.9);
      return;
    }
    if (company.stage === 'defend' && realm.day < CONQUEST_FROM) {
      company.routed = true;
      company.stage = 'over';
      for (const f of company.members) roster.discharge(f);
      onRout(company);
      return;
    }
    if (company.stage === 'defend') {
      company.lastStand = true;
      company.heart = 0.7;
      return;
    }
    company.routed = true;
    onRout(company);
    turnTo(company, 'withdraw');
  }

  function standing(company: Company): number {
    let count = 0;
    for (const f of company.members) if (f.alive && f.enlisted && !f.grave && !f.home && !f.fled) count++;
    return count;
  }

  function advance(company: Company, dt: number): void {
    const { clan, against } = company;
    const hearth = field.hearth(clan);
    company.age += dt;
    company.since += dt;
    company.heart = steadied(company.heart, dt, !!company.captain?.fit);
    if (company.captain && (!company.captain.alive || !company.captain.enlisted)) {
      const heir = ablest(company.members);
      company.captain = null;
      if (heir >= 0 && company.stage === 'defend') company.captain = company.members[heir];
    }
    if (company.stage !== 'defend' && company.stage !== 'withdraw' && (!against || against.fallen)) {
      company.won = company.stage !== 'muster';
      turnTo(company, 'withdraw');
    }
    if (company.stage !== 'withdraw' && company.stage !== 'muster' && !company.lastStand && (wavers(company.heart) || (company.stage !== 'defend' && breaksOff(company.lost - company.forgiven, company.raised - company.forgiven, field.doctrine(clan))))) rout(company);
    recentre(company);
    const left = standing(company);
    switch (company.stage) {
      case 'muster': {
        company.facing = Math.atan2(field.hearth(against).x - hearth.x, field.hearth(against).z - hearth.z);
        const posted = company.members.filter((f) => f.stand).length;
        if ((posted >= company.members.length * 0.85 && company.since > 7) || company.since > 34) {
          for (const f of company.members) if (!f.ready) roster.discharge(f);
          if (posted < 3 || !plan(company)) {
            turnTo(company, 'withdraw');
            break;
          }
          buildRam(company);
          turnTo(company, 'march');
          say(company, `Marching on ${against.name}`);
          field.sfx('horn', 0.8);
          field.herald({ kind: 'march', by: clan, on: against, size: company.members.length }, company.centre);
        }
        break;
      }
      case 'march': {
        const fighting = company.members.some((f) => f.foe);
        placeOn(company.road, company.head, 0, place);
        const lag = gap(company.centre, place);
        if (!fighting && lag < 2.2 + company.members.length * 0.24) company.head += dt * (company.order === 'raid' ? 1.75 : 1.42);
        if (company.head >= company.halt || company.since > 160) {
          const there = field.hearth(against);
          placeOn(company.road, company.head, 0, place);
          company.facing = Math.atan2(there.x - place.x, there.z - place.z);
          company.centre = { x: place.x, z: place.z };
          turnTo(company, 'array');
          if (company.order === 'raid') break;
          field.sfx('horn', 1);
          field.herald({ kind: 'siege', by: clan, on: against }, { x: place.x, z: place.z, half: 9 });
          say(company, 'Drawing up in line, more or less');
        }
        break;
      }
      case 'array': {
        placeOn(company.road, company.halt, 0, place);
        company.centre = { x: place.x, z: place.z };
        if (company.since < (company.order === 'raid' ? 0.6 : 4.5)) break;
        turnTo(company, 'assault');
        field.sfx('horn', 0.7);
        say(company, company.order === 'raid' ? `Shopping in ${against.name}` : `Storming ${against.name}`);
        for (const f of company.members) {
          f.m.hop = 0.3;
          f.torch = f.rank !== 'bow' && f.rank !== 'captain' && realm.chance(field.doctrine(clan).arson);
        }
        volley(company);
        if (field.works.ready(clan)) unleash(company);
        break;
      }
      case 'assault': {
        company.aimed -= dt;
        if (!stands(company.target, against) || company.aimed <= 0) {
          const before = company.target;
          company.aimed = 14;
          company.target = pickTarget(company);
          if (before?.b !== company.target?.b || before?.post !== company.target?.post || !before) for (const f of company.members) f.stand = null;
        }
        const sated = company.order === 'raid' && (company.members.filter((f) => f.spoil).length >= left || (!company.target?.pile && company.razed > 0));
        const content = company.order !== 'raid' && company.razed >= appetite(realm.day);
        if (left === 0 || !company.target || company.since > patienceFor(company.order) || sated || content) {
          company.won = company.razed > 0 || company.members.some((f) => f.spoil);
          turnTo(company, 'withdraw');
        }
        break;
      }
      case 'defend': {
        const foe = nearestFoe(company);
        if (foe) {
          company.quiet = 0;
          company.facing = Math.atan2(foe.x - hearth.x, foe.z - hearth.z);
          const out = Math.min(6.5, Math.max(2, gap(foe, hearth) - 3));
          company.centre = { x: hearth.x + Math.sin(company.facing) * out, z: hearth.z + Math.cos(company.facing) * out };
          if (!company.lastStand && realm.day >= CONQUEST_FROM && cornered(left, company.raised) && gap(foe, hearth) < 9) {
            company.lastStand = true;
            company.heart = Math.max(company.heart, 0.8);
            say(company, 'Standing by the Hearth, and staying there');
            field.sfx('horn', 0.9);
          }
        } else company.quiet += dt;
        if (company.quiet > 5) {
          company.won = company.lost < company.raised * 0.6;
          for (const f of company.members) roster.discharge(f);
          company.stage = 'over';
        }
        break;
      }
      case 'withdraw':
        if (company.since > 130) for (const f of company.members) roster.discharge(f);
        break;
    }
    if (!company.members.length) company.stage = 'over';
  }

  function nearestFoe(company: Company): Point | null {
    const hearth = field.hearth(company.clan);
    let best: Point | null = null;
    let least = LEASH;
    for (const other of active) {
      if (!other.alive || other.clan === company.clan || other.home || other.fled || other.company?.stage === 'withdraw' || !field.hostile(company.clan, other.clan)) continue;
      const away = gap(other, hearth);
      if (away < least) {
        least = away;
        best = other;
      }
    }
    for (const giant of field.works.abroad) {
      const away = gap(giant, hearth);
      if (!giant.alive || !menaces(giant, company.clan) || away >= least) continue;
      least = away;
      best = giant;
    }
    return best;
  }

  const unleashed: ReturnType<Field['works']['unleash']>[] = [];
  function unleash(company: Company): void {
    const actor = field.works.unleash(company.clan, company.against);
    if (!actor) return;
    unleashed.push(actor);
    field.sfx('roar', 0.8);
  }

  function* singAbout(m: Meeple, clan: Clan): Task {
    const hearth = field.hearth(clan);
    try {
      m.busy = 'sing';
      m.doing = 'Singing about it already';
      const spot = realm.grassNear(hearth, 2, realm.passable) ?? [clan.i + 1, clan.j + 1];
      yield* realm.walkTo(m, spot[0], spot[1]);
      realm.faceTo(m, hearth.x, hearth.z);
      for (let k = 0; k < 3; k++) {
        yield* realm.doAct(m, realm.chance(0.5) ? 'dance' : 'jump', realm.rr(1.6, 2.6));
        realm.emote(m, realm.pick(['music', 'star', 'mug']), 1.4);
      }
    } finally {
      m.act = null;
    }
  }

  function finish(company: Company): void {
    if (company.ram) realm.scene.remove(company.ram.mesh);
    company.ram = null;
    onOver(company);
    if (!company.won || company.clan.fallen) return;
    let singers = 0;
    for (const m of realm.meeples) {
      if (m.clan !== company.clan || m.age < 1 || m.inside || !['', 'idle', 'work', 'war'].includes(m.busy) || roster.all.get(m)?.company?.stage === 'defend' || singers >= 8 || gap(m, field.hearth(company.clan)) > 12) continue;
      singers++;
      realm.within(company.clan, () => {
        realm.claim(m, singAbout(m, company.clan));
        m.co.next(0);
      });
    }
  }

  return {
    engaged,
    get bloodied() {
      return bloodied;
    },
    ableIn,
    raise(clan, against, order, size) {
      const people = ableIn(clan).sort((a, b) => roster.of(b).hp / roster.of(b).full - roster.of(a).hp / roster.of(a).full).slice(0, size);
      if (people.length < 3) return null;
      field.sfx('arm', 0.7);
      return form(clan, against, order, 'muster', people);
    },
    rouse(clan, against, most) {
      const guard = companies.find((company) => company.clan === clan && company.stage === 'defend');
      const hearth = field.hearth(clan);
      const people = ableIn(clan).sort((a, b) => gap(a, hearth) - gap(b, hearth)).slice(0, Math.max(0, most - (guard?.raised ?? 0)));
      if (guard) {
        if (people.length) join(guard, people);
        return guard;
      }
      if (!people.length) return null;
      field.sfx('horn', 1);
      return form(clan, against, 'rally', 'defend', people);
    },
    recall(company, won) {
      if (company.stage === 'withdraw' || company.stage === 'over' || company.stage === 'defend') return;
      company.won ||= won;
      turnTo(company, 'withdraw');
    },
    guardOf: (clan) => companies.find((company) => company.clan === clan && company.stage === 'defend') ?? null,
    abroad: (clan) => companies.find((company) => company.clan === clan && company.stage !== 'defend' && company.stage !== 'over') ?? null,
    hurt,
    mourned(f) {
      f.alive = false;
      const { company } = f;
      if (!company) return;
      company.lost++;
      jolt(company, 'comrade');
      if (company.captain === f) jolt(company, 'captain');
    },
    sim(dt) {
      active.length = engaged.length = 0;
      for (const company of companies) {
        for (let k = company.members.length - 1; k >= 0; k--) {
          const f = company.members[k];
          if (!f.alive || !f.enlisted || f.company !== company || f.m.dead) company.members.splice(k, 1);
        }
        for (const f of company.members) if (f.ready) active.push(f);
      }
      for (const company of companies) {
        if (company.stage === 'over') continue;
        advance(company, dt);
        pushRam(company, dt);
        const crew = crewUp(company, dt);
        for (let k = 0; k < company.members.length; k++) {
          const f = company.members[k];
          if (f.ready && f.alive && f.enlisted && !crew?.has(f)) act(f, company, k, dt);
        }
      }
      if (active.length) jostle(dt);
      for (let k = companies.length - 1; k >= 0; k--) {
        if (companies[k].stage !== 'over') continue;
        const [done] = companies.splice(k, 1);
        finish(done);
      }
    },
    update(dt, now) {
      for (let k = unleashed.length - 1; k >= 0; k--) if (unleashed[k].update(dt, dt, now)) unleashed.splice(k, 1);
      const dark = realm.nightF > 0.35;
      for (const company of companies) {
        const { ram } = company;
        if (ram) {
          const thrust = ram.blow > 0 ? Math.sin((1 - ram.blow / 0.5) * Math.PI) * 0.34 : 0;
          ram.mesh.position.set(ram.x + Math.sin(ram.face) * thrust, 0, ram.z + Math.cos(ram.face) * thrust);
          ram.mesh.rotation.y = ram.face;
          if (ram.idle > 0) ram.mesh.scale.setScalar(Math.max(0.05, 1 - ram.idle / 5) * RAM_SIZE);
        }
        company.members.forEach((f, k) => {
          if (!f.ready || !f.m.g.visible) return;
          const bearing = f.torch || (dark && k % 2 === 1 && f.rank !== 'bow' && !f.home);
          const own = f.torch;
          f.torch = bearing;
          field.armoury.show(f, now);
          f.torch = own;
          const height = f.perch ? f.perch.height : 0;
          if (height) f.m.g.position.y = height;
          if (f.lunge > 0) {
            f.m.g.position.x += Math.sin(f.face) * f.lunge * 0.6;
            f.m.g.position.z += Math.cos(f.face) * f.lunge * 0.6;
          }
          if (!bearing) return;
          const turn = f.m.g.rotation.y;
          const x = f.x + Math.cos(turn) * 0.24 + Math.sin(turn) * 0.12;
          const z = f.z - Math.sin(turn) * 0.24 + Math.cos(turn) * 0.12;
          field.flames.lick(x, 0.6, z, 0.17, f.m.id);
          field.flames.shine(x, 0.66, z, 1.1 + realm.nightF * 0.9, 0.14 + realm.nightF * 0.4);
          field.flames.pool(x, z, 4.2, 0.36 * realm.nightF);
        });
      }
    },
  };
}
