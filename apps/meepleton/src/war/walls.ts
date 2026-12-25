import type * as Three from 'three';
import { type Blow, raise, strike, type Structure } from '../clans/ruin.ts';
import type { Clan, Meeple, Point, Realm, Routine } from '../realm.ts';
import { type Field, gap, spareHands } from './field.ts';
import { DUST } from './puffs.ts';
import { bearing, chooseRadius, planRing, type Post, urgency, watchposts } from './rampart.ts';
import type { Barrier } from './ways.ts';

export type WallPost = Post & Point & {
  clan: Clan;
  tower: boolean;
  grass: boolean;
  stage: 0 | 1 | 2;
  broken: boolean;
  blocked: boolean;
  claimed: boolean;
  structure: Structure | null;
  links: { yaw: number; long: number }[];
  yaw: number;
  lift: number;
};

type Ring = { clan: Clan; posts: WallPost[]; masons: number; ruined: boolean; radius: number; rival: Clan | null; toward: number | null };

export type Walls = Barrier & {
  at(i: number, j: number): WallPost | null;
  begin(clan: Clan, rival: Clan | null): void;
  begun(clan: Clan): boolean;
  hand(clan: Clan, rival: Clan | null, urgent: boolean): void;
  hit(post: WallPost, how: Blow, strength: number): boolean;
  smite(at: Point, radius: number, how: Blow, strength: number, spare: Clan | null): void;
  towers(clan: Clan): readonly WallPost[];
  standing(clan: Clan): number;
  crumble(clan: Clan): void;
  update(dt: number): void;
};

type Crowd = { mesh: Three.InstancedMesh; count: number };
type Shape = 'stake' | 'log' | 'block' | 'pillar' | 'frame' | 'arch' | 'door' | 'lookout' | 'keep' | 'pennant';

const MOST = 700;
const HALF_TURN = Math.PI / 2;
export const TOWER_HEIGHT = 0.98;

export function createWalls(realm: Realm, link: { field: Field | null }): Walls {
  const { THREE, scene, part, boxG, cylG } = realm;
  const rings = new Map<Clan, Ring>();
  const held = new Map<number, WallPost>();
  const watch = new Map<Clan, WallPost[]>();
  const nobody: readonly WallPost[] = [];
  let dirty = false;
  const key = (i: number, j: number) => j * realm.N + i;

  const cone = (radius: number, height: number, sides: number) => {
    const geometry = new THREE.ConeGeometry(radius, height, sides);
    geometry.translate(0, height / 2, 0);
    return geometry;
  };
  const stake = (g: Three.Group, x: number, tall: number, paint: string, z = 0) => {
    part(g, cylG(0.062, 0.07, tall, 6), paint, x, 0, z);
    part(g, cone(0.062, 0.12, 6), '#b08d62', x, tall, z);
  };
  const ARCH = '#9a948a';
  const STONE = '#8b857c';
  const patterns: Record<Shape, (g: Three.Group) => void> = {
    stake(g) {
      stake(g, 0.13, 0.56, '#7d5d42');
      stake(g, 0.26, 0.62, '#8a6849');
      stake(g, 0.4, 0.57, '#74563d');
      part(g, boxG(0.5, 0.045, 0.035), '#5d432f', 0.25, 0.36, -0.075);
      part(g, boxG(0.5, 0.045, 0.035), '#5d432f', 0.25, 0.14, -0.075);
    },
    log(g) {
      stake(g, 0, 0.68, '#7a5a40');
    },
    block(g) {
      part(g, boxG(0.52, 0.5, 0.24), ARCH, 0.25, 0, 0);
      part(g, boxG(0.52, 0.08, 0.3), STONE, 0.25, 0, 0);
      part(g, boxG(0.52, 0.05, 0.29), STONE, 0.25, 0.5, 0);
      for (const x of [0.1, 0.36]) part(g, boxG(0.14, 0.13, 0.09), ARCH, x, 0.55, 0.095);
      for (const [x, y] of [[0.12, 0.2], [0.34, 0.32], [0.3, 0.12]]) part(g, boxG(0.12, 0.06, 0.25), '#a9a398', x, y, 0);
    },
    pillar(g) {
      part(g, boxG(0.29, 0.62, 0.29), ARCH);
      part(g, boxG(0.34, 0.06, 0.34), STONE, 0, 0.62, 0);
    },
    frame(g) {
      for (const side of [-1, 1]) {
        part(g, cylG(0.075, 0.09, 1.02, 7), '#6b4c35', side * 0.43, 0, 0);
        part(g, cone(0.085, 0.14, 6), '#b08d62', side * 0.43, 1.02, 0);
      }
      part(g, boxG(1, 0.09, 0.11), '#5d432f', 0, 0.86, 0);
      part(g, boxG(0.86, 0.06, 0.08), '#7d5d42', 0, 0.97, 0);
    },
    arch(g) {
      for (const side of [-1, 1]) {
        part(g, boxG(0.24, 1.02, 0.36), ARCH, side * 0.42, 0, 0);
        part(g, boxG(0.28, 0.07, 0.4), STONE, side * 0.42, 1.02, 0);
      }
      part(g, boxG(0.72, 0.24, 0.3), ARCH, 0, 0.84, 0);
      for (const x of [-0.2, 0, 0.2]) part(g, boxG(0.11, 0.1, 0.28), ARCH, x, 1.08, 0);
    },
    door(g) {
      for (let k = 0; k < 5; k++) part(g, boxG(0.125, 0.78, 0.05), k % 2 ? '#6b4c35' : '#5d432f', -0.26 + k * 0.13, 0, 0);
      for (const y of [0.18, 0.56]) part(g, boxG(0.66, 0.06, 0.07), '#565b60', 0, y, 0);
    },
    lookout(g) {
      for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) part(g, cylG(0.035, 0.05, 1.5, 6), '#6b4c35', x, 0, z);
      part(g, boxG(0.8, 0.06, 0.8), '#8a6849', 0, 0.9, 0);
      for (const side of [-1, 1]) {
        part(g, boxG(0.8, 0.17, 0.04), '#7d5d42', 0, 1, side * 0.38);
        part(g, boxG(0.04, 0.17, 0.8), '#7d5d42', side * 0.38, 1, 0);
        part(g, boxG(0.78, 0.035, 0.035), '#5d432f', 0, 0.45, side * 0.3).rotation.z = side * 0.72;
      }
      part(g, cone(0.6, 0.42, 4), '#5f4a3a', 0, 1.5, 0).rotation.y = Math.PI / 4;
      part(g, cylG(0.014, 0.014, 0.42, 4), '#4a3628', 0, 1.88, 0);
    },
    keep(g) {
      part(g, cylG(0.38, 0.46, 0.94, 9), ARCH);
      part(g, cylG(0.48, 0.5, 0.1, 9), STONE);
      part(g, cylG(0.46, 0.4, 0.09, 9), STONE, 0, 0.88, 0);
      for (let k = 0; k < 6; k++) part(g, boxG(0.16, 0.15, 0.09), ARCH, Math.sin((k * Math.PI) / 3) * 0.41, 0.97, Math.cos((k * Math.PI) / 3) * 0.41).rotation.y = (k * Math.PI) / 3;
      for (const x of [-0.26, 0.26]) for (const z of [-0.26, 0.26]) part(g, cylG(0.025, 0.025, 0.62, 5), '#6b4c35', x, 0.95, z);
      part(g, cone(0.56, 0.5, 9), '#565064', 0, 1.55, 0);
      part(g, cylG(0.014, 0.014, 0.42, 4), '#4a3628', 0, 2, 0);
    },
    pennant(g) {
      const cloth = new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [0.34, -0.1], [0, -0.2]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.012, bevelEnabled: false });
      part(g, cloth, '#ffffff', 0.01, 0, 0);
    },
  };

  const tone = new THREE.Color();
  const crowds = {} as Record<Shape, Crowd>;
  for (const shape of Object.keys(patterns) as Shape[]) {
    const g = new THREE.Group();
    patterns[shape](g);
    realm.bake(g);
    const carved = g.children[0] as Three.Mesh;
    const mesh = new THREE.InstancedMesh(carved.geometry, (carved.material as Three.Material).clone(), MOST);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.visible = false;
    for (let k = 0; k < MOST; k++) mesh.setColorAt(k, tone.set('#ffffff'));
    mesh.count = 0;
    scene.add(mesh);
    crowds[shape] = { mesh, count: 0 };
  }

  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const lean = new THREE.Euler();
  const turn = new THREE.Quaternion();
  const girth = new THREE.Vector3();
  const place = (shape: Shape, x: number, y: number, z: number, yaw: number, wide: number, tall: number, tilt: number, paint: Three.Color) => {
    const crowd = crowds[shape];
    if (crowd.count >= MOST) return;
    lean.set(tilt, yaw, tilt * 0.6);
    crowd.mesh.setMatrixAt(crowd.count, matrix.compose(spot.set(x, y, z), turn.setFromEuler(lean), girth.set(wide, tall, 1)));
    crowd.mesh.setColorAt(crowd.count++, paint);
  };
  const plain = new THREE.Color();
  const flag = new THREE.Color();

  function redraw(): void {
    for (const crowd of Object.values(crowds)) crowd.count = 0;
    for (const ring of rings.values())
      for (const post of ring.posts) {
        if (!post.stage) continue;
        const share = post.structure.hp / post.structure.full;
        const stone = post.stage === 2;
        plain.setScalar(0.42 + 0.58 * share);
        const tall = post.broken ? 0.2 : 0.62 + 0.38 * share;
        const tilt = post.broken ? 0.35 : (1 - share) * 0.12 * (post.i % 2 ? 1 : -1);
        if (post.gate) place(stone ? 'arch' : 'frame', post.x, 0, post.z, post.yaw, 1, post.broken ? 0.4 : 1, tilt, plain);
        else {
          for (const { yaw, long } of post.links) place(stone ? 'block' : 'stake', post.x, 0, post.z, yaw, long, tall, tilt, plain);
          if (post.tower && !post.broken) {
            place(stone ? 'keep' : 'lookout', post.x, 0, post.z, post.yaw, 1, 1, tilt * 0.4, plain);
            place('pennant', post.x, stone ? 2.4 : 2.28, post.z, 0.6, 1, 1, 0, flag.set(post.clan.livery.primary));
          } else place(stone ? 'pillar' : 'log', post.x, 0, post.z, post.yaw, 1, tall, tilt, plain);
        }
      }
    hangDoors();
    for (const { mesh, count } of Object.values(crowds)) {
      mesh.count = count;
      mesh.visible = count > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
  }

  function hangDoors(): void {
    const { door } = crowds;
    door.count = 0;
    plain.set('#ffffff');
    for (const ring of rings.values()) for (const post of ring.posts) if (post.gate && post.stage && !post.broken) place('door', post.x, post.lift * 0.62, post.z, post.yaw, 1, 1 - post.lift * 0.72, 0, plain);
    door.mesh.count = door.count;
    door.mesh.visible = door.count > 0;
    door.mesh.instanceMatrix.needsUpdate = true;
  }

  const paved = (i: number, j: number) => realm.passable(i, j) && !realm.openGrass(i, j) && realm.reached(i, j);

  function approach(clan: Clan, rival: Clan | null, radius: number): number | null {
    if (!rival) return null;
    const { ways, hearth } = link.field;
    const crossing = ways.route(hearth(rival), hearth(clan), rival, true)?.find(([i, j]) => Math.hypot(i - clan.i, j - clan.j) <= radius + 1);
    return bearing(clan, crossing ? { i: crossing[0], j: crossing[1] } : rival);
  }

  function begin(clan: Clan, rival: Clan | null): void {
    if (rings.has(clan)) return;
    const homes = realm.buildings.filter((b) => b.clan === clan && b.type !== 'field' && b.type !== 'pen' && !b.outpost).map((b) => ({ i: b.i0, j: b.j0 }));
    const radius = chooseRadius(realm.N, clan, homes);
    const plan = realm.within(clan, () => {
      realm.computeReach();
      return planRing({ size: realm.N, passable: realm.passable, paved }, clan, radius);
    });
    const posts: WallPost[] = plan.map((post) => ({
      ...post, clan, x: realm.wx(post.i), z: realm.wz(post.j), tower: false, grass: !post.gate, stage: 0, broken: false, blocked: false, claimed: false, structure: null, links: [], yaw: 0, lift: 1,
    }));
    const toward = approach(clan, rival, radius);
    for (const k of watchposts(plan, clan, 4, toward)) posts[k].tower = true;
    const here = new Map(posts.map((post) => [key(post.i, post.j), post]));
    for (const post of posts) {
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          if ((!di && !dj) || !here.has(key(post.i + di, post.j + dj))) continue;
          if (di && dj && (here.has(key(post.i + di, post.j)) || here.has(key(post.i, post.j + dj)))) continue;
          post.links.push({ yaw: Math.atan2(-dj, di), long: di && dj ? Math.SQRT2 : 1 });
        }
      post.yaw = post.links[0]?.yaw ?? Math.atan2(post.i - clan.i, post.j - clan.j) + HALF_TURN;
      if (post.gate) {
        const across = Math.abs(post.i - clan.i) > Math.abs(post.j - clan.j);
        post.yaw = across ? HALF_TURN : 0;
      }
    }
    rings.set(clan, { clan, posts, masons: 0, ruined: false, radius, rival, toward });
    watch.set(clan, []);
  }

  function flood(clan: Clan, skip: number): number {
    const wet = new Uint8Array(realm.N * realm.N);
    const queue = [key(clan.i - 1, clan.j - 1)];
    wet[queue[0]] = 1;
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head] % realm.N;
      const j = Math.floor(queue[head] / realm.N);
      for (let k = 0; k < 4; k++) {
        const ni = i + (k === 0 ? 1 : k === 1 ? -1 : 0);
        const nj = j + (k === 2 ? 1 : k === 3 ? -1 : 0);
        const next = key(ni, nj);
        if (next === skip || !realm.passable(ni, nj) || wet[next]) continue;
        wet[next] = 1;
        queue.push(next);
      }
    }
    return queue.length;
  }

  function shut({ i, j, clan }: WallPost): void {
    for (const m of realm.meeples) {
      if (m.inside || realm.tI(m.x) !== i || realm.tJ(m.z) !== j) continue;
      const inward = Math.atan2(realm.wx(clan.i) - m.x, realm.wz(clan.j) - m.z);
      m.x += Math.sin(inward) * 0.9;
      m.z += Math.cos(inward) * 0.9;
    }
    realm.blockTile(i, j);
  }

  function lose(post: WallPost): void {
    held.delete(key(post.i, post.j));
    post.stage = 0;
    post.claimed = true;
    dirty = true;
  }

  function set(post: WallPost): boolean {
    const { i, j, clan } = post;
    if (post.stage === 0) {
      if (!realm.passable(i, j)) {
        post.claimed = true;
        return false;
      }
      if (!post.gate) {
        const strayed = post.grass && !realm.openGrass(i, j) && realm.reached(i, j) && !held.has(key(i, j));
        if (strayed || flood(clan, key(i, j)) < flood(clan, -1) - 1) post.gate = true;
        else {
          shut(post);
          post.blocked = true;
        }
      }
    }
    if (post.broken && post.blocked) {
      if (!realm.passable(i, j)) {
        lose(post);
        return false;
      }
      shut(post);
    }
    post.stage = post.broken ? post.stage : post.stage === 0 ? 1 : 2;
    post.broken = false;
    post.structure = { ...raise('wall'), fabric: post.stage === 2 ? 'stone' : 'timber' };
    if (post.stage === 1) post.structure.hp = post.structure.full = post.tower || post.gate ? 95 : 70;
    else if (post.tower || post.gate) post.structure.hp = post.structure.full = 130;
    if (post.blocked && !realm.passable(i, j)) held.set(key(i, j), post);
    if (post.gate) held.set(key(i, j), post);
    if (post.tower && !watch.get(clan).includes(post)) watch.get(clan).push(post);
    dirty = true;
    return true;
  }

  function* build(m: Meeple, ring: Ring): Routine {
    let post: WallPost | null = null;
    ring.masons++;
    try {
      m.busy = 'work';
      yield* realm.goOut(m);
      for (let n = 0; n < 6; n++) {
        post = nextJob(ring, m);
        if (!post || link.field.threatened(m, m.clan, 9)) return;
        const material = post.stage === 1 && !post.broken ? 'stone' : 'wood';
        if (realm.stock[material] < 3) return;
        post.claimed = true;
        m.doing = post.tower ? 'Raising a watchtower' : post.broken ? 'Closing the breach' : material === 'stone' ? 'Laying stone on the wall' : 'Driving stakes for the wall';
        if (!(yield* realm.walkNear(m, post.i, post.j))) return;
        realm.faceTo(m, post.x, post.z);
        realm.setTool(m, 'hammer');
        yield* realm.doAct(m, 'hammer', post.tower ? 6 : 2.6, () => {
          if (realm.chance(0.5)) realm.emit(post.x, 0.3, post.z, { n: 2, color: ['#c9a26a', '#8a5a2e'], v: 0.6, vy: [0.6, 1.2], size: 0.04, life: [0.3, 0.5] });
        });
        realm.setTool(m, null);
        if (set(post) && realm.chance(post.tower ? 1 : 0.45) && realm.stock[material] > 0) {
          realm.stock[material]--;
          realm.updPile();
        }
        if (post.stage) post.claimed = false;
        post = null;
      }
    } finally {
      ring.masons--;
      if (post) post.claimed = false;
      realm.setTool(m, null);
    }
  }

  function nextJob(ring: Ring, m: Meeple): WallPost | null {
    let best: WallPost | null = null;
    let least = Infinity;
    const raising = ring.posts.some((post) => post.stage === 0 && !post.claimed);
    const lofty = realm.buildings.some((b) => b.clan === ring.clan && b.type === 'hall' && b.done) && realm.stock.stone > 7;
    for (const post of ring.posts) {
      if (post.claimed) continue;
      const wanted = post.broken ? 0 : post.stage === 0 ? 1 : post.stage === 1 && !raising && lofty ? 2 : -1;
      if (wanted < 0) continue;
      const cost = wanted * 100 + urgency(post, ring.clan, ring.toward, gap(post, m));
      if (cost < least) {
        least = cost;
        best = post;
      }
    }
    return best;
  }

  const walls: Walls = {
    holds(i, j) {
      const post = held.get(key(i, j));
      return !!post && !(post.broken && post.blocked);
    },
    bars(i, j, clan) {
      const post = held.get(key(i, j));
      if (!post || post.broken) return false;
      return !post.gate || (post.clan !== clan && link.field.hostile(post.clan, clan));
    },
    at: (i, j) => held.get(key(i, j)) ?? null,
    begin,
    begun: (clan) => rings.has(clan),
    hand(clan, rival, urgent) {
      const ring = rings.get(clan);
      if (!ring || ring.ruined) return;
      if (rival !== ring.rival) {
        ring.rival = rival;
        ring.toward = approach(clan, rival, ring.radius);
      }
      realm.within(clan, () => {
        const wanted = (urgent ? 4 : 2) - ring.masons;
        if (wanted <= 0 || realm.stock.wood < (urgent ? 3 : 6) || !ring.posts.some((post) => !post.claimed && (post.stage < 2 || post.broken))) return;
        for (const m of spareHands(link.field, clan, link.field.hearth(clan), 30).sort((a, b) => Number(b.role === 'builder') - Number(a.role === 'builder')).slice(0, wanted)) {
          if (!nextJob(ring, m)) return;
          realm.claim(m, build(m, ring));
          m.co.next(0);
        }
      });
    },
    hit(post, how, strength) {
      if (post.broken || !post.stage) return true;
      const down = strike(post.structure, how, strength) === 'rubble';
      dirty = true;
      if (!down) return false;
      post.broken = true;
      const posted = watch.get(post.clan);
      if (post.tower) posted.splice(posted.indexOf(post), 1);
      if (post.blocked) realm.freeTile(post.i, post.j);
      for (let k = 0; k < 9; k++) link.field.puffs.blow(post.x + realm.rr(-0.5, 0.5), 0.2, post.z + realm.rr(-0.5, 0.5), DUST);
      realm.emit(post.x, 0.4, post.z, { n: 14, color: post.stage === 2 ? ['#9a948a', '#6f6a66'] : ['#7d5d42', '#5d432f', '#b08d62'], v: 1.8, vy: [1, 3], size: 0.09, life: [0.6, 1.1], spin: 6 });
      return true;
    },
    smite(at, radius, how, strength, spare) {
      for (const ring of rings.values()) if (ring.clan !== spare) for (const post of ring.posts) if (post.stage && !post.broken && gap(post, at) <= radius + 0.4) walls.hit(post, how, strength);
    },
    towers: (clan) => watch.get(clan) ?? nobody,
    standing: (clan) => rings.get(clan)?.posts.reduce((sum, post) => sum + (post.stage && !post.broken ? 1 : 0), 0) ?? 0,
    crumble(clan) {
      const ring = rings.get(clan);
      if (!ring) return;
      ring.ruined = true;
      for (const post of ring.posts) {
        if (!post.stage) continue;
        if (post.blocked && !post.broken) realm.freeTile(post.i, post.j);
        post.broken = true;
        post.structure.hp = post.structure.full * realm.rr(0.1, 0.5);
      }
      watch.set(clan, []);
      dirty = true;
    },
    update(dt) {
      let moving = false;
      for (const ring of rings.values())
        for (const post of ring.posts) {
          if (!post.gate || !post.stage || post.broken) continue;
          const goal = link.field.threatened(post, post.clan, 10) ? 0 : 1;
          if (Math.abs(goal - post.lift) < 0.01) continue;
          post.lift += Math.sign(goal - post.lift) * Math.min(Math.abs(goal - post.lift), dt * 1.4);
          moving = true;
        }
      if (dirty) {
        dirty = false;
        redraw();
      } else if (moving) hangDoors();
    },
  };
  return walls;
}
