import type { Herald } from '../contracts.ts';
import type { Building, Claim, Clan, Meeple, Point, Realm, Routine } from '../realm.ts';
import { bulk, emptyStore, loadUp, SHIFT_YIELD, type Store } from './cargo.ts';
import { chooseProspects, nextClaim, type Prospect, standFor, type Trade } from './prospects.ts';
import { type Cart, openWagons } from './wagons.ts';

export type Outpost = Prospect & Point & { size: number; clan: Clan | null; b: Building | null; store: Store; hands: Set<Meeple>; claim: Claim | null; fallow: number; since: number; lit: number; taken: number };

export type Frontier = {
  readonly outposts: readonly Outpost[];
  readonly carts: readonly Cart[];
  heldBy(clan: Clan): Outpost[];
  seize(post: Outpost, by: Clan): void;
  annex(b: Building, by: Clan): void;
  scatter(cart: Cart): void;
  sim(dt: number): void;
  update(dt: number, now: number): void;
};

type Errand = Generator<undefined, void, number>;
type Watchful = { danger(at: Point, clan: Clan): boolean };

const SURVEY = 5;
const ROOM = 6;
const WORTH_HAULING = 4;
const SHED = 14;
const SHIFTS = 3;
const BIG = 18;
const RADIUS = 5;
const FALLOW = 70;
const WORN_AFTER = 3;
const STREET = 'the frontier';
const WANTED = { Small: 6, Medium: 9, Large: 12 };
const TOILS: Record<Exclude<Trade, 'watch'>, { act: string; tool: string; role: Meeple['role']; chips: string[]; doing: string }> = {
  mine: { act: 'mine', tool: 'pick', role: 'miner', chips: ['#b07a48', '#8d6a4c', '#ffd98a'], doing: 'Digging ore' },
  farmstead: { act: 'hoe', tool: 'hoe', role: 'farmer', chips: ['#e3c877', '#c9a84a'], doing: 'Bringing in the outlying harvest' },
  lodge: { act: 'chop', tool: 'axe', role: 'woodcutter', chips: ['#d9b27a', '#b5874f'], doing: 'Splitting logs at the camp' },
};
const STORED: Record<keyof Store, string> = { food: 'food', ore: 'ore', wood: 'timber', stone: 'stone' };

export function createFrontier(realm: Realm, herald: Herald, { danger }: Watchful): Frontier {
  const wagons = openWagons(realm);
  const wear = new Map<number, number>();
  const outposts: Outpost[] = [];
  let survey = 2;

  function explore(): void {
    const wooded = new Uint8Array(realm.N * realm.N);
    for (const tree of realm.trees) if (tree && tree.state !== 'gone') wooded[tree.j * realm.N + tree.i] = 1;
    const trees = (i: number, j: number) => {
      let count = 0;
      for (let b = -3; b <= 4; b++) for (let a = -3; a <= 4; a++) if (realm.inb(i + a, j + b)) count += wooded[(j + b) * realm.N + i + a];
      return count;
    };
    const meadow = new Uint8Array(realm.N * realm.N);
    realm.each(() => {
      for (let j = 0; j < realm.N; j++) for (let i = 0; i < realm.N; i++) if (realm.openGrass(i, j)) meadow[j * realm.N + i] = 1;
    });
    const open = (i: number, j: number) => realm.inb(i, j) && meadow[j * realm.N + i] === 1;
    for (const spot of chooseProspects({ size: realm.N, open, trees, veins: realm.veins }, realm.clans, WANTED[realm.size])) {
      const size = spot.kind === 'watch' ? 1 : 2;
      outposts.push({ ...spot, size, x: realm.wx(spot.i) + (size - 1) / 2, z: realm.wz(spot.j) + (size - 1) / 2, clan: null, b: null, store: emptyStore(), hands: new Set(), claim: null, fallow: 0, since: 0, lit: 0, taken: Number.NEGATIVE_INFINITY });
    }
  }

  const heldBy = (clan: Clan) => outposts.filter((post) => post.clan === clan && post.b?.done);

  function stake(post: Outpost, clan: Clan): void {
    if (post.claim) realm.claims.splice(realm.claims.indexOf(post.claim), 1);
    post.claim = { i: post.i, j: post.j, radius: RADIUS, clan };
    realm.claims.push(post.claim);
    post.clan = clan;
    post.since = realm.day;
    realm.drawTurf();
  }

  function vacate(post: Outpost): void {
    if (post.claim) realm.claims.splice(realm.claims.indexOf(post.claim), 1);
    post.claim = post.clan = post.b = null;
    post.store = emptyStore();
    post.fallow = realm.clock + FALLOW;
    realm.drawTurf();
  }

  const goodsLine = (post: Outpost) => {
    const parts = (Object.keys(STORED) as (keyof Store)[]).filter((kind) => post.store[kind] > 0).map((kind) => `${post.store[kind]} ${STORED[kind]}`);
    return parts.length ? `${parts.join(' and ')} waiting for a cart` : 'Nothing waiting for a cart';
  };

  function occupy(post: Outpost, b: Building): void {
    post.b = b;
    b.outpost = true;
    b.report = () => [post.kind === 'watch' ? 'Keeps an eye on the roads' : goodsLine(post), `Held by ${b.clan.name} since day ${post.since}`];
  }

  const vacant = (post: Outpost) => {
    if (post.clan || post.fallow > realm.clock) return false;
    for (let b = 0; b < post.size; b++) for (let a = 0; a < post.size; a++) if (!realm.openGrass(post.i + a, post.j + b)) return false;
    return true;
  };

  function settle(clan: Clan): void {
    const mine = outposts.filter((post) => post.clan === clan);
    if (mine.some((post) => !post.b?.done) || realm.stock.wood < 2 || danger(realm.hearth, clan)) return;
    const people = realm.meeples.reduce((sum, m) => sum + (m.clan === clan ? 1 : 0), 0);
    const post = nextClaim(outposts.filter(vacant), {
      hearth: clan, rivals: realm.clans.filter((other) => other !== clan && !other.fallen), people, day: realm.day, held: mine.map(({ kind }) => kind), temper: clan.temper, hungry: realm.stock.food < people * 0.4,
    });
    if (!post) return;
    const { turn, entry } = standFor(post, post.size, clan);
    if (!realm.reached(entry.i, entry.j)) return;
    stake(post, clan);
    occupy(post, realm.build(post.kind, post.i, post.j, turn, entry, STREET));
  }

  function* flee(m: Meeple): Errand {
    const stride = m.speed;
    try {
      m.busy = 'flee';
      m.doing = 'Running from the cart, which was only a cart';
      m.speed = stride * 1.35;
      realm.emote(m, 'exclaim', 1.6);
      yield* realm.walkNear(m, realm.pile.i, realm.pile.j);
    } finally {
      m.speed = stride;
    }
  }

  const send = (m: Meeple, routine: Routine) =>
    realm.within(m.clan, () => {
      realm.claim(m, routine);
      m.co.next(0);
    });

  function* haul(m: Meeple, post: Outpost): Errand {
    const cart = wagons.hitch(m, loadUp(post.store, ROOM));
    const stride = m.speed;
    try {
      m.doing = `Hauling a cart home from the ${post.b?.T.label ?? 'frontier'}`;
      m.speed = stride * 0.85;
      if (!(yield* realm.walkNear(m, realm.pile.i, realm.pile.j))) return;
      realm.faceTo(m, realm.pile.x, realm.pile.z);
      yield* realm.wait(0.6);
      const { stock } = realm;
      for (const kind of Object.keys(cart.load) as (keyof Store)[]) stock[kind] += cart.load[kind];
      realm.updPile();
      m.hop = 0.3;
      realm.emote(m, cart.load.food ? 'wheat' : cart.load.wood ? 'wood' : 'stone', 1.4);
      wagons.unhitch(cart);
    } finally {
      m.speed = stride;
      cart.m = null;
    }
  }

  function* toil(m: Meeple, post: Outpost): Errand {
    if (post.kind === 'watch') return;
    const { act, tool, chips, doing } = TOILS[post.kind];
    post.hands.add(m);
    try {
      m.doing = `Walking out to the ${post.b.T.label}`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkNear(m, post.i, post.j, post.size)) || post.clan !== m.clan) return;
      m.busy = 'work';
      m.doing = doing;
      for (let shift = 0; shift < SHIFTS && post.clan === m.clan && realm.phase() !== 'night'; shift++) {
        realm.faceTo(m, post.x, post.z);
        realm.setTool(m, tool);
        yield* realm.doAct(m, act, 4.5, () => realm.emit(realm.lerp(m.x, post.x, 0.4), 0.25, realm.lerp(m.z, post.z, 0.4), { n: 3, color: chips, v: 0.9, vy: [0.8, 1.6], size: 0.045, life: [0.3, 0.7] }));
        const made = SHIFT_YIELD[post.kind];
        for (const kind of Object.keys(made) as (keyof Store)[]) post.store[kind] += made[kind];
      }
      realm.setTool(m, null);
      if (post.clan === m.clan && bulk(post.store) >= WORTH_HAULING) yield* haul(m, post);
    } finally {
      post.hands.delete(m);
      realm.setTool(m, null);
    }
  }

  const crew = (clan: Clan) => (realm.meeples.reduce((sum, one) => sum + (one.clan === clan ? 1 : 0), 0) >= BIG ? 2 : 1);

  realm.chores.push((m, offer) => {
    if (m.elder) return;
    for (const post of outposts) {
      if (post.clan !== m.clan || !post.b?.done || post.kind === 'watch' || post.hands.size >= crew(m.clan) || bulk(post.store) > SHED || danger(post, m.clan)) continue;
      offer(11 + (TOILS[post.kind].role === m.role ? 3 : 0) - Math.hypot(m.x - post.x, m.z - post.z) * 0.06, () => toil(m, post));
    }
  });

  realm.on('clanfall', (clan) => {
    for (const post of outposts) if (post.clan === clan && !post.b?.done) vacate(post);
    realm.drawTurf();
  });

  return {
    outposts,
    carts: wagons.carts,
    heldBy,
    seize(post, by) {
      const from = post.clan;
      if (!from || from === by || !post.b?.done || post.b.scrapped) return;
      for (const m of post.hands) send(m, flee(m));
      realm.cede(post.b, by);
      occupy(post, post.b);
      stake(post, by);
      post.taken = realm.clock;
      herald({ kind: 'seized', building: post.b, by, from }, { x: post.x, z: post.z });
    },
    annex(b, by) {
      const from = b.clan;
      const post: Outpost = { i: b.i0, j: b.j0, kind: 'watch', size: b.size, x: b.cx, z: b.cz, clan: null, b: null, store: emptyStore(), hands: new Set(), claim: null, fallow: Number.POSITIVE_INFINITY, since: 0, lit: 0, taken: realm.clock };
      outposts.push(post);
      realm.cede(b, by);
      occupy(post, b);
      stake(post, by);
      herald({ kind: 'seized', building: b, by, from }, { x: b.cx, z: b.cz });
    },
    scatter(cart) {
      if (cart.m) send(cart.m, flee(cart.m));
    },
    sim(dt) {
      survey -= dt;
      if (survey <= 0) {
        survey = SURVEY;
        if (!outposts.length) explore();
        for (const post of outposts) if (post.b?.scrapped) vacate(post);
        realm.each(settle);
      }
      wagons.sim(dt, (_cart, i, j) => {
        const tile = j * realm.N + i;
        const worn = (wear.get(tile) ?? 0) + 1;
        wear.set(tile, worn);
        if (worn === WORN_AFTER) realm.tread(i, j, 'the cart track');
      });
    },
    update(dt, now) {
      for (const post of outposts) post.lit = Math.max(0, post.lit - dt);
      wagons.update(now);
    },
  };
}
