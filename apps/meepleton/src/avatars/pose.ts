import type { Gesture } from './mood.ts';

export type Pose = {
  y: number;
  lean: number;
  tilt: number;
  turn: number;
  squash: number;
  planted: number;
  nod: number;
  look: number;
  cock: number;
  rLift: number;
  rOut: number;
  lLift: number;
  lOut: number;
  haft: number;
  rStep: number;
  lStep: number;
  splay: number;
  cape: number;
};

export type Load = 'none' | 'overhead' | 'front' | 'shoulder' | 'aloft';
export type Grip = 'none' | 'swing' | 'staff' | 'rod' | 'lute' | 'toy';
export type Manner = 'open' | 'crossed' | 'clasped' | 'proud';

export type Motion = {
  gesture: Gesture;
  t: number;
  beat: number;
  clock: number;
  stride: number;
  moving: boolean;
  running: boolean;
  frantic: boolean;
  elder: boolean;
  load: Load;
  tool: Grip;
  guard: 'none' | 'umbrella' | 'lantern';
  manner: Manner;
  hop: number;
  throwing: number;
  sink: number;
  glide: boolean;
  riding: boolean;
  bearing: boolean;
  seat: 'ground' | 'bench';
};

type Shape = (p: Pose, m: Motion) => void;

const REST: Pose = { y: 0, lean: 0, tilt: 0, turn: 0, squash: 0, planted: 1, nod: 0, look: 0, cock: 0, rLift: 0.12, rOut: 0.36, lLift: 0.12, lOut: 0.36, haft: 0.9, rStep: 0, lStep: 0, splay: 0.06, cape: 0 };
export const POSE_KEYS = Object.keys(REST) as (keyof Pose)[];
export const restPose = (): Pose => ({ ...REST });

const { PI, sin, cos, abs, max, min } = Math;
const TAU = PI * 2;
const smooth = (t: number) => t * t * (3 - 2 * t);
const span = (v: number, from: number, to: number) => max(0, min(1, (v - from) / (to - from)));
const between = (a: number, b: number, t: number) => a + (b - a) * t;

const arms = (p: Pose, lift: number, out: number) => {
  p.rLift = p.lLift = lift;
  p.rOut = p.lOut = out;
};
const legs = (p: Pose, right: number, left: number, splay = REST.splay) => {
  p.rStep = right;
  p.lStep = left;
  p.splay = splay;
};
const kneel = (p: Pose) => {
  p.y = -0.12;
  legs(p, 0.75, -1.25, 0.12);
};

const swingDown = (high: number, low: number, back: number, forth: number): Shape => (p, { beat }) => {
  const wound = smooth(span(beat, 0.08, 0.58));
  const struck = span(beat, 0.68, 0.94) ** 2;
  arms(p, between(between(low, high, wound), low, struck), -0.34);
  p.haft = between(between(forth, back, wound), forth, struck);
  p.lean = between(between(0.3, -0.16, wound), 0.34, struck);
  p.y = -0.025 * struck;
  legs(p, 0.3, -0.34, 0.16);
  p.nod = between(-0.05, 0.12, struck);
};

const SHAPES: Record<Gesture, Shape> = {
  idle(p, m) {
    const sway = sin(m.clock * 0.55);
    p.tilt = sway * 0.035;
    p.squash = sin(m.clock * 1.9) * 0.012;
    p.cock = -sway * 0.05;
    p.rLift += sin(m.clock * 0.9) * 0.05;
    p.lLift += sin(m.clock * 0.9 + 1.2) * 0.05;
    legs(p, 0.05 + sway * 0.05, -0.05 - sway * 0.05, 0.1);
    if (m.manner === 'crossed') {
      arms(p, 1.02, -0.62);
      p.nod = 0.07;
    } else if (m.manner === 'clasped') {
      arms(p, 0.72, -0.42);
      p.nod = 0.05;
    } else if (m.manner === 'proud') {
      arms(p, -0.25, 0.62);
      p.lean = -0.07;
      p.nod = -0.08;
      p.splay = 0.2;
    }
  },
  chop: swingDown(2.75, 1.05, -1.1, 1.75),
  mine: swingDown(2.95, 0.75, -0.75, 2.15),
  hammer(p, { beat }) {
    const wound = smooth(span(beat, 0.05, 0.5));
    const struck = span(beat, 0.62, 0.92) ** 2;
    p.rLift = between(between(1.15, 2.35, wound), 1.15, struck);
    p.rOut = 0.02;
    p.haft = between(between(1.5, -0.5, wound), 1.6, struck);
    p.lLift = 1.15;
    p.lOut = -0.2;
    p.lean = between(0.06, 0.16, struck);
    p.turn = between(0.2, -0.12, wound);
    legs(p, -0.22, 0.24, 0.12);
    p.nod = 0.12;
  },
  pave(p, m) {
    SHAPES.hammer(p, m);
    kneel(p);
    p.lean = 0.42;
    p.lLift = 1.35;
    p.rLift -= 0.25;
    p.nod = 0.22;
  },
  hoe(p, { beat }) {
    const pull = sin(beat * TAU);
    arms(p, 1.05 + pull * 0.3, -0.3);
    p.haft = 2.05 + pull * 0.35;
    p.lean = 0.2 - pull * 0.1;
    p.turn = 0.14 * pull;
    legs(p, 0.35, -0.3, 0.12);
    p.nod = 0.14;
  },
  fish(p, m) {
    SHAPES.sit(p, m);
    p.rLift = 1.25 + sin(m.t * 1.3) * 0.05;
    p.rOut = -0.1;
    p.lLift = 1;
    p.lOut = -0.42;
    p.haft = 0.85 + sin(m.t * 1.3) * 0.05;
    p.lean = 0.02;
  },
  dance(p, { t, beat }) {
    const side = Math.floor(t * 2) % 2 ? 1 : -1;
    const kick = sin(beat * PI);
    p.y = abs(kick) * 0.09;
    p.tilt = side * kick * 0.16;
    p.rLift = side > 0 ? 2.75 : 1;
    p.lLift = side > 0 ? 1 : 2.75;
    p.rOut = p.lOut = 0.55;
    legs(p, side > 0 ? kick * 0.95 : -0.2, side > 0 ? -0.2 : kick * 0.95, 0.16);
    p.cock = -side * kick * 0.16;
  },
  crank(p, { beat }) {
    const round = beat * TAU;
    arms(p, 1.35 + sin(round) * 0.38, -0.3);
    p.lean = 0.16 + cos(round) * 0.1;
    p.y = -0.02;
    legs(p, 0.34, -0.36, 0.14);
    p.nod = 0.08;
  },
  plant(p, { beat }) {
    kneel(p);
    const press = sin(beat * TAU);
    p.rLift = 1 + press * 0.16;
    p.lLift = 1 - press * 0.16;
    p.rOut = p.lOut = -0.18;
    p.lean = 0.55;
    p.nod = 0.15;
  },
  chat(p, { t }) {
    const point = sin(t * 2.1);
    p.rLift = 0.7 + max(0, point) * 0.75;
    p.rOut = 0.3;
    p.lLift = 0.3 + max(0, -point) * 0.7;
    p.lOut = 0.36;
    p.tilt = sin(t * 1.5) * 0.04;
    p.nod = sin(t * 4.2) * 0.07;
    p.cock = sin(t * 1.1) * 0.12;
    p.splay = 0.12;
  },
  sit(p, m) {
    const bench = m.seat === 'bench';
    p.y = bench ? -0.045 : -0.205;
    legs(p, bench ? 1.1 : 1.42, bench ? 1.02 : 1.36, bench ? 0.12 : 0.26);
    p.planted = 0;
    p.lean = -0.1 + sin(m.clock * 0.8) * 0.02;
    arms(p, bench ? 0.62 : 0.52, bench ? -0.08 : 0.16);
    p.nod = 0.04;
    p.cock = sin(m.clock * 0.6) * 0.08;
    p.cape = 0.9;
  },
  stretch(p, { t }) {
    const reach = smooth(0.5 + sin(t * 4) * 0.5);
    arms(p, between(2.2, 3, reach), between(0.75, 0.22, reach));
    p.squash = -0.05 * reach;
    p.lean = -0.1 * reach;
    p.nod = -0.28 * reach;
  },
  kite(p, { t }) {
    p.rLift = 2.15 + sin(t * 2.3) * 0.16;
    p.lLift = 1.75 + sin(t * 2.3 + 1) * 0.16;
    p.rOut = p.lOut = -0.12;
    p.lean = -0.16;
    p.nod = -0.34;
    p.tilt = sin(t * 1.7) * 0.06;
    legs(p, 0.32, -0.3, 0.14);
  },
  kick(p, { t, beat }) {
    const swing = max(0, sin(beat * TAU));
    const right = Math.floor(t / 0.7) % 2 === 0;
    legs(p, right ? swing * 1.35 : -0.08, right ? -0.08 : swing * 1.35, 0.08);
    arms(p, 0.1, 0.85);
    p.rLift = right ? -0.4 * swing : 0.6 * swing;
    p.lLift = right ? 0.6 * swing : -0.4 * swing;
    p.lean = -0.14 * swing;
    p.nod = 0.26;
    p.y = swing * 0.03;
  },
  hug(p, { t }) {
    arms(p, 1.5, -0.12);
    p.lean = 0.16;
    p.tilt = sin(t * 2.4) * 0.05;
    p.cock = 0.2;
    p.nod = 0.06;
  },
  jump(p, { beat }) {
    const air = abs(sin(beat * PI));
    p.y = air * 0.32 - (air < 0.2 ? 0.04 : 0);
    p.squash = air < 0.2 ? 0.1 : -0.04;
    arms(p, between(0.9, 2.7, air), 0.4);
    legs(p, air * 0.6, -air * 0.5, 0.18);
    p.nod = -0.18 * air;
    p.cape = air * 0.8;
  },
  strum(p, { t, beat }) {
    p.rLift = 0.82 + sin(beat * TAU) * 0.16;
    p.rOut = -0.34;
    p.lLift = 1.1;
    p.lOut = 0.34;
    p.haft = 0;
    p.tilt = sin(t * 2.2) * 0.06;
    p.nod = 0.06 + sin(beat * TAU) * 0.05;
    p.cock = 0.16;
    legs(p, 0.14, -0.1, 0.14);
    p.y = abs(sin(beat * PI)) * 0.012;
  },
  tell(p, { t }) {
    const sweep = sin(t * 1.9);
    p.rLift = 1.75 + sweep * 0.7;
    p.lLift = 1.5 - sweep * 0.65;
    p.rOut = p.lOut = 0.62;
    p.turn = sin(t * 1.3) * 0.22;
    p.lean = -0.02 + sin(t * 1.3) * 0.08;
    p.nod = -0.08;
    legs(p, 0.2, -0.2, 0.16);
  },
  roll(p, { beat }) {
    const push = sin(beat * TAU);
    arms(p, 1.05 + push * 0.12, 0.1);
    p.lean = 0.48;
    p.y = -0.03;
    legs(p, 0.55 * push + 0.1, -0.55 * push - 0.1, 0.12);
    p.nod = -0.08;
  },
  crouch(p, { t }) {
    p.y = -0.16;
    legs(p, 1.15, 0.95, 0.34);
    p.lean = 0.24;
    arms(p, 0.95 + sin(t * 1.6) * 0.06, -0.24);
    p.nod = -0.1;
    p.cock = sin(t * 0.9) * 0.14;
  },
  lie(p, { clock }) {
    p.lean = -1.48;
    p.planted = 0;
    p.y = 0.1;
    arms(p, 2.75, 0.62);
    legs(p, 0.34, 0, 0.1);
    p.squash = sin(clock * 1.4) * 0.012;
    p.nod = 0.3;
    p.cape = -0.1;
  },
  sprawl(p, { t }) {
    p.lean = -1.5;
    p.planted = 0;
    p.y = 0.1;
    p.rLift = 0.4;
    p.lLift = 0.9 + sin(t * 9) * 0.12;
    p.rOut = 1.35;
    p.lOut = 1.1;
    legs(p, 0.55 + sin(t * 7) * 0.1, 0.12, 0.42);
    p.cock = 0.4;
  },
  count(p, { t }) {
    arms(p, 1.98, -0.36);
    p.lean = 0.14;
    p.nod = 0.24 + sin(t * 6) * 0.04;
    p.tilt = sin(t * 3) * 0.03;
  },
  pray(p, { t }) {
    kneel(p);
    p.rStep = p.lStep = -1.3;
    p.y = -0.17;
    arms(p, 1.34, -0.44);
    p.lean = 0.1 + sin(t * 1.2) * 0.03;
    p.nod = 0.42;
  },
  wave(p, { clock }) {
    p.rLift = 2.85;
    p.rOut = 0.42 + sin(clock * 11) * 0.3;
    p.tilt = 0.05;
    p.cock = -0.14;
    p.splay = 0.12;
  },
  cheer(p, { clock }) {
    const pump = abs(sin(clock * 5));
    p.rLift = 2.3 + pump * 0.6;
    p.lLift = 2.9 - pump * 0.6;
    p.rOut = p.lOut = 0.38;
    p.y = pump * 0.05;
    p.nod = -0.14;
    p.splay = 0.18;
  },
  slash(p, { beat }) {
    const wound = smooth(span(beat, 0.04, 0.5));
    const struck = span(beat, 0.6, 0.86) ** 2;
    p.rLift = between(between(1.2, 2.7, wound), 0.75, struck);
    p.rOut = between(between(0.1, 0.75, wound), -0.55, struck);
    p.haft = between(between(0.4, -0.9, wound), 1.9, struck);
    p.turn = between(between(0, -0.5, wound), 0.55, struck);
    p.lean = between(between(0.1, -0.14, wound), 0.34, struck);
    p.lLift = 1.15;
    p.lOut = -0.1;
    legs(p, between(-0.25, 0.7, struck), between(0.2, -0.55, struck), 0.14);
    p.nod = 0.06;
  },
  thrust(p, { beat }) {
    const drawn = smooth(span(beat, 0.05, 0.5));
    const driven = span(beat, 0.6, 0.8) ** 2;
    p.rLift = between(between(0.9, 0.5, drawn), 1.5, driven);
    p.lLift = between(between(1.1, 0.85, drawn), 1.45, driven);
    p.rOut = 0.12;
    p.lOut = -0.3;
    p.haft = 1.5;
    p.turn = between(between(-0.1, -0.45, drawn), 0.25, driven);
    p.lean = between(between(0.12, -0.06, drawn), 0.4, driven);
    legs(p, between(-0.3, -0.65, driven), between(0.35, 0.85, driven), 0.14);
  },
  bash(p, { beat }) {
    const coiled = smooth(span(beat, 0.05, 0.48));
    const thrown = span(beat, 0.58, 0.82) ** 2;
    p.lLift = between(between(1.1, 0.7, coiled), 1.65, thrown);
    p.lOut = -0.42;
    p.rLift = 0.7;
    p.rOut = 0.6;
    p.haft = 0.2;
    p.turn = between(between(0, 0.5, coiled), -0.5, thrown);
    p.lean = between(between(0.14, 0.02, coiled), 0.44, thrown);
    legs(p, -0.5, 0.65, 0.18);
    p.nod = 0.14;
  },
  draw(p, { beat }) {
    const pull = smooth(span(beat, 0.1, 0.72));
    const loosed = span(beat, 0.76, 0.84);
    p.rLift = 1.55;
    p.rOut = -0.1;
    p.lLift = 1.5;
    p.lOut = between(between(-0.5, 0.5, pull), 0.85, loosed);
    p.haft = 0.12;
    p.turn = between(0.1, 0.5, pull);
    p.lean = between(-0.02, -0.12, pull);
    p.nod = -0.08;
    legs(p, 0.35, -0.3, 0.2);
  },
  brace(p, { clock }) {
    const ready = sin(clock * 2.6);
    p.y = -0.025 + ready * 0.008;
    p.lean = 0.14;
    p.turn = -0.16;
    p.lLift = 1.2 + ready * 0.05;
    p.lOut = -0.14;
    p.rLift = 0.95 - ready * 0.06;
    p.rOut = 0.24;
    p.haft = 0.1;
    p.nod = -0.04;
    legs(p, -0.34, 0.36, 0.2);
  },
  hobble(p, { clock }) {
    p.lean = 0.3 + sin(clock * 3.2) * 0.03;
    p.tilt = -0.12;
    p.lLift = 0.95;
    p.lOut = -0.55;
    p.nod = 0.28;
    p.cock = 0.12;
    legs(p, 0.24, -0.2, 0.14);
  },
  mourn(p, { clock }) {
    arms(p, 0.95, -0.52);
    p.lean = 0.13;
    p.nod = 0.46 + sin(clock * 1.1) * 0.03;
    p.squash = sin(clock * 1.4) * 0.014;
    p.splay = 0.02;
  },
  warm(p, { clock }) {
    arms(p, 1.22 + sin(clock * 1.7) * 0.06, 0.02);
    p.lean = 0.08;
    p.nod = 0.08;
    p.squash = sin(clock * 1.9) * 0.012;
    p.splay = 0.14;
  },
};

function walk(p: Pose, m: Motion): void {
  const swing = sin(m.stride);
  const reach = m.running ? 1.05 : 0.66;
  legs(p, swing * reach, -swing * reach, 0.05);
  p.rLift = -swing * reach * 0.8 + (m.running ? 0.45 : 0.1);
  p.lLift = swing * reach * 0.8 + (m.running ? 0.45 : 0.1);
  p.rOut = p.lOut = m.running ? 0.3 : 0.26;
  p.y = abs(cos(m.stride)) * (m.running ? 0.075 : 0.035) - 0.012;
  p.tilt = cos(m.stride) * 0.045;
  p.turn = swing * 0.12;
  p.lean = m.running ? 0.24 : 0.05;
  p.cock = -p.tilt;
  p.cape = m.running ? 0.75 : 0.28 + abs(swing) * 0.08;
  if (m.gesture === 'hobble') {
    p.rStep *= 0.45;
    p.tilt = -0.1 + max(0, swing) * 0.24;
    p.lean = 0.26;
    p.nod = 0.22;
    p.lLift = 0.95;
    p.lOut = -0.55;
  } else if (m.gesture === 'mourn') p.nod = 0.4;
  if (m.frantic) {
    arms(p, 2.7, 0.45);
    p.rLift += swing * 0.25;
    p.lLift -= swing * 0.25;
    p.nod = -0.16;
  }
}

function glide(p: Pose, m: Motion): void {
  const push = sin(m.stride);
  p.lean = 0.2;
  p.tilt = push * 0.16;
  p.rLift = push * 0.5;
  p.lLift = -push * 0.5;
  p.rOut = p.lOut = 0.8;
  legs(p, push * 0.4, -push * 0.4, 0.16);
  p.cape = 0.6;
}

function paddle(p: Pose, m: Motion): void {
  p.rLift = 1.5 + sin(m.stride) * 0.9;
  p.lLift = 1.5 - sin(m.stride) * 0.9;
  p.rOut = p.lOut = 0.5;
  p.nod = -0.12;
}

function haul(p: Pose, load: Load): void {
  if (load === 'overhead') arms(p, 2.72, 0.42);
  else if (load === 'front') arms(p, 1.12, -0.12);
  else {
    p.rLift = load === 'aloft' ? 2.5 : 1.95;
    p.rOut = load === 'aloft' ? 0.1 : 0.26;
  }
  p.lean += load === 'aloft' ? 0 : 0.05;
}

function bear(p: Pose, m: Motion): void {
  if (m.tool === 'swing') {
    p.rLift = 1.35 + (m.moving ? sin(m.stride) * 0.06 : 0);
    p.rOut = 0.14;
    p.haft = -0.85;
  } else if (m.tool === 'staff') {
    p.rLift = 0.95 + (m.moving ? sin(m.stride) * 0.16 : 0);
    p.rOut = 0.22;
    p.haft = 0;
  } else if (m.tool === 'rod') {
    p.rLift = 1.1;
    p.rOut = 0.05;
    p.haft = 0.55;
  } else if (m.tool === 'lute') SHAPES.strum(p, m);
  else if (m.tool === 'toy' && m.gesture === 'idle') {
    p.haft = 0.7;
    p.rLift = 0.75;
  }
  if (m.guard === 'umbrella') {
    p.lLift = 1.15;
    p.lOut = -0.06;
  } else if (m.guard === 'lantern') {
    p.lLift = 1.25;
    p.lOut = 0.28;
  }
}

export function strike(p: Pose, m: Motion): Pose {
  for (const key of POSE_KEYS) p[key] = REST[key];
  const free = m.gesture === 'idle' || m.gesture === 'chat' || m.gesture === 'warm' || m.gesture === 'cheer' || m.gesture === 'wave';
  if (m.sink > 0.4) paddle(p, m);
  else if (m.moving && m.glide) glide(p, m);
  else if (m.moving) walk(p, m);
  else SHAPES[m.gesture](p, m);
  if (m.moving || free) bear(p, m);
  if (m.load !== 'none') haul(p, m.load);
  if (m.elder && p.planted) {
    p.lean += 0.15;
    p.nod -= 0.1;
  }
  if (m.bearing) {
    arms(p, 2.35, 0.16);
  }
  if (m.sink > 0) p.y -= m.sink * (0.37 + sin(m.clock * 2) * 0.015);
  if (m.riding) {
    p.planted = 0;
    legs(p, 1.35, 1.35, 0.5);
    arms(p, 1.15, 0.1);
    p.lean = 0.04;
  }
  if (m.hop > 0) {
    const air = sin((m.hop / 0.3) * PI);
    p.y += air * 0.11;
    p.rLift += air * 0.7;
    p.lLift += air * 0.7;
  }
  if (m.throwing > 0) {
    const f = 1 - m.throwing / 0.45;
    p.rLift = f < 0.45 ? between(0.4, 2.9, f / 0.45) : between(2.9, 0.7, (f - 0.45) / 0.55);
    p.lean += f < 0.45 ? -0.2 * (f / 0.45) : 0.25;
  }
  return p;
}

export function ease(now: Pose, goal: Pose, share: number): void {
  for (const key of POSE_KEYS) now[key] += (goal[key] - now[key]) * share;
}
