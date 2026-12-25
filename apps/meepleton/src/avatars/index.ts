import type * as Three from 'three';
import type { Clan, Meeple, Realm } from '../realm.ts';
import { natureOf } from '../souls/nature.ts';
import { underAttack } from '../war/alarm.ts';
import { type Detail, openClay } from './clay.ts';
import { DEFAULT_LIVERY, type Livery, type Outfit, outfitOf } from './livery.ts';
import { type Expression, expressionOf, type Gesture, gestureOf, hatless, isFleeing, isRunning, type Scene, type Temper, temperOf } from './mood.ts';
import { CLOAK_PIN, HAND, HIP, NECK, type Piece, SHOULDER } from './piece.ts';
import { ease, type Manner, type Motion, type Pose, restPose, strike } from './pose.ts';
import { CANOPY_COUNT, gripOf, holdOf, LOADS, lanternPieces, TOOLS, umbrellaPieces } from './props.ts';
import { armPieces, bodyPieces, type Crown, cloakPieces, crownPieces, facePieces, HAT_RISE, headPieces, legPieces } from './sculpt.ts';
import { ageOf, type Look, lookOf, sundayBest } from './traits.ts';

export type { Livery, Outfit } from './livery.ts';
export type { Look } from './traits.ts';

export type Avatars = {
  liveryOf: (m: Meeple) => Livery;
  outfit(m: Meeple): Outfit;
  look(m: Meeple): Look;
  dress(m: Meeple): void;
  pose(m: Meeple, dt: number): void;
  strip(m: Meeple): void;
};

type Rig = Record<'body' | 'head' | 'face' | 'top' | 'rArm' | 'lArm' | 'rLeg' | 'lLeg' | 'cloak' | 'tool' | 'load' | 'guard', Three.Mesh> & { halo: Three.Sprite };

type Suit = {
  look: Look;
  outfit: Outfit;
  temper: Temper;
  manner: Manner;
  livery: Livery;
  color: string;
  winter: boolean;
  wed: boolean;
  rig: Rig;
  cut: Map<string, Three.BufferGeometry>;
  scene: Scene;
  motion: Motion;
  now: Pose;
  goal: Pose;
  expression: Expression;
  crown: Crown;
  blinking: boolean;
  detail: Detail;
  untilBlink: number;
  untilRead: number;
  untilGlance: number;
  glance: number;
  bearing: number;
};

const FACE_LIMIT = 13;
const DETAIL_LIMIT = 8.5;
const GLANCE_LIMIT = 8;
const RESTYLES_PER_FRAME = 3;
const REFITS_PER_FRAME = 16;
const LARDER_CHECK = 60;
const READ_EVERY = 0.15;
const SNAPPY = new Set<Gesture>(['chop', 'mine', 'hammer', 'pave', 'kick', 'jump', 'dance', 'strum']);
const HANDS_FREE = new Set<Gesture>(['idle', 'chat', 'sit', 'warm', 'tell', 'count', 'stretch', 'cheer', 'wave']);
const PROP_FREE = new Set<Gesture>(['idle', 'chat', 'warm', 'wave']);
const MANNERS: Record<Temper, Manner> = { stern: 'crossed', cocked: 'proud', worried: 'clasped', level: 'open', soft: 'clasped', merry: 'open' };

const worn = (suit: Suit): Look => (suit.wed ? sundayBest(suit.look) : suit.look);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function createAvatars(realm: Realm): Avatars {
  const { THREE } = realm;
  const clay = openClay(realm);
  const suits = new WeakMap<Meeple, Suit>();
  const shelf = new Map<string, Three.BufferGeometry>();
  const nothing = new THREE.BufferGeometry();
  const larders = new Map<Clan, { checked: number; bare: boolean }>();
  let restyles = 0;
  let refits = 0;
  let frame = 0;

  const cloth = (() => {
    const swatch = new THREE.Group();
    realm.part(swatch, realm.boxG(0.01, 0.01, 0.01), '#ffffff');
    realm.bake(swatch);
    const mesh = swatch.children[0] as Three.Mesh;
    mesh.geometry.dispose();
    return mesh.material as Three.Material;
  })();
  const ember = new THREE.MeshBasicMaterial({ vertexColors: true });
  const haze = (() => {
    const size = 32;
    const light = new Uint8Array(size * size * 4);
    for (let k = 0; k < size * size; k++) {
      const far = Math.hypot((k % size) - 15.5, Math.floor(k / size) - 15.5) / 16;
      light.set([255, 206, 120, Math.round(255 * Math.max(0, 1 - far) ** 2)], k * 4);
    }
    const texture = new THREE.DataTexture(light, size, size, THREE.RGBAFormat);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 });
  })();

  const stocked = (name: string, sculpt: () => readonly Piece[]): Three.BufferGeometry => {
    let geo = shelf.get(name);
    if (!geo) {
      geo = clay.mould(sculpt());
      shelf.set(name, geo);
    }
    return geo;
  };
  const tailored = (suit: Suit, name: string, sculpt: () => readonly Piece[]): Three.BufferGeometry => {
    const key = suit.detail === 'fine' ? name : `${name} afar`;
    let geo = suit.cut.get(key);
    if (!geo) {
      geo = clay.mould(sculpt(), suit.detail);
      suit.cut.set(key, geo);
    }
    return geo;
  };
  const discard = (suit: Suit) => {
    for (const geo of suit.cut.values()) geo.dispose();
    suit.cut.clear();
  };

  const isWinter = () => realm.seasonNow() === 3;
  const lookFor = (m: Meeple): Look => {
    const kin = m.parents?.map((parent) => suits.get(parent)?.look ?? lookFor(parent));
    return lookOf(m, realm.hash, kin);
  };

  function buildRig(m: Meeple): Rig {
    const mesh = (parent: Three.Object3D, material: Three.Material = cloth) => {
      const made = new THREE.Mesh(nothing, material);
      made.receiveShadow = true;
      parent.add(made);
      return made;
    };
    const body = mesh(m.b);
    const head = mesh(m.b);
    head.position.y = NECK;
    const rArm = mesh(m.b);
    const lArm = mesh(m.b);
    rArm.position.set(-SHOULDER.x, SHOULDER.y, 0);
    lArm.position.set(SHOULDER.x, SHOULDER.y, 0);
    const rLeg = mesh(m.b);
    const lLeg = mesh(m.b);
    rLeg.position.set(-HIP.x, HIP.y, 0);
    lLeg.position.set(HIP.x, HIP.y, 0);
    const cloak = mesh(m.b);
    cloak.position.set(...CLOAK_PIN);
    const palm = m.toolPiv;
    palm.position.set(...HAND);
    palm.rotation.order = 'ZYX';
    rArm.add(palm);
    const guard = mesh(lArm);
    guard.position.set(...HAND);
    guard.rotation.order = 'ZYX';
    const halo = new THREE.Sprite(haze);
    halo.scale.set(1.1, 1.1, 1);
    halo.position.y = -0.115;
    guard.add(halo);
    const rig: Rig = { body, head, face: mesh(head), top: mesh(head), rArm, lArm, rLeg, lLeg, cloak, tool: mesh(palm), load: mesh(m.b), guard, halo };
    for (const slot of [rig.tool, rig.load, guard]) slot.visible = false;
    body.castShadow = head.castShadow = cloak.castShadow = true;
    head.receiveShadow = rig.face.receiveShadow = rig.top.receiveShadow = false;
    return rig;
  }

  function tailor(m: Meeple, suit: Suit): void {
    discard(suit);
    suit.look = lookFor(m);
    suit.livery = avatars.liveryOf(m);
    suit.color = m.color;
    suit.winter = isWinter();
    suit.wed = !!m.wed;
    suit.outfit = outfitOf(suit.look, m.color, suit.livery, suit.wed);
    recut(suit);
  }

  function recut(suit: Suit): void {
    const { outfit, rig, winter } = suit;
    const look = worn(suit);
    rig.body.geometry = tailored(suit, 'body', () => bodyPieces(look, outfit, winter));
    rig.head.geometry = tailored(suit, 'head', () => headPieces(look, outfit));
    rig.rArm.geometry = rig.lArm.geometry = tailored(suit, 'arm', () => armPieces(look, outfit));
    rig.rLeg.geometry = rig.lLeg.geometry = tailored(suit, 'leg', () => legPieces(look, outfit));
    rig.cloak.visible = look.cloak;
    if (look.cloak) rig.cloak.geometry = tailored(suit, 'cloak', () => cloakPieces(look, outfit));
    dressHead(suit);
  }

  function dressHead(suit: Suit): void {
    const { outfit, rig, temper, expression, blinking, crown } = suit;
    const look = worn(suit);
    rig.face.geometry = tailored(suit, blinking ? `${expression} blink` : expression, () => facePieces(look, temper, expression, blinking));
    const top = crownPieces(look, outfit, crown);
    rig.top.visible = top.length > 0;
    if (top.length) rig.top.geometry = tailored(suit, crown, () => top);
  }

  const outgrown = (m: Meeple, suit: Suit) =>
    suit.look.role !== m.role || suit.look.stage !== ageOf(m) || suit.color !== m.color || suit.winter !== isWinter() || suit.wed !== !!m.wed || suit.livery !== avatars.liveryOf(m);

  function dress(m: Meeple): void {
    let suit = suits.get(m);
    if (!suit) {
      for (const child of [...m.b.children]) if (child !== m.toolPiv) m.b.remove(child);
      const temper = temperOf(natureOf(m.id, realm.hash).word);
      suit = {
        look: lookFor(m),
        outfit: outfitOf(m, m.color, DEFAULT_LIVERY),
        temper,
        manner: MANNERS[temper],
        livery: DEFAULT_LIVERY,
        color: m.color,
        winter: false,
        wed: false,
        rig: buildRig(m),
        cut: new Map(),
        scene: { act: null, busy: '', doing: '', emote: null, hostile: false, hungry: false, tired: false, meek: false, offDuty: false, temper },
        motion: { gesture: 'idle', t: 0, beat: 0, clock: m.id * 3.7, stride: 0, moving: false, running: false, frantic: false, elder: false, load: 'none', tool: 'none', guard: 'none', manner: 'open', hop: 0, throwing: 0, sink: 0, glide: false, riding: false, bearing: false, seat: 'ground' },
        now: restPose(),
        goal: restPose(),
        expression: 'neutral',
        crown: 'hat',
        blinking: false,
        detail: 'fine',
        untilBlink: 1 + (m.id % 7) * 0.4,
        untilRead: 0,
        untilGlance: 1,
        glance: 0,
        bearing: -9,
      };
      suits.set(m, suit);
    }
    tailor(m, suit);
  }

  function goesHungry(clan: Clan): boolean {
    let larder = larders.get(clan);
    if (!larder || frame - larder.checked > LARDER_CHECK) {
      let mouths = 0;
      for (const m of realm.meeples) if (m.clan === clan) mouths++;
      larder = { checked: frame, bare: realm.stock.food < Math.ceil(mouths / 3) };
      larders.set(clan, larder);
    }
    return larder.bare;
  }

  function readScene(m: Meeple, suit: Suit): void {
    const { scene, motion } = suit;
    const phase = realm.phase();
    scene.act = m.act;
    scene.busy = m.busy;
    scene.doing = m.doing;
    scene.emote = m.emotes[0]?.name ?? null;
    scene.hostile = underAttack(m, realm.clock);
    scene.hungry = goesHungry(m.clan);
    scene.meek = m.age < 1 || !!m.elder;
    scene.offDuty = m.busy !== 'work' && (phase === 'evening' || phase === 'night');
    scene.tired = m.busy !== 'work' && phase === 'night' && !m.moving;
    motion.gesture = gestureOf(scene);
    motion.running = m.moving && isRunning(m.doing);
    motion.frantic = motion.running && isFleeing(m.doing) && !m.elder;
    motion.seat = m.doing.endsWith('bench') ? 'bench' : 'ground';
    const expression = expressionOf(scene);
    const crown: Crown = m.wed ? 'wreath' : hatless(scene) && suit.look.stage !== 'child' ? 'hair' : 'hat';
    if (expression === suit.expression && crown === suit.crown) return;
    suit.expression = expression;
    suit.crown = crown;
    dressHead(suit);
  }

  function equip(m: Meeple, suit: Suit): void {
    const { rig, motion, look } = suit;
    const load = m.carry;
    const own = look.stage === 'elder' ? 'cane' : look.sword ? 'sword' : null;
    const idleHands = !m.riding && !load && m.sink < 0.1 && (m.moving || PROP_FREE.has(motion.gesture));
    const tool = m.tool ?? (idleHands && motion.manner === 'open' ? own : null);
    const handsFree = !m.inside && m.sink < 0.1 && !load && !m.tool && !m.riding && !motion.frantic && !motion.bearing && (m.moving || HANDS_FREE.has(motion.gesture));
    motion.guard = !handsFree ? 'none' : realm.isRaining() ? 'umbrella' : realm.nightF > 0.6 && m.age >= 1 && !m.glide ? 'lantern' : 'none';
    motion.tool = gripOf(tool);
    motion.load = holdOf(load);
    rig.tool.visible = !!tool;
    if (tool) {
      rig.tool.geometry = stocked(tool, TOOLS[tool] ?? TOOLS.hammer);
      rig.tool.material = tool === 'pole' ? ember : cloth;
    }
    rig.load.visible = !!load;
    if (load) {
      const burden = LOADS[load] ?? LOADS.basket;
      rig.load.geometry = stocked(load, burden.pieces);
      rig.load.position.set(burden.at[0], burden.at[1] + (motion.load === 'overhead' && suit.crown === 'hat' ? HAT_RISE[look.hat] : 0), burden.at[2]);
    }
    rig.guard.visible = motion.guard !== 'none';
    rig.halo.visible = motion.guard === 'lantern';
    if (motion.guard === 'umbrella') {
      const style = m.id % CANOPY_COUNT;
      rig.guard.geometry = stocked(`umbrella${style}`, () => umbrellaPieces(style));
      rig.guard.material = cloth;
    } else if (motion.guard === 'lantern') {
      rig.guard.geometry = stocked('lantern', lanternPieces);
      rig.guard.material = ember;
    }
  }

  function blinkAndGlance(m: Meeple, suit: Suit, dt: number): void {
    suit.untilBlink -= dt;
    if (suit.untilBlink < 0) {
      suit.blinking = !suit.blinking;
      suit.untilBlink = suit.blinking ? 0.13 : 1.6 + realm.hash(m.id, frame % 997, 6120) * 3.4;
      dressHead(suit);
    }
    suit.untilGlance -= dt;
    if (suit.untilGlance > 0) return;
    const whim = realm.hash(m.id, frame % 991, 6121);
    suit.untilGlance = 1.2 + whim * 3;
    suit.glance = whim < 0.45 ? 0 : (whim - 0.72) * 2.4;
  }

  function apply(m: Meeple, suit: Suit): void {
    const { now: p, rig, motion } = suit;
    const grown = 0.58 + 0.42 * m.age;
    const child = m.age < 1;
    const slump = 1 - p.planted;
    m.b.position.set(0, (p.y + p.planted * HIP.y * (1 - Math.cos(p.lean))) * grown, (motion.riding ? -0.14 : -p.planted * HIP.y * Math.sin(p.lean) - slump * Math.sin(p.lean) * 0.32) * grown);
    m.b.rotation.set(p.lean, p.turn, p.tilt);
    m.b.scale.set(grown * (1 + p.squash * 0.6), grown * (1 - p.squash), grown * (1 + p.squash * 0.6));
    rig.head.rotation.set(p.nod - 0.1, p.look, p.cock);
    rig.head.scale.setScalar(child ? realm.lerp(1.34, 1.04, m.age) : 1);
    rig.rArm.rotation.set(-p.rLift, 0, -p.rOut);
    rig.lArm.rotation.set(-p.lLift, 0, p.lOut);
    m.toolPiv.rotation.set(p.haft + p.rLift, 0, p.rOut);
    rig.guard.rotation.set(p.lLift - p.lean, 0, -p.lOut - (motion.guard === 'umbrella' ? -0.16 : 0));
    const braced = p.lean * p.planted;
    rig.rLeg.rotation.set(-p.rStep - braced, 0, -p.splay);
    rig.lLeg.rotation.set(-p.lStep - braced, 0, p.splay);
    rig.cloak.rotation.x = 0.05 + p.cape * 0.55;
  }

  function pose(m: Meeple, dt: number): void {
    const suit = suits.get(m);
    if (!suit || !m.g.visible) return;
    if (restyles < RESTYLES_PER_FRAME && outgrown(m, suit)) {
      restyles++;
      tailor(m, suit);
    }
    const calm = Math.min(dt, 0.05);
    const { motion, goal, now, rig } = suit;
    suit.untilRead -= dt;
    if (suit.untilRead <= 0) {
      suit.untilRead = READ_EVERY;
      readScene(m, suit);
    }
    if (m.riding) {
      const mount = suits.get(m.riding);
      if (mount) mount.bearing = frame;
    }
    const span = realm.beats[m.act ?? ''] ?? 0.5;
    motion.t = m.actT;
    motion.beat = (m.actT % span) / span;
    motion.clock += calm;
    motion.stride = m.phase;
    motion.moving = m.moving;
    motion.elder = !!m.elder;
    motion.manner = Math.floor(motion.clock / 6) % 3 === 0 ? 'open' : suit.manner;
    motion.hop = m.hop;
    motion.throwing = m.throwT;
    motion.sink = m.sink;
    motion.glide = m.glide;
    motion.riding = !!m.riding;
    motion.bearing = frame - suit.bearing < 3;
    equip(m, suit);
    if (motion.guard !== 'none' || motion.tool !== 'none' || motion.load !== 'none') motion.manner = 'open';
    strike(goal, motion);

    const near = realm.camHalf < FACE_LIMIT;
    const detail = realm.camHalf < DETAIL_LIMIT ? 'fine' : 'coarse';
    if (suit.detail !== detail && refits < REFITS_PER_FRAME) {
      refits++;
      suit.detail = detail;
      recut(suit);
    }
    rig.face.visible = near;
    if (near) blinkAndGlance(m, suit, calm);
    if (realm.camHalf < GLANCE_LIMIT && !m.moving && goal.planted) {
      const toViewer = wrap(realm.az - m.g.rotation.y);
      const curious = realm.follow === m || realm.selected === m;
      goal.look = Math.abs(toViewer) < 2.2 ? realm.clamp(toViewer, -0.75, 0.75) * (curious ? 1 : 0.55) + suit.glance * 0.4 : suit.glance;
      if (curious && Math.abs(toViewer) < 2.2) goal.nod -= 0.08;
    } else if (near) goal.look += suit.glance * 0.5;

    ease(now, goal, 1 - Math.exp(-dt * (SNAPPY.has(motion.gesture) && !m.moving ? 34 : m.moving ? 20 : 11)));
    if (m.moving) now.turn = goal.turn;
    apply(m, suit);
  }

  const avatars: Avatars = {
    liveryOf: (m) => m.clan?.livery ?? DEFAULT_LIVERY,
    outfit: (m) => suits.get(m)?.outfit ?? outfitOf(m, m.color, avatars.liveryOf(m), !!m.wed),
    look: (m) => suits.get(m)?.look ?? lookFor(m),
    dress,
    pose,
    strip(m) {
      const suit = suits.get(m);
      if (!suit) return;
      discard(suit);
      suits.delete(m);
    },
  };

  realm.avatars = avatars;
  realm.on('meeple', dress);
  realm.on('death', (m) => avatars.strip(m));
  realm.on('frame', () => {
    restyles = refits = 0;
    frame++;
  });
  return avatars;
}
