import { decide, type Outlook, type Rival } from '../clans/doctrine.ts';
import { createFeud, type Feud, TEMPERS } from '../clans/feud.ts';
import { commonCause } from '../clans/pacts.ts';
import type { Outpost } from '../land/frontier.ts';
import type { Clan, Meeple, Point } from '../realm.ts';
import { ringAlarm } from './alarm.ts';
import { placeOn, pave } from './column.ts';
import type { Companies, Company } from './company.ts';
import { coverNear } from './cover.ts';
import { defect } from './engine.ts';
import { type Field, gap, type Task } from './field.ts';
import { bandSize, CONQUEST_FROM, fairHour, fervour, looming, musterers, restless, spent, truceDays } from './outlook.ts';
import { columnsFor, diversion, meetingPoint, replyTo } from './tactics.ts';
import { reconciliation, type Side, type Terms, weigh, wording, yields } from './terms.ts';

export type Council = {
  readonly feud: Feud;
  readonly conquerors: ReadonlyMap<Clan, Clan>;
  hostile(a: Clan, b: Clan): boolean;
  strength(clan: Clan): number;
  lost(clan: Clan, by: Clan | null): void;
  burnt(): void;
  over(company: Company): void;
  routed(company: Company): void;
  sighted(clan: Clan, company: Company): void;
  day(): void;
  sim(dt: number): void;
};

type Affairs = { marched: number; losses: number[]; pressed: number; attacked: number; cowed: number; sortied: number; aided: number };

const TICK = 2;
const FIRST_MARCH = 1.7;
const NEIGHBOURS = 17;
const OUTSKIRTS = 13;
const MEMORY = 1.6;
const SPAN = 26;
const GRACE = 12;
const WORTHY = 6;
const SPOILS = 4;
const PACT_DAYS = 5;
const HUNGRY_FOR = 3;
const SORTIE_REST = 0.7;
const AID_REST = 0.6;
const MARKET_ROAD = 0.3;
const CLEAR_OF_TOWN = 7;
const UNTROUBLED = 1;
const HOME_ORDERS = new Set(['meet', 'waylay']);
const TOWNBOUND = new Set(['raid', 'siege', 'crusade']);

export function createCouncil(field: Field, companies: Companies): Council {
  const { realm } = field;
  const { clans } = realm;
  const tempers = clans.map((clan) => TEMPERS.find((temper) => temper.name === clan.temper) ?? TEMPERS[2]);
  const feud = createFeud(tempers);
  const affairs = new Map<Clan, Affairs>(clans.map((clan) => [clan, { marched: realm.clock, losses: [], pressed: 0, attacked: 0, cowed: 0, sortied: 0, aided: 0 }]));
  const conquerors = new Map<Clan, Clan>();
  const truces = new Map<number, number>();
  const treaties = new Map<number, number>();
  const sealed = new Set<number>();
  const mourned = new Map<Clan, number>(clans.map((clan) => [clan, 0]));
  const pair = (a: Clan, b: Clan) => Math.min(a.id, b.id) * clans.length + Math.max(a.id, b.id);
  const bonded = new Set<number>();
  const friends = (a: Clan, b: Clan) => bonded.has(pair(a, b));
  const pacts = new Map<number, { against: Clan; until: number }>();
  const pacted = (a: Clan, b: Clan) => {
    const pact = pacts.get(pair(a, b));
    return !!pact && !pact.against.fallen && pact.until > realm.clock;
  };
  const allied = (a: Clan, b: Clan) => friends(a, b) || pacted(a, b);
  const sworn = (a: Clan, b: Clan) => allied(a, b) || (truces.get(pair(a, b)) ?? 0) > realm.clock;
  const enmity = new Uint8Array(clans.length * clans.length);
  let wait = 1;
  let turn = 0;
  let decay = 20;
  let ashes = 0;

  const alive = () => clans.filter((clan) => !clan.fallen);
  const atWar = (a: Clan, b: Clan) => feud.stance(a.id, b.id) === 'war';
  const days = (since: number) => (realm.clock - since) / realm.DAY;

  function refresh(): void {
    enmity.fill(0);
    for (const a of clans) for (const b of clans) if (a !== b && atWar(a, b)) enmity[a.id * clans.length + b.id] = 1;
    for (const { clan, against, stage } of field.companies) {
      if (!against || stage === 'over') continue;
      enmity[clan.id * clans.length + against.id] = enmity[against.id * clans.length + clan.id] = 1;
    }
  }

  const strength = (clan: Clan) => {
    let sum = 0;
    for (const m of realm.meeples) {
      if (m.clan !== clan || m.age < 1) continue;
      const f = field.roster.all.get(m);
      sum += (m.elder ? 0.3 : 1) * (f ? f.hp / f.full : 1);
    }
    return sum + field.walls.standing(clan) * 0.05;
  };

  function purse(clan: Clan) {
    return realm.within(clan, () => ({ wood: realm.stock.wood, stone: realm.stock.stone, food: realm.stock.food }));
  }

  function openWar(by: Clan, on: Clan): void {
    if (atWar(by, on)) return;
    for (let k = 0; k < 6 && !atWar(by, on); k++) feud.slight(by.id, on.id, 'siege');
    field.herald({ kind: 'war', by, on }, field.hearth(by));
  }

  function settle(beaten: Clan, victor: Clan, terms: Terms): void {
    if (terms.kind === 'refused') return;
    feud.settle(beaten.id, victor.id);
    truces.set(pair(beaten, victor), realm.clock + truceDays(fervour(realm.day)) * realm.DAY);
    if (terms.kind === 'tribute') {
      feud.please(beaten.id, victor.id, 'tribute');
      const { goods } = terms;
      const move = (clan: Clan, sign: number) =>
        realm.within(clan, () => {
          realm.stock.wood += goods.wood * sign;
          realm.stock.stone += goods.stone * sign;
          realm.stock.food += goods.food * sign;
          realm.updPile();
        });
      move(beaten, -1);
      move(victor, 1);
    }
    for (const company of field.companies) if ((company.clan === beaten && company.against === victor) || (company.clan === victor && company.against === beaten)) companies.recall(company, company.clan === victor);
    for (const clan of [beaten, victor]) affairs.get(clan).marched = realm.clock;
    const key = pair(beaten, victor);
    treaties.set(key, (treaties.get(key) ?? 0) + 1);
    if (befriend(beaten, victor)) return;
    field.herald({ kind: 'peace', by: beaten, on: victor, terms: wording(terms.kind === 'tribute' ? terms.goods : undefined) }, field.hearth(victor));
  }

  function befriend(a: Clan, b: Clan): boolean {
    const headcount = (clan: Clan) => realm.meeples.reduce((sum, m) => sum + (m.clan === clan ? 1 : 0), 0);
    const ours = headcount(a);
    const theirs = headcount(b);
    const chance = reconciliation({
      day: realm.day, odds: companies.ableIn(a).length / Math.max(1, companies.ableIn(b).length), losses: mourned.get(a) + mourned.get(b), people: ours + theirs,
      mercy: (tempers[a.id].mercy + tempers[b.id].mercy) / 2, treaties: treaties.get(pair(a, b)) ?? 0, burnt: ashes,
    });
    if (!realm.chance(chance)) return false;
    bonded.add(pair(a, b));
    feud.please(a.id, b.id, 'wedding');
    const wed = marry(a, b);
    field.herald({ kind: 'peace', by: a, on: b, terms: wed ? `${wed} are to be married, and both families have been asked to leave the axes outside` : 'both sides have counted the graves and had enough' }, field.hearth(b));
    return true;
  }

  function marry(a: Clan, b: Clan): string | null {
    const single = (clan: Clan) => companies.ableIn(clan).find((m) => !m.partner && !m.inside && ['', 'idle', 'work'].includes(m.busy));
    const one = single(a);
    const two = single(b);
    if (!one || !two) return null;
    defect(realm, one, b);
    one.partner = two;
    two.partner = one;
    realm.bond(one, two, 9);
    if (two.home?.done && two.home.residents.length < two.home.T.cap) {
      one.home = two.home;
      two.home.residents.push(one);
    }
    realm.emote(two, 'heart', 3);
    travel(one, b, `Walking to ${b.name}, to be married`);
    return `${one.name} and ${two.name}`;
  }

  function travel(m: Meeple, to: Clan, doing: string): void {
    realm.within(to, () => {
      realm.claim(m, journey(m, to, doing));
      m.co.next(0);
    });
  }

  function* journey(m: Meeple, to: Clan, doing: string): Task {
    m.busy = 'travel';
    m.doing = doing;
    const tiles = field.ways.route(m, field.hearth(to), to, false);
    realm.setCarry(m, 'bindle');
    try {
      if (tiles) for (const { x, z } of field.ways.marks(tiles)) yield* realm.moveTo(m, x, z, 1);
      realm.emote(m, 'heart', 2);
    } finally {
      realm.setCarry(m, null);
    }
  }

  function conquer(victim: Clan, victor: Clan, willingly = false): void {
    const hearth = field.hearth(victim);
    conquerors.set(victim, victor);
    field.herald({ kind: 'peace', by: victim, on: victor, terms: `the last of ${victim.name} take the colours of ${victor.name}` }, field.hearth(victim));
    for (const company of field.companies) {
      if (company.clan === victim) for (const f of company.members) field.roster.discharge(f);
      else if (company.against === victim) companies.recall(company, true);
    }
    for (const m of realm.meeples.filter((one) => one.clan === victim)) {
      const f = field.roster.all.get(m);
      if (f) f.enlisted = false;
      defect(realm, m, victor);
      travel(m, victor, `Walking to ${victor.name} with everything that is left`);
      realm.emote(m, 'wave', 2.4);
    }
    for (const post of field.frontier.heldBy(victim)) field.frontier.seize(post, victor);
    const keep = realm.buildings.find((b) => b.clan === victim && b.type === 'hall' && b.done && !b.outpost);
    if (keep) field.frontier.annex(keep, victor);
    const town = realm.buildings.filter((b) => b.clan === victim && b.done && b.type !== 'field').sort((a, b) => Math.hypot(a.cx - hearth.x, a.cz - hearth.z) - Math.hypot(b.cx - hearth.x, b.cz - hearth.z));
    if (!willingly) for (const b of town.slice(0, SPOILS)) field.town.strike(b, 'torch', 5, victor);
    feud.forget(victim.id);
  }

  function fallen(clan: Clan): boolean {
    const besieger = field.companies.find((company) => company.against === clan && company.stage === 'assault' && gap(company.centre, field.hearth(clan)) < 12);
    if (!besieger || realm.day < CONQUEST_FROM) return false;
    const guard = companies.guardOf(clan);
    const adults = realm.meeples.reduce((sum, m) => sum + (m.clan === clan && m.age >= 1 && !m.elder ? 1 : 0), 0);
    const standing = guard?.members.reduce((sum, f) => sum + (f.fit ? 1 : 0), 0) ?? companies.ableIn(clan).length;
    const besiegers = besieger.members.reduce((sum, f) => sum + (f.fit && !f.home ? 1 : 0), 0);
    if (besiegers <= standing || !yields(standing, adults, realm.buildings.reduce((sum, b) => sum + (b.clan === clan && b.done && !b.outpost && b.type !== 'field' ? 1 : 0), 0))) return false;
    conquer(clan, besieger.clan);
    return true;
  }

  function defend(clan: Clan): boolean {
    const affair = affairs.get(clan);
    const hearth = field.hearth(clan);
    let pressed: Company | null = null;
    for (const company of field.companies) {
      if (company.against !== clan || company.stage === 'withdraw' || company.stage === 'muster' || company.stage === 'over' || company.stage === 'defend' || company.stage === 'lurk' || company.order === 'prey') continue;
      if (!(TOWNBOUND.has(company.order) && company.stage === 'assault') && gap(company.centre, hearth) > OUTSKIRTS) continue;
      if (!pressed || company.members.length > pressed.members.length) pressed = company;
    }
    const giant = field.works.abroad.find((one) => one.alive && one.clan && one.clan !== clan && atWar(one.clan, clan) && gap(one, hearth) < OUTSKIRTS);
    if (!pressed && !giant) return false;
    ringAlarm(clan, pressed?.centre ?? giant, realm.clock);
    if (!companies.guardOf(clan)) {
      affair.attacked++;
      affair.pressed = realm.clock;
    }
    if (affair.cowed > realm.clock) {
      shelter(clan, true);
      return true;
    }
    companies.rouse(clan, pressed?.clan ?? giant.clan, pressed ? musterers(pressed.raised, pressed.order, realm.clock - affair.pressed) : 10);
    shelter(clan, false);
    if (pressed && pressed.order !== 'raid') {
      if (field.doctrine(clan).nerve < 0.7) for (const away of companies.afield(clan)) if (!HOME_ORDERS.has(away.order) && away.stage !== 'assault' && away.stage !== 'battle') companies.recall(away, false);
      callAllies(clan, pressed);
    }
    return true;
  }

  const room = (clan: Clan) => companies.afield(clan).length < columnsFor(companies.ableIn(clan).length + companies.afield(clan).reduce((sum, one) => sum + one.members.length, 0), realm.day);

  function callAllies(clan: Clan, attacker: Company): void {
    for (const ally of alive()) {
      if (ally === clan || ally === attacker.clan || !allied(ally, clan) || allied(ally, attacker.clan)) continue;
      const affair = affairs.get(ally);
      const able = companies.ableIn(ally).length;
      if (days(affair.aided) < AID_REST || able < 6 || companies.guardOf(ally) || !room(ally)) continue;
      const relief = companies.raise(ally, attacker.clan, 'relief', Math.ceil(able * 0.5), { at: field.hearth(clan), quarry: attacker });
      if (!relief) continue;
      affair.aided = realm.clock;
      openWar(ally, attacker.clan);
    }
  }

  function marchTogether(leader: Clan, on: Clan): void {
    for (const ally of alive()) {
      if (ally === leader || ally === on || !allied(ally, leader) || allied(ally, on) || companies.guardOf(ally) || companies.afield(ally).length) continue;
      const able = companies.ableIn(ally).length;
      const affair = affairs.get(ally);
      if (able < 7 || days(affair.marched) < 1) continue;
      if (!companies.raise(ally, on, 'siege', bandSize(able, 0.5, 'siege', 1))) continue;
      affair.marched = realm.clock;
      openWar(ally, on);
    }
  }

  function sighted(clan: Clan, company: Company): void {
    if (company.against !== clan || company.order === 'prey' || companies.afield(clan).some((one) => HOME_ORDERS.has(one.order))) return;
    const able = companies.ableIn(clan).length;
    if (able < 5) return;
    const { road: laid, head, centre, aim } = company;
    const tiles = laid ? null : field.ways.route(field.hearth(company.clan), aim?.at ?? field.hearth(clan), company.clan, true);
    const road = laid ?? (tiles && tiles.length > 5 ? pave(field.ways.marks(tiles)) : null);
    if (!road) return;
    const at = placeOn(road, aim?.outpost ? road.length - 2 : meetingPoint(road.length, laid ? head : 0, laid ? 7 : 1), 0, { x: 0, z: 0, face: 0 });
    const cover = coverNear(realm, field.ways, at, clan);
    const near = gap(at, field.hearth(clan));
    if (near < 4) return;
    const reply = replyTo({ odds: (able * 0.85) / Math.max(1, company.members.length), temper: clan.temper, walls: field.walls.standing(clan), away: gap(centre, field.hearth(clan)), night: realm.nightF > 0.5, covert: !!cover });
    if (reply === 'hold') return;
    const spot: Point = reply === 'waylay' ? cover : { x: at.x, z: at.z };
    companies.raise(clan, company.clan, reply, Math.min(able - 1, Math.ceil(company.members.length * 1.15) + 1), { at: spot, quarry: company });
  }

  function sideline(clan: Clan): void {
    const affair = affairs.get(clan);
    const able = companies.ableIn(clan).length;
    if (able < 6 || days(affair.sortied) < SORTIE_REST || !room(clan) || companies.afield(clan).some((one) => one.order === 'seize' || one.order === 'prey')) return;
    const hearth = field.hearth(clan);
    const targets = alive()
      .filter((other) => other !== clan && atWar(clan, other) && !sworn(clan, other))
      .flatMap((other) => field.frontier.heldBy(other))
      .filter((post) => days(post.taken) > UNTROUBLED)
      .sort((a, b) => gap(a, hearth) - gap(b, hearth));
    const { aggression, prizes } = field.doctrine(clan);
    const worked = prizes[0] === 'pantry' && realm.phase() === 'work' ? targets.find((post) => post.hands.size > 0) : undefined;
    const target = worked ?? targets[0];
    if (!target || !realm.chance(0.25 + aggression * 0.5)) return;
    affair.sortied = realm.clock;
    const size = Math.max(3, Math.min(6, Math.round(able * (0.25 + aggression * 0.15))));
    const track = worked ? cartTrack(clan, worked) : null;
    if (track) companies.raise(clan, target.clan, 'prey', Math.min(4, size), { at: track });
    else companies.raise(clan, target.clan, 'seize', size, { at: target, outpost: target });
  }

  function cartTrack(clan: Clan, post: Outpost): Point | null {
    const tiles = realm.within(post.clan, () => realm.astar(realm.tI(post.x), realm.tJ(post.z), realm.hearth.i, realm.hearth.j + 1));
    if (!tiles || tiles.length < 9) return null;
    const [i, j] = tiles[Math.floor(tiles.length * MARKET_ROAD)];
    const at = { x: realm.wx(i), z: realm.wz(j) };
    if (gap(at, field.hearth(post.clan)) < CLEAR_OF_TOWN) return null;
    return coverNear(realm, field.ways, at, clan) ?? at;
  }

  function swearPacts(): void {
    const living = alive();
    if (living.length < 3) {
      pacts.clear();
      return;
    }
    const powers = living.map((clan) => ({ id: clan.id, strength: strength(clan), foes: living.filter((other) => other !== clan && atWar(clan, other)).map((other) => other.id) }));
    living.forEach((a, k) => {
      for (let n = k + 1; n < living.length; n++) {
        const b = living[n];
        if (allied(a, b)) continue;
        const cause = commonCause(powers[k], powers[n], powers);
        if (cause === null) continue;
        pacts.set(pair(a, b), { against: clans[cause], until: realm.clock + PACT_DAYS * realm.DAY });
        feud.settle(a.id, b.id);
        field.herald({ kind: 'peace', by: a, on: b, terms: `a pact against ${clans[cause].name}, to be regretted later` }, field.hearth(b));
        return;
      }
    });
  }

  function takeIn(clan: Clan): void {
    const people = (one: Clan) => realm.meeples.reduce((sum, m) => sum + (m.clan === one ? 1 : 0), 0);
    const [strongest] = alive().filter((other) => other !== clan).sort((a, b) => people(b) - people(a));
    if (strongest && spent(people(clan), people(strongest), realm.day)) conquer(clan, strongest, true);
  }

  function fallOut(): void {
    const [a, b, ...others] = alive();
    if (!a || !b || others.length || allied(a, b) || atWar(a, b) || (truces.get(pair(a, b)) ?? 0) > realm.clock || !restless(2, realm.day)) return;
    openWar(strength(a) > strength(b) ? a : b, strength(a) > strength(b) ? b : a);
  }

  function desert(clan: Clan): void {
    if ((clan.unfed ?? 0) < HUNGRY_FOR) return;
    const refuge = alive()
      .filter((other) => other !== clan && !atWar(clan, other) && !(other.unfed ?? 0))
      .sort((a, b) => purse(b).food - purse(a).food)[0];
    const leaver = companies.ableIn(clan).find((m) => !m.partner && !m.inside && ['', 'idle', 'work'].includes(m.busy));
    if (!refuge || !leaver || companies.ableIn(clan).length < 4) return;
    defect(realm, leaver, refuge);
    travel(leaver, refuge, `Walking to ${refuge.name}, where there is said to be soup`);
  }

  function shelter(clan: Clan, everyone: boolean): void {
    for (const m of realm.meeples) {
      if (m.clan !== clan || m.inside || m.riding || ['war', 'hide', 'flee', 'fire'].includes(m.busy)) continue;
      if (!everyone && m.age >= 1 && !m.elder && (field.roster.all.get(m)?.hp ?? 9) > 3) continue;
      realm.within(clan, () => {
        realm.claim(m, hide(m, clan));
        m.co.next(0);
      });
    }
  }

  function* hide(m: Meeple, clan: Clan): Task {
    const stride = m.speed;
    try {
      m.busy = 'hide';
      m.speed = stride * 1.3;
      m.doing = m.elder ? 'Leaving at a dignified run' : 'Running home, screaming politely';
      realm.setCarry(m, null);
      realm.emote(m, 'exclaim', 1.4);
      const keep = realm.buildings.find((b) => b.clan === clan && b.type === 'hall' && b.done && !b.scrapped);
      const den = keep && gap({ x: keep.cx, z: keep.cz }, m) < 14 ? keep : m.home;
      if (den?.done && (yield* realm.enterB(m, den))) m.doing = 'Hiding under the bed';
      else m.doing = 'Being somewhere else';
      do yield* realm.wait(2.5);
      while (field.threatened(field.hearth(clan), clan, OUTSKIRTS));
      yield* realm.goOut(m);
    } finally {
      m.speed = stride;
    }
  }

  function outlook(clan: Clan): Outlook {
    const affair = affairs.get(clan);
    const zeal = fervour(realm.day);
    const here = field.hearth(clan);
    const living = alive();
    const usual = living.reduce((sum, one) => sum + strength(one), 0) / living.length;
    const rivals: Rival[] = alive()
      .filter((other) => other !== clan && !sworn(clan, other) && (realm.day > GRACE || companies.ableIn(other).length >= WORTHY))
      .map((other) => {
        const goods = purse(other);
        return { clan: other.id, strength: strength(other), distance: gap(here, field.hearth(other)) * (SPAN / realm.N), atWar: atWar(clan, other), creation: Math.max(field.works.of(other).progress, looming(strength(other), usual)), wealth: goods.food + goods.wood + goods.stone };
      });
    return {
      strength: companies.ableIn(clan).length * zeal,
      food: purse(clan).food,
      mouths: realm.meeples.reduce((sum, m) => sum + (m.clan === clan ? 1 : 0), 0),
      underAttack: !!companies.guardOf(clan),
      recentLosses: affair.losses.length / zeal ** 2,
      daysSinceMarch: days(affair.marched) * zeal,
      creationReady: field.works.ready(clan),
      rivals,
    };
  }

  function rivalOf(clan: Clan): Clan | null {
    const here = field.hearth(clan);
    const dread = (other: Clan) => gap(here, field.hearth(other)) - (atWar(clan, other) ? 1000 : 0);
    return alive().filter((other) => other !== clan && !sworn(clan, other)).sort((a, b) => dread(a) - dread(b))[0] ?? null;
  }

  function rule(clan: Clan): void {
    const affair = affairs.get(clan);
    affair.losses = affair.losses.filter((at) => days(at) < MEMORY);
    if (fallen(clan) || defend(clan)) return;
    const doctrine = field.doctrine(clan);
    const zeal = fervour(realm.day);
    const decision = decide(outlook(clan), doctrine);
    if ((doctrine.walls >= 0.5 && realm.day >= 3) || decision.order === 'fortify' || affair.attacked >= 2) {
      const rival = rivalOf(clan);
      if (!field.walls.begun(clan) && realm.buildings.filter((b) => b.clan === clan && b.done).length >= 5) field.walls.begin(clan, rival);
      field.walls.hand(clan, rival, days(affair.pressed) < 1.5 && affair.attacked > 0);
    }
    if (decision.target === null) {
      sideline(clan);
      return;
    }
    const other = clans[decision.target];
    if (decision.order === 'sue') {
      const terms = weigh(side(clan), side(other), zeal);
      if (terms.kind !== 'refused') settle(clan, other, terms);
      return;
    }
    if (!decision.march || realm.day + realm.dayT() - 1 < FIRST_MARCH || companies.afield(clan).some((one) => TOWNBOUND.has(one.order)) || !room(clan) || !fairHour(decision.order, realm.dayT())) {
      sideline(clan);
      return;
    }
    const decoys = decision.order === 'raid' ? 0 : diversion(companies.ableIn(clan).length, clan.temper);
    const company = companies.raise(clan, other, decision.order, bandSize(companies.ableIn(clan).length - decoys, decision.share, decision.order, zeal));
    if (!company) return;
    if (decoys) companies.raise(clan, other, 'raid', decoys);
    if (decision.order !== 'raid') marchTogether(clan, other);
    affair.marched = realm.clock;
    openWar(clan, other);
    refresh();
  }

  function side(clan: Clan): Side {
    const { mercy, pride } = tempers[clan.id];
    return { adults: companies.ableIn(clan).length, mercy, pride, purse: purse(clan) };
  }

  function crumble(): void {
    const ruins = realm.buildings.filter((b) => b.clan.fallen && b.done);
    if (ruins.length) field.town.strike(realm.pick(ruins), 'axe', 400, null);
  }

  return {
    feud,
    conquerors,
    hostile: (a, b) => a !== b && enmity[a.id * clans.length + b.id] === 1,
    strength,
    lost(clan, by) {
      affairs.get(clan).losses.push(realm.clock);
      mourned.set(clan, mourned.get(clan) + 1);
      if (by && by !== clan) feud.slight(by.id, clan.id, 'killing');
    },
    burnt() {
      ashes++;
    },
    over(company) {
      if (company.stage !== 'over' || !company.against) return;
      if (company.order === 'raid' && company.spoils.food + company.spoils.wood + company.spoils.stone > 0) feud.slight(company.clan.id, company.against.id, 'theft');
    },
    sighted,
    routed(company) {
      if (company.order === 'rally') affairs.get(company.clan).cowed = realm.clock + 40;
    },
    day() {
      feud.passDay();
      swearPacts();
      for (const clan of alive()) desert(clan);
      for (const clan of alive()) takeIn(clan);
      fallOut();
      const living = alive();
      living.forEach((a, k) => {
        for (const b of living.slice(k + 1)) {
          if (friends(a, b)) {
            if (atWar(a, b)) feud.settle(a.id, b.id);
            feud.please(a.id, b.id, 'trade');
            feud.please(b.id, a.id, 'trade');
            if (living.some((other) => atWar(a, other) && atWar(b, other))) feud.please(a.id, b.id, 'rescue');
            if (feud.stance(a.id, b.id) === 'allied' && !sealed.has(pair(a, b))) {
              sealed.add(pair(a, b));
              marry(b, a);
              field.herald({ kind: 'peace', by: a, on: b, terms: 'an alliance, sworn at both Hearths and toasted at one tavern' }, field.hearth(a));
            }
            continue;
          }
          if (atWar(a, b) || pacted(a, b)) continue;
          let near = Infinity;
          const ours = realm.buildings.filter((one) => one.clan === a && !one.outpost);
          const theirs = realm.buildings.filter((one) => one.clan === b && !one.outpost);
          for (const one of ours) for (const two of theirs) near = Math.min(near, Math.hypot(one.cx - two.cx, one.cz - two.cz));
          const crowded = field.frontier.heldBy(a).some((post) => field.frontier.heldBy(b).some((other) => gap(post, other) < 10));
          if (near < NEIGHBOURS || crowded) feud.slight(a.id, b.id, 'border');
          else if (realm.chance(0.12)) feud.please(a.id, b.id, 'trade');
        }
      });
    },
    sim(dt) {
      refresh();
      wait -= dt;
      if (wait <= 0) {
        const living = alive();
        wait = TICK / Math.max(1, living.length);
        if (living.length > 1) rule(living[turn++ % living.length]);
      }
      decay -= dt;
      if (decay <= 0) {
        decay = 22;
        crumble();
      }
    },
  };
}
