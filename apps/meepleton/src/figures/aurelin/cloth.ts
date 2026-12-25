import { mix, shade } from '../../avatars/dye.ts';
import { ball, bead, drum, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { aim, along, around, metal, set } from '../kit.ts';
import { type Outline, plate, star, tube } from '../parts.ts';
import { type Both, facing, flip, type Frame, held, type Limb, minus, plus, span, unit } from './frame.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI } = Math;
const FINE = 0.004;

export const lathe = (color: string, profile: Outline, at: Vec, size: Vec, turn?: Vec): Piece => ({ form: 'turned', color, at, size, turn, shape: profile });

export function smooth(points: readonly Vec[], fine: number): Vec[] {
  return Array.from({ length: (points.length - 1) * fine + 1 }, (_, n) => {
    const k = Math.min(points.length - 2, Math.floor(n / fine));
    const t = n / fine - k;
    const [a, b, c, d] = [points[Math.max(0, k - 1)], points[k], points[k + 1], points[Math.min(points.length - 1, k + 2)]];
    const at = (i: 0 | 1 | 2) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3);
    return [at(0), at(1), at(2)];
  });
}

export function band(color: string, path: readonly Vec[], wide: readonly [number, number], thick = 0.006, front: Vec = [0, 0, 1], fine = 3): Piece[] {
  const points = smooth(path, fine);
  return points.slice(1).map((point, k) => {
    const from = points[k];
    const t = k / (points.length - 1);
    const half = (wide[0] + (wide[1] - wide[0]) * t) / 2;
    return lathe(color, [[half, -FINE * 1.1], [half, FINE * 1.1]], along(from, point, 0.5), [1, span(from, point) / FINE / 2, thick / (half * 2)], facing(minus(from, point), front));
  });
}

export function cord(color: string, path: readonly Vec[], from: number, to = from, fine = 3): Piece[] {
  const points = smooth(path, fine);
  const thick = (k: number) => from + ((to - from) * k) / (points.length - 1);
  return points.slice(1).map((point, k) => {
    const [a, b] = [points[k], point];
    return lathe(color, [[thick(k), -FINE * 1.12], [thick(k + 1), FINE * 1.12]], along(a, b, 0.5), [1, span(a, b) / FINE / 2, 1], aim(a, b));
  });
}

export function rope(color: string, path: readonly Vec[], from: number, to = from, fine = 5): Piece[] {
  return cord(color, path, from, to, fine).map((p) => {
    const [low, high] = p.shape ?? [[from, -FINE], [to, FINE]];
    return { ...p, shape: [[low[0], low[1] * 1.02], low, high, [high[0], high[1] * 1.02]] };
  });
}

export function prayer(paint: Paint, path: readonly Vec[], wide: number, front: Vec = [0, 0, 1], seal = true): Piece[] {
  const points = smooth(path, 6);
  const strips = band(paint.parchment, path, [wide, wide * 0.92], 0.004, front, 6);
  const words = points.slice(1).flatMap((point, k) => {
    if (k % 7 === 6) return [];
    const from = points[k];
    const long = span(from, point);
    return [-1, 1].flatMap((s) => held([slab('#4d3a26', [sin(k * 3) * wide * 0.07, long * 0.1, s * 0.0026], [wide * (0.5 + (k % 3) * 0.1), 0.0026, 0.0012])], along(from, point, 0.5), minus(from, point), front));
  });
  const wax = held([bead(paint.crimson, [0, 0, 0.004], [wide * 0.72, wide * 0.72, 0.012]), ...star(paint.pale, [0, 0, 0.011], wide * 0.46)], points[0], minus(points[0], points[1]), front);
  return [...strips, ...words, ...(seal ? wax : [])];
}

const wavy = (rows: readonly number[], crease = 0.0052): number[] => rows.flatMap((r, k) => (k === rows.length - 1 ? [r] : [r, (r + rows[k + 1]) / 2 + (k % 2 ? -crease : crease)]));

export function grasp(skin: string, at: Vec, haft: Vec, arm: Vec, left = false, thick = 0.013, glove = false): Piece[] {
  const finger = shade(skin, glove ? 1.08 : 1);
  const pieces = [
    bead(skin, [-0.004, 0, -0.016], [0.05, 0.068, 0.034]),
    bead(skin, [0.002, 0, -0.034], [0.042, 0.05, 0.04]),
    ...[0, 1, 2, 3].flatMap((k) =>
      cord(k % 2 ? shade(finger, 0.93) : finger, [-2.1, -1.15, -0.25, 0.6, 1.1].map((a): Vec => [sin(a) * (thick + 0.0075), 0.0255 - k * 0.017 + (a > 0 ? 0.002 : 0), cos(a) * (thick + 0.0075)]), 0.0095, 0.0075, 2),
    ),
    ...(glove ? [0, 1, 2, 3].map((k) => bead(shade(finger, 1.1), [-thick - 0.012, 0.0255 - k * 0.017, 0.001], [0.016, 0.015, 0.02])) : []),
    ...cord(shade(finger, 0.97), [2.3, 1.5, 0.75, 0.25].map((a, n): Vec => [sin(a) * (thick + 0.01), 0.008 + n * 0.009, cos(a) * (thick + 0.01)]), 0.0115, 0.0085, 2),
  ];
  return held(left ? flip(pieces) : pieces, at, haft, arm);
}

export function palm(skin: string, at: Vec, reach: Vec, out: Vec, left = false, curl = 0.3, point = false): Piece[] {
  const digits = [0, 1, 2, 3].flatMap((k) => {
    const x = -0.018 + k * 0.0118;
    const long = [0.034, 0.04, 0.037, 0.029][k];
    const bent = point && k > 0 ? 1.75 : curl;
    const base: Vec = [x, 0.026, 0];
    const mid: Vec = [x * 1.15, 0.026 + cos(bent * 0.6) * long * 0.55, sin(bent * 0.6) * long * 0.55];
    const tip: Vec = [x * 1.2, mid[1] + cos(bent * 1.7) * long * 0.5, mid[2] + sin(bent * 1.7) * long * 0.5];
    return [tube(skin, base, mid, [0.0068, 0.0066]), tube(shade(skin, 0.97), mid, tip, [0.0066, 0.0062, 0.0036])];
  });
  const pieces = [
    bead(skin, [-0.001, 0.004, 0], [0.052, 0.06, 0.024]),
    bead(skin, [0, -0.022, -0.002], [0.036, 0.04, 0.028]),
    ...digits,
    tube(skin, [-0.02, -0.006, 0.004], [-0.036, 0.014, 0.014], [0.0085, 0.0082]),
    tube(skin, [-0.036, 0.014, 0.014], [-0.034, 0.032, 0.02], [0.008, 0.0072, 0.004]),
  ];
  return held(left ? flip(pieces) : pieces, at, reach, out);
}

export type Sleeve = { color: string; cuff?: string; skin: string; rolled?: boolean; bell?: number; brace?: string; slim?: number };

export function sleeve({ top, mid, end }: Limb, { color, cuff = shade(color, 0.7), skin, rolled = false, bell = 0, brace, slim = 1 }: Sleeve): Piece[] {
  const wrist = along(mid, end, 0.84);
  const fore = unit(minus(wrist, mid));
  const upper = [bead(color, top, [0.104 * slim, 0.1 * slim, 0.1 * slim]), tube(color, top, mid, wavy([0.047, 0.049, 0.045, 0.043, 0.039]).map((r) => r * slim)), bead(color, mid, [0.083 * slim, 0.083 * slim, 0.083 * slim])];
  const bare = tube(skin, along(mid, wrist, -0.05), along(mid, end, 0.92), [0.031, 0.0355, 0.034, 0.028, 0.0225, 0.021]);
  if (rolled) return [...upper, bare, ...[0.02, 0.12].map((t, k) => held([ring(k ? shade(color, 1.12) : cuff, [0, 0, 0], [0.098 - k * 0.006, 0.098 - k * 0.006, 0.034], [PI / 2, 0, 0.3])], along(mid, wrist, t), fore)[0]), ...(brace ? bracer(brace, mid, wrist) : [])];
  if (bell) {
    const rim = (r: number, y: number): readonly [number, number] => [r, y];
    return [...upper, bare, ...held([lathe(color, [rim(0.041, 0), rim(0.04, 0.35), rim(0.048, 0.7), rim(0.052 + bell, 1), rim(0.047 + bell, 1.0), rim(0.034, 0.6)], [0, 0, 0], [1, span(mid, wrist) * 0.98, 1.12]), ring(cuff, [0, span(mid, wrist) * 0.965, 0], [(0.054 + bell) * 2.06, (0.054 + bell) * 2.3, 0.02], [PI / 2, 0, 0])], mid, fore)];
  }
  return [...upper, bare, tube(color, mid, wrist, wavy([0.041, 0.043, 0.038, 0.034, 0.03], 0.0025).map((r) => r * slim)), ...held([lathe(cuff, [[0.031, -0.5], [0.0345, -0.4], [0.035, 0.4], [0.031, 0.5]], [0, 0, 0], [1, 0.026, 1])], wrist, fore), ...(brace ? bracer(brace, mid, wrist) : [])];
}

function bracer(color: string, mid: Vec, wrist: Vec): Piece[] {
  const fore = minus(wrist, mid);
  return [tube(color, along(mid, wrist, 0.36), along(mid, wrist, 0.97), [0.0385, 0.041, 0.036, 0.0325]), ...[0.44, 0.66, 0.88].map((t) => held([ring(shade(color, 0.65), [0, 0, 0], [0.094 - t * 0.022, 0.094 - t * 0.022, 0.011], [PI / 2, 0, 0])], along(mid, wrist, t), fore)[0])];
}

export const tread = (pieces: readonly Piece[], ankle: Vec, toe: number, pitch: number): Piece[] => set(set(pieces, [0, 0, 0], [pitch, 0, 0]), ankle, [0, toe, 0]);

export type Hose = { color: string; boot: string; wrap?: string; cuff?: string; tall?: number; robed?: boolean; thigh?: number };

export function trouser(frame: Frame, k: 0 | 1, { color, boot, wrap, cuff = shade(boot, 1.25), tall = 0.6, robed = false, thigh = 1 }: Hose): Piece[] {
  const { top, mid, end } = frame.legs[k];
  const toe = frame.toes[k];
  const up = minus(mid, end);
  const front: Vec = [sin(toe), 0, cos(toe)];
  const cuffAt = along(end, mid, tall);
  const foot = tread(
    [
      { ...tube(boot, [0, 0.05, -0.01], [0, -0.012, -0.004], [0.036, 0.037, 0.04]) },
      bead(boot, [0, -0.02, -0.014], [0.07, 0.06, 0.072]),
      bead(boot, [0, -0.022, 0.03], [0.072, 0.054, 0.084]),
      bead(shade(boot, 1.08), [0, -0.03, 0.068], [0.068, 0.043, 0.066]),
      ...[0.012, 0.032].map((z) => bead(shade(boot, 0.68), [0, 0.0015 - z * 0.18, z + 0.01], [0.05, 0.012, 0.01], [0.5, 0, 0])),
      slab(shade(boot, 0.5), [0, -0.051, 0.022], [0.066, 0.012, 0.148]),
      slab(shade(boot, 0.5), [0, -0.047, -0.03], [0.056, 0.018, 0.04]),
    ],
    end,
    toe,
    frame.pitch[k],
  );
  return [
    ...(robed ? [] : [tube(color, along(mid, top, 1.08), mid, wavy([0.056, 0.06, 0.057, 0.053, 0.048].map((r) => r * thigh), 0.003)), bead(color, mid, [0.096 * thigh, 0.096 * thigh, 0.096 * thigh]), tube(color, mid, cuffAt, wavy([0.049 * thigh, 0.053, 0.05], 0.003))]),
    tube(boot, cuffAt, end, [0.049, 0.05, 0.045, 0.039, 0.037]),
    ...held([lathe(cuff, [[0.05, -0.5], [0.0555, -0.3], [0.054, 0.4], [0.046, 0.5]], [0, 0, 0], [1, 0.034, 1])], cuffAt, up, front),
    ...(wrap ? [0.12, 0.27, 0.42, 0.57, 0.72, 0.87].map((t, n) => held([ring(n % 2 ? wrap : shade(wrap, 0.86), [0, 0, 0], [0.096 + t * 0.016, 0.096 + t * 0.016, 0.026], [PI / 2 + (n % 2 ? 0.28 : -0.28), 0, 0])], along(end, cuffAt, t), up, front)[0]) : []),
    ...foot,
  ];
}

export type Dress = { color: string; trim?: string; top: Both<number>; hem: Both<number>; from: Vec; to: Vec; count?: number; seed?: number; gap?: Both<number>; ragged?: number; stride?: number };

export function skirt({ color, trim, top, hem, from, to, count = 20, seed = 0, gap, ragged = 0.04, stride = gap ? 0 : 0.05 }: Dress): Piece[] {
  const [start, sweep] = gap ? [gap[0], gap[1] - gap[0]] : [0, PI * 2];
  const girth = ((hem[0] + hem[1]) * sweep) / 2 / count;
  const drop = span(from, to);
  const folds = around(count, (a, k) => {
    const wild = 1 + ragged * sin(k * 2.3 + seed);
    const rim = (t: number): Vec => {
      const w = top[0] + (hem[0] * wild - top[0]) * t;
      const d = top[1] + (hem[1] * wild - top[1]) * t;
      const base = along(from, to, t);
      return [base[0] + sin(a + 0.06 * sin(k * 1.7 + seed) * t) * w, base[1] - (t === 1 ? ragged * drop * 0.5 * sin(k * 1.9 + seed) : 0), base[2] + cos(a + 0.06 * sin(k * 1.7 + seed) * t) * (d + stride * t * Math.max(0, cos(a)))];
    };
    const tone = [color, shade(color, 0.93), shade(color, 1.06)][k % 3];
    const [high, low] = [rim(0), rim(1)];
    const thick = [0.32, 0.46, 0.58, 0.68, 0.74].map((t) => girth * t + 0.004);
    return [tube(tone, high, low, thick), ...(trim ? [tube(trim, along(high, low, 0.93), along(high, low, 1.008), [thick[4] * 1.02, thick[4] * 1.09, thick[4] * 1.04])] : [])];
  }, start, sweep);
  const lining = gap ? [] : [{ ...tube(shade(color, 0.5), from, along(from, to, 0.97), [top[0] * 0.96, top[0] + (hem[0] - top[0]) * 0.45, hem[0] * 0.97]), size: [1, drop, hem[1] / hem[0]] as Vec }];
  return [...folds.flat(), ...lining];
}

export function girdle(paint: Paint, y: number, wide: Both<number>, color = paint.leather, tall = 0.03): Piece[] {
  return [
    lathe(color, [[wide[0] - 0.004, -0.5], [wide[0], -0.4], [wide[0], 0.4], [wide[0] - 0.004, 0.5]], [0, y, 0], [1, tall, wide[1] / wide[0]]),
    ...metal(ring(paint.gold, [0, y, wide[1] + 0.003], [tall * 1.35, tall * 1.35, 0.014]), slab(paint.pale, [0, y, wide[1] + 0.006], [0.005, tall * 1.05, 0.006])),
    ...around(11, (a) => metal(bead(paint.pale, [sin(a) * wide[0], y, cos(a) * wide[1]], [0.0085, 0.0085, 0.0085]))[0], 0.5, 2 * PI - 1),
  ];
}

export function pouch(color: string, at: Vec, angle: number, size = 1): Piece[] {
  return held(
    [bead(color, [0, -0.02, 0.012], [0.056, 0.056, 0.038]), bead(shade(color, 1.18), [0, -0.004, 0.017], [0.058, 0.034, 0.036]), slab(shade(color, 0.65), [0, 0.002, 0.032], [0.01, 0.036, 0.008]), ...metal(bead('#d0a552', [0, -0.012, 0.0365], [0.011, 0.011, 0.008]))],
    at,
    [0, 1, 0],
    [sin(angle), 0, cos(angle)],
    size,
  );
}

export type Shirt = { color: string; collar?: string; wide?: number; deep?: number; belly?: number };

export function bodice({ color, collar = shade(color, 0.7), wide = 1, deep = 1, belly = 0 }: Shirt): Piece[] {
  const crease = shade(color, 0.86);
  return [
    { ...tube(color, [0, -0.045, 0], [0, 0.325, -0.004], [0.092, 0.09 + belly * 0.5, 0.084 + belly, 0.088 + belly * 0.8, 0.098 + belly * 0.3, 0.106, 0.108, 0.1, 0.082, 0.05].map((r) => r * wide)), size: [1, 0.37, 0.78 * deep] },
    ...pair(...[0, 1, 2].map((k) => tube(crease, [(0.03 + k * 0.022) * wide, 0.03 + k * 0.012, (0.062 + belly * 0.6 - k * 0.009) * deep * wide], [(0.053 + k * 0.02) * wide, 0.13 + k * 0.035, (0.067 - k * 0.013 + belly * 0.4) * deep * wide], [0.002, 0.0058, 0.002]))),
    ...pair(tube(crease, [0.034 * wide, 0.21, 0.074 * deep * wide], [0.082 * wide, 0.262, 0.046 * deep * wide], [0.002, 0.006, 0.002]), tube(crease, [0.05 * wide, 0.19, 0.071 * deep * wide], [0.095 * wide, 0.225, 0.04 * deep * wide], [0.002, 0.005, 0.002])),
    { ...tube(collar, [0, 0.3, -0.004], [0, 0.332, -0.012], [0.06, 0.052, 0.044, 0.046]), size: [1, 0.04, 0.92] },
  ];
}

export function mantle(color: string, trim: string, wide = 0.165, drop = 0.1, seed = 1): Piece[] {
  return [
    ...skirt({ color, trim, stride: 0, top: [0.045, 0.044], hem: [wide, wide * 0.72], from: [0, 0.335, -0.006], to: [0, 0.335 - drop, -0.004], count: 24, seed, ragged: 0.03 }),
    { ...tube(shade(color, 1.05), [0, 0.3, -0.006], [0, 0.35, -0.008], [0.07, 0.06, 0.052]), size: [1, 0.05, 0.95] },
  ];
}

export function hood(color: string, lining = shade(color, 0.5), peak = 0.03): Piece[] {
  return held(
    [
      lathe(color, [[0.01, -0.58], [0.034, -0.42], [0.055, -0.14], [0.066, 0.1], [0.0705, 0.32], [0.069, 0.46], [0.063, 0.5], [0.058, 0.4], [0.048, -0.1]], [0, 0, 0], [0.98, 0.156, 1.14]),
      lathe(lining, [[0.045, -0.12], [0.057, 0.3], [0.061, 0.465], [0.0575, 0.46], [0.044, -0.1]], [0, 0, 0], [0.98, 0.156, 1.14]),
      ring(shade(color, 1.16), [0, 0.073, 0], [0.139, 0.162, 0.018], [PI / 2, 0, 0]),
      bead(color, [0, -0.09, 0.02 + peak], [0.05, 0.06, 0.05]),
      ...pair(tube(shade(color, 0.88), [0.05, 0.05, -0.05], [0.066, 0.03, 0.03], [0.002, 0.006, 0.002]), tube(shade(color, 0.88), [0.05, -0.02, -0.045], [0.068, -0.01, 0.03], [0.002, 0.006, 0.002])),
    ],
    [0, 0.014, -0.012],
    [0, -0.1, 1],
    [0, -1, -0.1],
  );
}

export function token(paint: Paint, at: Vec, size = 0.036): Piece[] {
  return [...metal(drum(paint.gold, at, [size, 0.008, size], 0.9, [PI / 2, 0, 0]), ring(paint.pale, at, [size * 1.12, size * 1.12, 0.01])), ...star(paint.pale, [at[0], at[1], at[2] + 0.006], size * 0.84)];
}

export function necklace(paint: Paint, y: number, deep: number, front: number): Piece[] {
  const links = around(17, (a) => metal(bead(a % 2 ? paint.gold : paint.pale, [sin(a) * 0.062, y + (1 - cos(a)) * 0.05 + deep, 0.012 + cos(a) * front], [0.009, 0.009, 0.009]))[0], -1.5, 3);
  return [...links, ...token(paint, [0, y + deep - 0.014, front + 0.016])];
}

export function apron(color: string, trim: string, from: Vec, to: Vec, wide: Both<number>, bow = 0.6): Piece[] {
  const long = span(from, to);
  const shape: Outline = [[-0.5 * (wide[0] / wide[1]), 0.5], [0.5 * (wide[0] / wide[1]), 0.5], [0.46, 0.1], [0.5, -0.42], [0.2, -0.5], [-0.24, -0.49], [-0.5, -0.4], [-0.46, 0.1]];
  const turn = facing(minus(from, to), [0, 0, 1]);
  const at = along(from, to, 0.5);
  return [plate(trim, shape, at, [wide[1], long, 0.014], turn, 0.5, bow), plate(color, shape, plus(at, [0, 0.003, 0.0035]), [wide[1] * 0.92, long * 0.94, 0.014], turn, 0.5, bow * 0.9)];
}

export const freckled = (skin: string, spots: number): Piece[] => pair(...Array.from({ length: spots }, (_, k) => ball(mix(skin, '#8a4a30', 0.5), [0.017 + (k % 3) * 0.007, -0.006 - Math.floor(k / 3) * 0.0055, 0.0525 - (k % 3) * 0.0032], [0.0024, 0.0024, 0.002])));
export const bandage = (limb: Limb, color: string, from: number, to: number, wide: number): Piece[] =>
  Array.from({ length: 6 }, (_, k) => held([ring(k % 2 ? color : shade(color, 0.86), [0, 0, 0], [wide, wide, 0.024], [PI / 2 + (k % 2 ? 0.25 : -0.2), 0, 0])], along(limb.mid, limb.end, from + ((to - from) * k) / 5), minus(limb.end, limb.mid))[0]);
export const forward = (limb: Limb): Vec => unit(minus(limb.end, limb.mid));
