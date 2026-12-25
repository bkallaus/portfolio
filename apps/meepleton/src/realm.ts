import type * as Three from 'three';
import type { Miniatures } from './figures/index.ts';

export type Phase = 'night' | 'dawn' | 'work' | 'evening';
export type Paint = string | Three.Material;
export type Routine = Generator<undefined, unknown, number>;

export type Point = { x: number; z: number };

export type Livery = { primary: string; secondary: string; metal: string; emblem: 'star' | 'crown' | 'moon' | 'leaf' | 'flame' | 'tower' };

export type Clan = {
  readonly id: number;
  readonly name: string;
  readonly temper: 'proud' | 'grasping' | 'patient' | 'devout';
  readonly livery: Livery;
  readonly roofs: readonly string[];
  readonly i: number;
  readonly j: number;
  readonly fallen: boolean;
  unfed?: number;
};

export type Goods = { wood: number; stone: number; food: number; crystal: number; ore: number; arms: number };
export type Spec = { size: 1 | 2; cost: { wood: number; stone: number }; work: number; cap: number; label: string };
export type Claim = { i: number; j: number; radius: number; clan: Clan };
export type Offer = (score: number, go: () => Routine) => void;
export type Plans = {
  choose(clan: Clan): string | null;
  lean(clan: Clan, type: string, di: number, dj: number): number;
  street(clan: Clan): { straight: number; least: number; most: number } | null;
  label(type: string, clan: Clan): string | null;
  larder(clan: Clan): number;
};

export type Fate = 'blade' | 'fire' | 'crushed' | 'lightning' | 'age' | 'bones';

export type Building = {
  clan: Clan;
  g: Three.Group;
  i0: number;
  j0: number;
  tent?: boolean;
  scrapped?: boolean;
  residents: Meeple[];
  doorWorld: Point;
  entry: { i: number; j: number };
  id: number;
  type: string;
  done: boolean;
  street: string;
  cx: number;
  cz: number;
  size: number;
  grow?: number;
  roofTop?: number;
  occupants: number;
  outpost?: boolean;
  report?(): string[];
  T: { cap: number; label: string; cost: { wood: number; stone: number } };
};

export type Frame = Building & {
  W: Three.Group;
  R: Three.Group;
  D: Three.Group;
  winMat: Three.Material;
  frame?: string;
  wallH: number;
  roofTop: number;
  tileRoof?: boolean;
  chimney?: Three.Vector3;
  glowSpots?: [number, number, number, string][];
  spin?: Three.Group;
};

export type Mason = {
  window(b: Frame, w: number, h: number, x: number, y: number, z: number, side?: boolean): Three.Mesh;
  door(b: Frame, w: number, h: number, z: number, double: boolean, y?: number): void;
  gable(parent: Three.Object3D, halfWidth: number, halfDepth: number, h: number, roof: string, wall: string, turn?: number, x?: number, y?: number, z?: number): Three.Group;
  path(b: Frame, z: number, n: number): void;
  rack(parent: Three.Object3D, x: number, z: number): void;
  barrel(parent: Three.Object3D, x: number, z: number, y?: number): void;
  crate(parent: Three.Object3D, x: number, z: number, y?: number, size?: number, fill?: string): void;
  sack(parent: Three.Object3D, x: number, z: number): void;
  hide(color: string): Three.Material;
  shade(color: string, by: number): string;
};

export type Meeple = Point & {
  clan: Clan;
  dead?: boolean;
  id: number;
  name: string;
  role: 'builder' | 'woodcutter' | 'miner' | 'farmer';
  color: string;
  age: number;
  elder?: boolean;
  since: number;
  busy: string;
  act: string | null;
  actT: number;
  doing: string;
  hop: number;
  throwT: number;
  phase: number;
  sink: number;
  glide: boolean;
  wed: boolean;
  style: 'gown' | 'tunic';
  tool: string | null;
  carry: string | null;
  emotes: { name: string }[];
  face: number;
  moving: boolean;
  speed: number;
  readonly stride: number;
  inside: Building | null;
  riding: Meeple | null;
  home: Building | null;
  partner: Meeple | null;
  parents?: Meeple[];
  dog: { name: string } | null;
  co: Routine | null;
  g: Three.Group;
  b: Three.Group;
  toolPiv: Three.Group;
  tally: { trees: number; stone: number; build: number; pave: number; food: number; plant: number };
  bonds: Map<Meeple, number>;
};

export type Tree = Point & { i: number; j: number; state: string; kind: string; species?: string; bloom?: number };

export type Gate = Point & { i: number; j: number; dx: number; dz: number; flare: number; hostile: number };

export type Emission = {
  n?: number;
  color: string | string[];
  v?: number;
  vx?: number;
  vz?: number;
  vy?: [number, number];
  size?: number;
  life?: [number, number];
  grav?: number;
  grow?: number;
  drag?: number;
  spread?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  spin?: number;
  glow?: boolean;
  keep?: boolean;
  fall?: boolean;
  flat?: boolean;
};

export type Pool = { slot: number };

export type Realm = {
  THREE: typeof Three;
  scene: Three.Scene;
  camera: Three.OrthographicCamera;
  renderer: Three.WebGLRenderer;
  canvas: HTMLCanvasElement;
  N: number;
  HALF: number;
  SEED: number;
  DAY: number;
  size: 'Small' | 'Medium' | 'Large';
  reduced: boolean;
  gold: string;
  readonly stock: Goods;
  readonly clans: readonly Clan[];
  readonly here: Clan;
  veins: readonly (Point & { i: number; j: number })[];
  meeples: Meeple[];
  buildings: Building[];
  trees: (Tree | null)[];
  readonly hearth: Point & { i: number; j: number };
  readonly pile: Point & { i: number; j: number };
  weather: { kind: string; want: string; wet: number; storm?: boolean };
  stars: Three.Material[];
  meepleGeo: Three.BufferGeometry;
  eyeGeo: Three.BufferGeometry;
  beats: Record<string, number>;
  avatars: Miniatures | null;

  within<T>(clan: Clan, fn: (clan: Clan) => T): T;
  each(fn: (clan: Clan) => void): void;
  turfAt(i: number, j: number): number;
  slay(m: Meeple, cause: Fate, by?: Meeple | string): boolean;
  raze(b: Building, how: Fate, by?: Clan | string): boolean;

  rnd(): number;
  rr(lo: number, hi: number): number;
  ri(lo: number, hi: number): number;
  pick<T>(list: readonly T[]): T;
  chance(p: number): boolean;
  clamp(v: number, lo: number, hi: number): number;
  lerp(a: number, b: number, t: number): number;
  smooth(t: number): number;
  hash(i: number, j: number, k: number): number;
  wx(i: number): number;
  wz(j: number): number;
  tI(x: number): number;
  tJ(z: number): number;
  inb(i: number, j: number): boolean;
  esc(text: string): string;
  plainKey(e: KeyboardEvent): boolean;
  andList(names: string[]): string;

  part(parent: Three.Object3D, geo: Three.BufferGeometry, paint: Paint, x?: number, y?: number, z?: number, outline?: number | boolean): Three.Mesh;
  boxG(w: number, h: number, d: number): Three.BufferGeometry;
  cylG(top: number, bottom: number, h: number, sides?: number): Three.BufferGeometry;
  spire(parent: Three.Object3D, a: number, b: number, h: number, paint: Paint, bend?: number, x?: number, y?: number, z?: number): Three.Group;
  warBanner(parent: Three.Object3D, x: number, z: number, h: number, color?: string): void;
  crystals(parent: Three.Object3D, x: number, z: number, size: number, mat: Three.Material, n?: number): void;
  mat(color: string): Three.MeshToonMaterial;
  glow(color: string, emissive: string, power: number): Three.MeshToonMaterial;
  bake(root: Three.Object3D, skip?: Three.Object3D[]): void;
  fuse(geos: Three.BufferGeometry[]): Three.BufferGeometry;

  emit(x: number, y: number, z: number, o: Emission): void;
  ripple(x: number, z: number, size?: number, life?: number): void;
  emote(m: Meeple, icon: string, seconds?: number): void;
  worldEmote(x: number, y: number, z: number, icon: string, seconds?: number, rise?: number): void;
  after(seconds: number, fn: () => void): void;
  addPool(x: number, z: number, size: number, color: string): Pool | null;
  setPool(pool: Pool | null, strength: number): void;

  readonly plans: Plans;
  readonly chores: ((m: Meeple, offer: Offer) => void)[];
  readonly claims: Claim[];
  readonly mason: Mason;
  drawTurf(): void;
  draft(type: string, spec: Spec | null, model: (b: Frame) => void): void;
  build(type: string, i0: number, j0: number, turn: number, entry: { i: number; j: number }, street: string, instant?: boolean): Building;
  refit(b: Building): void;
  cede(b: Building, to: Clan): void;
  tread(i: number, j: number, name: string): void;

  passable(i: number, j: number): boolean;
  reached(i: number, j: number): boolean;
  astar(si: number, sj: number, ti: number, tj: number): [number, number][] | null;
  nearestReached(i: number, j: number): [number, number] | null;
  openGrass(i: number, j: number): boolean;
  isWater(x: number, z: number): boolean;
  grassNear(at: Point, r: number, pred?: (i: number, j: number) => boolean): [number, number] | null;
  computeReach(): void;
  blockTile(i: number, j: number): void;
  freeTile(i: number, j: number): void;
  plant(i: number, j: number, grow: number): Tree | null;
  bloomTree(t: Tree, untilClock: number): void;
  shakeTree(t: Tree, seconds: number): void;
  repaintTree(t: Tree): void;
  repaintField(b: Building): void;

  wait(seconds: number): Routine;
  walkTo(m: Meeple, i: number, j: number, exact?: boolean): Generator<undefined, boolean, number>;
  walkNear(m: Meeple, i: number, j: number, size?: number): Generator<undefined, boolean, number>;
  moveTo(m: Meeple, x: number, z: number, pace?: number): Routine;
  goOut(m: Meeple): Routine;
  enterB(m: Meeple, b: Building): Generator<undefined, boolean, number>;
  doAct(m: Meeple, act: string, seconds: number, onBeat?: (beat: number) => void): Routine;
  claim(m: Meeple, routine: Routine): void;
  faceTo(m: Meeple, x: number, z: number): void;
  setTool(m: Meeple, tool: string | null): void;
  setCarry(m: Meeple, item: string | null): void;
  bond(a: Meeple, b: Meeple, amount: number): void;
  bondOf(a: Meeple, b: Meeple): number;

  logEvent(html: string): void;
  toast(kicker: string, text: string, urgent?: boolean): void;
  announce(text: string): void;
  select(o: Meeple | Building | null): void;
  celebrate(): void;
  updPile(): void;
  savePref(key: string, value: string | number): void;
  loadPref(key: string): string | null;
  groundAt(clientX: number, clientY: number): Three.Vector3 | null;

  phase(): Phase;
  dayT(): number;
  seasonNow(): number;
  isFestival(): boolean;
  isRaining(): boolean;
  setWeather(kind: 'clear' | 'rain' | 'snow', seconds: number, storm?: boolean): void;
  rainbow(seconds: number): void;
  bolt(): void;
  flash(x: number, y: number, z: number, color: string, power: number): void;
  shake(power: number): void;
  setOmen(strength: number): void;
  setPace(speed: 0 | 1 | 2 | 4 | 8): void;
  cine(seconds: number, half: number, x?: number, z?: number, track?: Point | null): void;
  endCine(): void;

  describers: ((x: number, z: number) => { title: string; note: string; lines: string[]; color: string } | null)[];
  greet: (m: Meeple) => void;
  greeting: (m: Meeple) => string;

  on(kind: 'sim', fn: (dt: number) => void): void;
  on(kind: 'frame', fn: (dt: number, raw: number, now: number) => void): void;
  on(kind: 'day', fn: (day: number) => void): void;
  on(kind: 'meeple', fn: (m: Meeple) => void): void;
  on(kind: 'bond', fn: (a: Meeple, b: Meeple) => void): void;
  on(kind: 'built', fn: (b: Building) => void): void;
  on(kind: 'death', fn: (m: Meeple, cause: Fate, by?: Meeple | string) => void): void;
  on(kind: 'razed', fn: (b: Building, how: Fate, by?: Clan | string) => void): void;
  on(kind: 'clanfall', fn: (clan: Clan) => void): void;
  on(kind: 'look', fn: (at: Point | null) => void): void;

  readonly clock: number;
  readonly day: number;
  readonly nightF: number;
  readonly speed: number;
  readonly gate: Gate | null;
  readonly lake: Point;
  readonly selected: Meeple | Building | null;
  readonly follow: Meeple | null;
  readonly camHalf: number;
  readonly focus: Three.Vector3;
  readonly az: number;
  readonly touring: boolean;
};

declare global {
  interface Window {
    __realm?: Realm;
  }
}
