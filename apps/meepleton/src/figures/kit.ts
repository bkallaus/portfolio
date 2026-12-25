import { shade } from '../avatars/dye.ts';
import { bead, drum, gem, type Piece, slab, type Vec } from '../avatars/piece.ts';

type Matrix = readonly [number, number, number, number, number, number, number, number, number];

const { atan2, asin, cos, hypot, sin, PI } = Math;

const matrixOf = ([x, y, z]: Vec): Matrix => {
  const [a, b, c, d, e, f] = [cos(x), sin(x), cos(y), sin(y), cos(z), sin(z)];
  return [c * e, -c * f, d, a * f + b * e * d, a * e - b * f * d, -b * c, b * f - a * e * d, b * e + a * f * d, a * c];
};
const times = (m: Matrix, n: Matrix): Matrix => {
  const cell = (r: number, c: number) => m[r * 3] * n[c] + m[r * 3 + 1] * n[c + 3] + m[r * 3 + 2] * n[c + 6];
  return [cell(0, 0), cell(0, 1), cell(0, 2), cell(1, 0), cell(1, 1), cell(1, 2), cell(2, 0), cell(2, 1), cell(2, 2)];
};
const anglesOf = (m: Matrix): Vec => [atan2(-m[5], m[8]), asin(Math.max(-1, Math.min(1, m[2]))), atan2(-m[1], m[0])];

export function set(pieces: readonly Piece[], at: Vec, turn: Vec = [0, 0, 0], scale = 1): Piece[] {
  const m = matrixOf(turn);
  return pieces.map((p) => {
    const [x, y, z] = [p.at[0] * scale, p.at[1] * scale, p.at[2] * scale];
    return {
      ...p,
      at: [at[0] + m[0] * x + m[1] * y + m[2] * z, at[1] + m[3] * x + m[4] * y + m[5] * z, at[2] + m[6] * x + m[7] * y + m[8] * z],
      size: [p.size[0] * scale, p.size[1] * scale, p.size[2] * scale],
      turn: anglesOf(times(m, matrixOf(p.turn ?? [0, 0, 0]))),
    };
  });
}

export const metal = (...pieces: Piece[]): Piece[] => pieces.map((p) => ({ ...p, metal: true }));
export const blade = (color: string, at: Vec, size: Vec, turn?: Vec, shoulder = 0.72): Piece => ({ form: 'blade', color, at, size, turn, taper: shoulder, metal: true });
export const feather = (color: string, at: Vec, size: Vec, turn?: Vec): Piece => ({ form: 'blade', color, at, size, turn, taper: 0.62 });
export const drape = (color: string, at: Vec, size: Vec, turn?: Vec, flare = 1.7, sway = 0): Piece => ({ form: 'drape', color, at, size, turn, taper: flare, sway });

export const along = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const aim = (a: Vec, b: Vec): Vec => {
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  return [atan2(z, y), 0, -asin(x / hypot(x, y, z))];
};
export const limb = (color: string, a: Vec, b: Vec, from: number, to = from): Piece =>
  drum(color, along(a, b, 0.5), [Math.max(from, to), hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.max(from, to)], to / from, aim(a, b));
export const curl = (color: string, points: readonly Vec[], from: number, to: number): Piece[] =>
  points.slice(1).map((point, k) => {
    const size = (t: number) => from + (to - from) * (t / (points.length - 1));
    return limb(k % 2 ? shade(color, 0.9) : color, points[k], point, size(k), size(k + 1));
  });
export const around = <T>(count: number, make: (angle: number, k: number) => T, from = 0, sweep = PI * 2): T[] =>
  Array.from({ length: count }, (_, k) => make(from + (k / (sweep >= PI * 2 ? count : count - 1)) * sweep, k));

export const tuft = (at: Vec, tall = 0.07, color = '#7f9150'): Piece[] =>
  around(6, (a, k) => feather(k % 2 ? shade(color, 0.8) : color, [at[0] + sin(a) * 0.012, at[1] + tall * (0.35 + (k % 3) * 0.08), at[2] + cos(a) * 0.012], [0.014, tall * (0.8 + (k % 3) * 0.2), 0.006], [cos(a) * 0.45, a, -sin(a) * 0.45]));

export const plinth = (rim: string, earth: string): Piece[] => [
  drum('#241f22', [0, 0.022, 0], [0.66, 0.044, 0.66], 0.93),
  drum(rim, [0, 0.043, 0], [0.62, 0.012, 0.62]),
  drum(earth, [0, 0.052, 0], [0.59, 0.018, 0.59], 0.96),
];

export const flagstones = (stone: string, seed = 0): Piece[] =>
  [[-0.14, -0.13], [0.06, -0.17], [-0.19, 0.06], [0, 0.02], [0.18, -0.02], [-0.08, 0.19], [0.12, 0.17]].map(([x, z], k) => slab(shade(stone, 0.8 + ((k * 7 + seed) % 5) * 0.09), [x, 0.062 + (k % 3) * 0.004, z], [0.165, 0.026, 0.15], [0.03 * ((k % 3) - 1), 0.35 * (((k + seed) % 4) - 1.5), 0.03 * ((k % 2) * 2 - 1)]));

export const rubble = (stone: string, spots: readonly Vec[], size = 0.05): Piece[] =>
  spots.flatMap((at, k) => [gem(shade(stone, 0.85 + (k % 3) * 0.12), at, [size, size * 0.8, size * 0.9], [k, k * 2, 0.4])]);

export const skull = (at: Vec, turn: Vec, scale = 1): Piece[] =>
  set([bead('#e4d9bd', [0, 0.02, 0], [0.066, 0.062, 0.074]), slab('#d6c9a8', [0, -0.012, 0.018], [0.04, 0.026, 0.036]), bead('#2a2024', [0.015, 0.016, 0.034], [0.018, 0.018, 0.01]), bead('#2a2024', [-0.015, 0.016, 0.034], [0.018, 0.018, 0.01])], at, turn, scale);
