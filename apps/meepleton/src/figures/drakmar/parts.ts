import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { aim, along, around, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';

const { asin, atan2, cos, hypot, sin, PI, floor, min, max } = Math;

export type Paint = {
  iron: string;
  soot: string;
  edge: string;
  red: string;
  deep: string;
  bronze: string;
  brass: string;
  cloak: string;
  lining: string;
  bone: string;
  leather: string;
  strap: string;
  fur: string;
  frost: string;
  cream: string;
  ember: string;
  heat: string;
};

export const paintOf = (livery: Livery): Paint => {
  const red = mix(livery.primary, '#7e1512', 0.62);
  const bronze = mix(livery.secondary, '#94551f', 0.72);
  return {
    iron: mix(livery.metal, '#574c4a', 0.62),
    soot: mix(livery.metal, '#1c191f', 0.6),
    edge: mix(livery.metal, '#968a86', 0.55),
    red,
    deep: shade(red, 0.62),
    bronze,
    brass: mix(livery.secondary, '#c58a3c', 0.5),
    cloak: shade(mix(livery.primary, '#8c1a16', 0.4), 0.74),
    lining: shade(red, 0.42),
    bone: mix(livery.secondary, '#e8dcc0', 0.6),
    leather: '#5a3626',
    strap: '#38231c',
    fur: '#3d2a20',
    frost: '#8a6442',
    cream: livery.secondary,
    ember: '#d03f00',
    heat: '#f58a10',
  };
};

export const plus = (a: Vec, b: Vec, by = 1): Vec => [a[0] + b[0] * by, a[1] + b[1] * by, a[2] + b[2] * by];
export const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const span = (a: Vec): number => hypot(a[0], a[1], a[2]);
export const unit = (a: Vec): Vec => plus([0, 0, 0], a, 1 / (span(a) || 1));

export function orient(up: Vec, out: Vec): Vec {
  const y = unit(up);
  const z = unit(plus(out, y, -dot(out, y)));
  const x = cross(y, z);
  return [atan2(-z[1], z[2]), asin(max(-1, min(1, z[0]))), atan2(-y[0], x[0])];
}

export const stand = (pieces: readonly Piece[], at: Vec, up: Vec, out: Vec, scale = 1): Piece[] => set(pieces, at, orient(up, out), scale);
export const outward = (out: Vec, hint: Vec): Vec => orient(plus(hint, unit(out), -dot(hint, unit(out))), out);
export const facing = (pieces: readonly Piece[], at: Vec, yaw: number, pitch = 0, roll = 0): Piece[] => set(set(pieces, [0, 0, 0], [pitch, 0, roll]), at, [0, yaw, 0]);
export const oval = (p: Piece, wide: number, deep: number): Piece => ({ ...p, size: [p.size[0] * wide, p.size[1], p.size[2] * deep] });

export const trail = (points: readonly Vec[], fine: number): Vec[] =>
  Array.from({ length: (points.length - 1) * fine + 1 }, (_, n) => {
    const k = min(points.length - 2, floor(n / fine));
    const t = n / fine - k;
    const [a, b, c, d] = [points[max(0, k - 1)], points[k], points[k + 1], points[min(points.length - 1, k + 2)]];
    const ease = (i: 0 | 1 | 2) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3);
    return [ease(0), ease(1), ease(2)];
  });

export function cord(color: string | ((t: number) => string), points: readonly Vec[], thick: (t: number) => number, fine = 3, ridge = 0): Piece[] {
  const path = trail(points, fine);
  const last = path.length - 1;
  return path.slice(1).map((to, k) => {
    const from = path[k];
    const [t0, t1] = [k / last, (k + 1) / last];
    return tube(typeof color === 'string' ? color : color(t0), from, along(from, to, 1.12), [thick(t0) * (1 + ridge), thick(t1) * (1 - ridge * 0.6)]);
  });
}

export const taper = (from: number, to: number) => (t: number) => from + (to - from) * t;

export const horn = (color: string, tip: string, points: readonly Vec[], thick: number, fine = 4): Piece[] =>
  cord((t) => mix(color, tip, max(0, t * 1.5 - 0.35)), points, (t) => thick * (1 - t) ** 0.75 + 0.0012, fine, 0.09);

export const mirrored = (pieces: readonly Piece[]): Piece[] =>
  pieces.map((p) => ({ ...p, at: [-p.at[0], p.at[1], p.at[2]], turn: p.turn && [p.turn[0], -p.turn[1], -p.turn[2]], sway: p.form === 'plate' ? p.sway : p.sway && -p.sway, shape: p.form === 'plate' ? p.shape?.map(([x, y]): [number, number] => [-x, y]) : p.shape }));
export const both = (pieces: readonly Piece[]): Piece[] => [...pieces, ...mirrored(pieces)];

export const lock = (color: string, root: Vec, tip: Vec, wide: number): Piece => ({ form: 'blade', color, at: along(root, tip, 0.5), size: [wide, span(minus(tip, root)), wide * 0.6], turn: aim(root, tip), taper: 0.3 });
export const fang = (color: string, root: Vec, tip: Vec, wide: number): Piece => ({ form: 'blade', color, at: along(root, tip, 0.5), size: [wide, span(minus(tip, root)), wide], turn: aim(root, tip), taper: 0.12 });
export const spike = (color: string, root: Vec, tip: Vec, wide: number): Piece => ({ ...tube(color, root, tip, [wide, wide * 0.72, wide * 0.4, 0.0006]), metal: true });

export type Mantle = { wide?: number; deep?: number; y?: number; long?: number; rows?: number; count?: number; drop?: number; from?: number; sweep?: number };
export function mantle({ fur, frost }: Paint, { wide = 0.165, deep = 0.115, y = 0.34, long = 0.075, rows = 5, count = 36, drop = 0.1, from = 0, sweep = PI * 2 }: Mantle = {}): Piece[] {
  return Array.from({ length: rows }, (_, row) => {
    const t = row / max(1, rows - 1);
    return around(
      count,
      (a, k) => {
        const jitter = sin(k * 5.3 + row * 2.1);
        const out = 0.52 + 0.48 * (1 - t);
        const root: Vec = [sin(a) * wide * out, y - (1 - t) * drop + jitter * 0.004, cos(a) * deep * out];
        const reach = long * (0.85 + 0.3 * sin(k * 3.7 + row));
        const tip: Vec = [root[0] + sin(a + jitter * 0.35) * reach * 0.62, root[1] - reach * (0.72 - t * 0.35), root[2] + cos(a + jitter * 0.35) * reach * 0.62];
        return lock(mix(fur, frost, max(0, t * 0.75 + jitter * 0.28)), root, tip, 0.019 + 0.005 * jitter);
      },
      from + row * 0.11,
      sweep,
    );
  }).flat();
}

export const cuff = (paint: Paint, at: Vec, up: Vec, radius: number, long = 0.04, count = 16): Piece[] =>
  stand(
    [0, 1].flatMap((row) =>
      around(count, (a, k) => {
        const root: Vec = [sin(a) * radius * 0.8, row * long * 0.32, cos(a) * radius * 0.8];
        return lock(mix(paint.fur, paint.frost, 0.25 + row * 0.35 + 0.25 * sin(k * 4.1 + row)), root, [sin(a) * radius * 1.45, root[1] - long * (0.8 + 0.25 * sin(k * 2.9)), cos(a) * radius * 1.45], radius * 0.42);
      }, row * 0.2),
    ),
    at,
    up,
    [0.01, 0.02, 1],
  );

export const SCALE: Outline = [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.02], [0.27, -0.34], [0, -0.5], [-0.27, -0.34], [-0.5, -0.02]];

const LINK: Outline = [[-0.5, 0.5], [0.5, 0.5], [0.46, -0.1], [0, -0.5], [-0.46, -0.1]];
export type Mail = { rows: number; count: number; size: number; from?: number; sweep?: number; lift?: number };
export function mail(colors: readonly string[], profile: (t: number) => readonly [number, number], tall: number, { rows, count, size, from = 0, sweep = PI * 2, lift = 0.24 }: Mail): Piece[] {
  return Array.from({ length: rows }, (_, row) => {
    const t = (row + 0.5) / rows;
    const [wide, deep] = profile(t);
    const step = sweep / (sweep >= PI * 2 ? count : count - 1);
    return around(
      count,
      (a, k) => facing([{ ...plate(colors[(k * 3 + row * 5) % colors.length], LINK, [0, 0, 0], [size, size * 1.35, size * 0.2], undefined, 0.9), metal: true }], [sin(a) * wide, t * tall, cos(a) * deep], atan2(sin(a) * deep, cos(a) * wide), -lift)[0],
      from + (row % 2) * step * 0.5,
      sweep,
    );
  }).flat();
}

export const FLAME: Outline = [[0, -0.5], [0.24, -0.42], [0.36, -0.2], [0.33, 0.04], [0.24, 0.16], [0.2, 0.02], [0.13, 0.24], [0.02, 0.5], [-0.03, 0.26], [-0.14, 0.1], [-0.2, 0.22], [-0.33, 0.0], [-0.35, -0.22], [-0.22, -0.42]];

export const LICK: Outline = [[0, -0.5], [0.27, -0.42], [0.43, -0.18], [0.36, 0.06], [0.21, 0.2], [0.22, 0.34], [0.34, 0.5], [0.06, 0.38], [-0.08, 0.2], [-0.27, 0.04], [-0.42, -0.18], [-0.28, -0.42]];

export const crest = (color: string, core: string, at: Vec, size: number, turn: Vec = [0, 0, 0]): Piece[] =>
  set([{ ...plate(color, FLAME, [0, 0, 0], [size * 0.86, size, size * 0.12], undefined, 0.8), metal: true }, ...glow(plate(core, FLAME, [0.01 * size, -0.12 * size, size * 0.1], [size * 0.38, size * 0.46, size * 0.07], undefined, 0.7))], at, turn);

export function flames({ ember, heat }: Pick<Paint, 'ember' | 'heat'>, at: Vec, tall: number, seed = 0, licks = 7): Piece[] {
  const swell = (fat: number) => (t: number) => fat * (t < 0.3 ? 0.55 + 1.5 * t : 1 - ((t - 0.3) / 0.7) ** 1.3) + 0.0008;
  const tongue = (color: string, k: number, out: number, reach: number, fat: number): Piece[] => {
    const a = k * 2.4 + seed;
    const [x, z] = [sin(a) * out, cos(a) * out];
    const [u, w] = [sin(a + 1.4) * out, cos(a + 1.4) * out];
    return cord(color, [[x * 0.6, 0, z * 0.6], [x * 1.25, reach * 0.34, z * 1.25], [x * 0.6 + u * 0.4, reach * 0.7, z * 0.6 + w * 0.4], [x * 0.8 + u, reach, z * 0.8 + w]], swell(fat), 2);
  };
  return set(
    glow(
      ...tongue(heat, 0, tall * 0.05, tall * 0.8, tall * 0.13),
      ...Array.from({ length: licks }, (_, k) => tongue(k % 3 === 2 ? heat : k % 2 ? ember : '#a82400', k, tall * (0.14 + 0.05 * (k % 2)), tall * (0.55 + 0.45 * sin(k * 2.7 + seed) ** 2), tall * 0.095)).flat(),
    ),
    at,
  );
}

export const crack = (color: string, points: readonly Vec[], thick = 0.004): Piece[] => glow(...points.slice(1).map((to, k) => tube(color, points[k], along(points[k], to, 1.06), [thick * (1 - (k / points.length) * 0.6), thick * (1 - ((k + 1) / points.length) * 0.6)])));

export function sash(color: string, path: readonly Vec[], wide: number, stud?: string, thick = 0.008): Piece[] {
  const points = trail(path, 4);
  return points.slice(1).flatMap((to, k) => {
    const from = points[k];
    const middle = along(from, to, 0.5);
    const turn = orient(minus(to, from), [middle[0], 0, middle[2]]);
    const strip = slab(k % 2 ? color : shade(color, 0.93), middle, [wide, span(minus(to, from)) * 1.25, thick], turn);
    return stud && k % 3 === 1 ? [strip, ...set(metal(bead(stud, [0, 0, thick * 0.6], [wide * 0.36, wide * 0.36, thick])), middle, turn)] : [strip];
  });
}

export function panel(color: string, corners: readonly Vec[], thick = 0.005, dome = 2): Piece {
  const middle = corners.reduce((sum, corner) => plus(sum, corner, 1 / corners.length), [0, 0, 0] as Vec);
  const up = unit(minus(corners[1], corners[0]));
  const out = unit(corners.reduce((sum, corner, k) => plus(sum, cross(minus(corners[(k + 1) % corners.length], middle), minus(corner, middle))), [0, 0, 0] as Vec));
  const right = cross(unit(plus(up, out, -dot(up, out))), out);
  const outline = corners.map((corner): [number, number] => {
    const away = minus(corner, middle);
    return [dot(away, right) * 1.02, dot(away, unit(plus(up, out, -dot(up, out)))) * 1.02];
  });
  return plate(color, outline, middle, [1, 1, thick], orient(up, out), dome);
}

export const band = (color: string, at: Vec, up: Vec, radius: number, tall: number, deep = 1): Piece =>
  stand([{ ...ring(color, [0, 0, 0], [radius * 2.28, radius * 2.28 * deep, tall], [PI / 2, 0, 0]), metal: true }], at, up, [0.01, 0.02, 1])[0];

export const rivets = (color: string, spots: readonly Vec[], size = 0.011): Piece[] => spots.map((at) => ({ ...bead(color, at, [size, size, size]), metal: true }));

export function pouch(color: string, buckle: string, scale = 1): Piece[] {
  return set([bead(color, [0, -0.026, 0.016], [0.058, 0.062, 0.042]), plate(shade(color, 0.78), [[-0.5, 0.5], [0.5, 0.5], [0.48, -0.1], [0, -0.5], [-0.48, -0.1]], [0, -0.012, 0.034], [0.06, 0.044, 0.01], [-0.12, 0, 0], 0.6), slab(shade(color, 0.6), [0, 0.006, 0.012], [0.05, 0.014, 0.034]), ...metal(bead(buckle, [0, -0.027, 0.041], [0.012, 0.012, 0.008]))], [0, 0, 0], [0, 0, 0], scale);
}

export const vial = (glass: string, cork: string): Piece[] => [...glow(tube(glass, [0, -0.05, 0], [0, -0.012, 0], [0.01, 0.014, 0.012, 0.006])), tube(cork, [0, -0.014, 0], [0, 0.002, 0], [0.007, 0.008])];

export const dagger = (paint: Paint, long = 0.15): Piece[] => [
  tube(paint.strap, [0, -long, 0], [0, 0, 0], [0.004, 0.012, 0.014, 0.0155], 0.6),
  ...metal(tube(paint.bronze, [0, -long - 0.012, 0], [0, -long + 0.03, 0], [0.004, 0.0095, 0.0115], 0.7), slab(paint.bronze, [0, 0.006, 0], [0.056, 0.012, 0.018]), bead(paint.brass, [0, 0.066, 0], [0.022, 0.02, 0.022])),
  ...[0, 1, 2, 3, 4].map((k) => tube(k % 2 ? paint.red : shade(paint.red, 0.8), [0, 0.011 + k * 0.01, 0], [0, 0.021 + k * 0.01, 0], [0.0075, 0.009, 0.0075])),
];

export const ropeCoil = (color: string, at: Vec, size = 0.05): Piece[] =>
  set(
    [0, 1, 2].flatMap((k) => cord(k % 2 ? shade(color, 0.86) : color, around(11, (a): Vec => [(k - 1) * 0.011, sin(a) * size * (1 - k * 0.05), cos(a) * size * 0.7], 0, PI * 2 - 0.001), () => 0.0075, 1)),
    at,
    [0.1, 0.4, -0.15],
  );
