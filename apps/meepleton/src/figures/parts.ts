import { mix, shade } from '../avatars/dye.ts';
import { bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../avatars/piece.ts';
import { aim, along, around, blade, curl, feather, metal, set, skull } from './kit.ts';

const { cos, sin, PI, hypot } = Math;
const INK = '#1d1a22';

export type Outline = readonly (readonly [number, number])[];

export const plate = (color: string, outline: Outline, at: Vec, size: Vec, turn?: Vec, dome = 0, bend = 0): Piece => ({ form: 'plate', color, at, size, turn, shape: outline, taper: dome, sway: bend });
export const quill = (color: string, from: Vec, long: number, wide: number, turn: Vec, curve = 0): Piece =>
  set([{ form: 'quill', color, at: [0, long / 2, 0], size: [wide, long, wide * 0.34], sway: curve }], from, turn)[0];
export const glow = (...pieces: Piece[]): Piece[] => pieces.map((p) => ({ ...p, glow: true, metal: false }));

export function tube(color: string, a: Vec, b: Vec, radii: readonly number[], flat = 1): Piece {
  const shape = radii.map((r, k): [number, number] => [r, k / (radii.length - 1) - 0.5]);
  return { form: 'turned', color, at: along(a, b, 0.5), size: [1, hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), flat], turn: aim(a, b), shape };
}

export const rimmed = (rim: string, field: string, outline: Outline, at: Vec, size: Vec, turn: Vec = [0, 0, 0], dome = 0.6, bend = 0, inset = 0.84): Piece[] =>
  set([...metal(plate(rim, outline, [0, 0, 0], size, undefined, dome, bend), plate(field, outline, [0, 0, size[2] * 0.42], [size[0] * inset, size[1] * inset, size[2]], undefined, dome, bend * inset * inset))], at, turn);

export function star(color: string, at: Vec, size: number, turn: Vec = [0, 0, 0]): Piece[] {
  const outline = around(16, (a, k): [number, number] => {
    const r = k % 2 ? 0.13 : k % 4 ? 0.3 : 0.5;
    return [sin(a) * r, cos(a) * r];
  });
  return metal(plate(color, outline, at, [size, size, size * 0.16], turn, 0.9));
}

export function lion(gold: string, eyes = '#4cc4ff'): Piece[] {
  const pale = mix(gold, '#ffe9b0', 0.35);
  const deep = shade(gold, 0.72);
  const mane = [0, 1, 2, 3].flatMap((row) =>
    around(17 + row * 3, (a, k) => {
      const low = 1 + 0.55 * Math.max(0, -cos(a)) + 0.12 * sin(k * 2.1);
      const r = 0.036 + row * 0.011;
      return quill(k % 3 === row % 3 ? deep : k % 2 ? gold : pale, [sin(a) * r, 0.012 + cos(a) * r, 0.036 - row * 0.02], (0.036 + row * 0.009) * low, 0.021 + row * 0.002, [-0.5 - row * 0.16, 0, -a + sin(k * 2.4) * 0.2], 0.9 * sin(k * 1.7 + row));
    }, row * 0.2),
  );
  return [
    ...metal(
      ...mane,
      bead(gold, [0, 0.022, 0.03], [0.098, 0.094, 0.09]),
      tube(gold, [0, 0.012, 0.055], [0, 0, 0.108], [0.034, 0.033, 0.028, 0.02]),
      ...pair(bead(pale, [0.0145, -0.008, 0.103], [0.034, 0.028, 0.034])),
      ...pair(tube(gold, [0.026, 0.026, 0.07], [0.034, -0.026, 0.05], [0.009, 0.0135, 0.01])),
      ...pair(tube(pale, [0.007, 0.036, 0.084], [0.043, 0.055, 0.056], [0.009, 0.012, 0.007])),
      tube(pale, [0, 0.06, 0.066], [0, 0.018, 0.106], [0.01, 0.0135, 0.014]),
      tube(gold, [0, -0.056, 0.04], [0, -0.068, 0.088], [0.024, 0.025, 0.017]),
      ...pair(tube(gold, [0.04, 0.058, 0.03], [0.053, 0.083, 0.016], [0.014, 0.0125, 0.004])),
    ),
    bead(shade(gold, 0.45), [0, 0.014, 0.119], [0.026, 0.016, 0.014]),
    bead('#3a1518', [0, -0.034, 0.07], [0.044, 0.044, 0.056]),
    bead('#8c3a3c', [0, -0.05, 0.08], [0.022, 0.012, 0.034]),
    ...pair(blade('#f2ead2', [0.0145, -0.028, 0.107], [0.0095, 0.03, 0.0095], [PI, 0, 0], 0.2), blade('#f2ead2', [0.012, -0.046, 0.099], [0.008, 0.022, 0.008], [0, 0, 0], 0.2)),
    ...pair(bead(INK, [0.0235, 0.031, 0.079], [0.022, 0.014, 0.012], [0, 0.4, 0.3])),
    ...glow(...pair(bead(eyes, [0.024, 0.031, 0.083], [0.013, 0.008, 0.009], [0, 0.4, 0.3]))),
  ];
}

export function wing(gold: string, side: number, rune = '#4cc4ff'): Piece[] {
  const pale = mix(gold, '#ffe6a6', 0.4);
  const deep = shade(gold, 0.74);
  const root: Vec = [0, 0, 0];
  const wrist: Vec = [side * 0.2, 0.2, -0.05];
  const tip: Vec = [side * 0.265, 0.37, -0.05];
  const lay = (row: number, count: number, from: number, to: number, long: (t: number) => number, wide: number, start: (t: number) => Vec) =>
    Array.from({ length: count }, (_, k) => {
      const t = k / (count - 1);
      const a = from + (to - from) * t;
      const at = start(t);
      const paint = [k % 2 ? gold : shade(gold, 1.1), k % 2 ? pale : gold, k % 2 ? gold : deep][row];
      return quill(paint, [at[0], at[1], at[2] + row * 0.018 + k * 0.0016], long(t), wide, [-0.05, 0, -side * a], side * (0.9 - t * 0.5));
    });
  const bone = (t: number): Vec => (t < 0.4 ? along(tip, wrist, t / 0.4) : along(wrist, root, (t - 0.4) / 0.6));
  const primaries = lay(0, 19, 0.34, 2.45, (t) => 0.6 - 0.33 * t ** 0.85, 0.052, bone);
  const middles = lay(1, 17, 0.42, 2.4, (t) => 0.37 - 0.17 * t, 0.044, bone);
  const coverts = lay(2, 15, 0.5, 2.35, (t) => 0.2 - 0.07 * t, 0.037, bone);
  const runes = Array.from({ length: 11 }, (_, k) => {
    const t = (k + 1) / 13;
    const a = 0.42 + 2 * t;
    const at = bone(t);
    const out = 0.245 - 0.1 * t;
    return gem(rune, [at[0] + side * sin(a) * out, at[1] + cos(a) * out, at[2] + 0.036], [0.013, 0.024, 0.009], [0, 0, -side * a]);
  });
  return [
    ...metal(
      ...primaries,
      ...middles,
      ...coverts,
      tube(gold, root, wrist, [0.034, 0.03, 0.036]),
      tube(gold, wrist, tip, [0.036, 0.028, 0.012]),
      ...[0.2, 0.5, 0.8].map((t) => ring(pale, along(root, wrist, t), [0.084, 0.084, 0.022], [PI / 2 - 0.2, 0, side * 0.78])),
      drum(gold, [wrist[0], wrist[1], wrist[2] + 0.036], [0.108, 0.03, 0.108], 0.9, [PI / 2, 0, 0]),
      ring(pale, [wrist[0], wrist[1], wrist[2] + 0.05], [0.112, 0.112, 0.022]),
      bead(pale, [wrist[0], wrist[1], wrist[2] + 0.054], [0.05, 0.05, 0.034]),
      ...around(9, (a) => blade(pale, [wrist[0] - side * sin(a) * 0.078, wrist[1] + cos(a) * 0.078, wrist[2] + 0.036], [0.02, 0.058, 0.014], [0, 0, side * a], 0.15), 0.2, 2.8),
    ),
    ...glow(...runes),
  ];
}

const smoothPath = (points: readonly Vec[], fine: number): Vec[] =>
  Array.from({ length: (points.length - 1) * fine + 1 }, (_, n) => {
    const k = Math.min(points.length - 2, Math.floor(n / fine));
    const t = n / fine - k;
    const [a, b, c, d] = [points[Math.max(0, k - 1)], points[k], points[k + 1], points[Math.min(points.length - 1, k + 2)]];
    return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3)) as unknown as Vec;
  });

export function ribbon(path: readonly Vec[], wide: number, color = '#b79c68'): Piece[] {
  const points = smoothPath(path, 4);
  return points.slice(1).flatMap((point, k) => {
    const from = points[k];
    const turn = aim(from, point);
    const middle = along(from, point, 0.5);
    const long = hypot(point[0] - from[0], point[1] - from[1], point[2] - from[2]);
    const strip = slab(color, middle, [wide, long * 1.2, 0.0045], turn);
    const words = [1, -1].map((s) => set([slab('#5a4630', [sin(k * 3) * wide * 0.08, 0, s * 0.0028], [wide * (0.42 + (k % 3) * 0.1), long * 0.26, 0.001])], middle, turn)[0]);
    return [strip, ...words];
  });
}

export const spark = (points: readonly Vec[], thick = 0.006, color = '#6fd0ff'): Piece[] => glow(...curl(color, points, thick, thick * 0.35));

export function rock(color: string, at: Vec, size: Vec, spin: number, sides = 7): Piece {
  const outline = around(sides, (a, k): [number, number] => {
    const r = 0.42 + 0.09 * sin(k * 2.7 + spin * 5);
    return [sin(a) * r, -cos(a) * r];
  });
  return plate(color, outline, at, [size[0], size[2], size[1]], [-PI / 2 + 0.04 * sin(spin * 7), 0.05 * cos(spin * 9), spin], 0.04);
}

export function column(stone: string, at: Vec, turn: Vec, tall: number, wide: number): Piece[] {
  return set(
    [
      drum(shade(stone, 0.8), [0, tall / 2, 0], [wide * 0.86, tall, wide * 0.86]),
      ...around(12, (a, k) => tube(shade(stone, 0.98 + (k % 3) * 0.06), [sin(a) * wide * 0.44, 0, cos(a) * wide * 0.44], [sin(a) * wide * 0.44, tall * (0.9 + 0.12 * sin(k * 2.3)), cos(a) * wide * 0.44], [0.011, 0.0125, 0.0125, 0.01])),
      ...[0, 1, 2, 3, 4].map((k) => gem(shade(stone, 1 + (k % 2) * 0.14), [sin(k * 2.2) * wide * 0.25, tall * 0.98 + (k % 3) * 0.008, cos(k * 2.2) * wide * 0.25], [wide * 0.5, 0.05, wide * 0.44], [k, k * 1.3, 0.2])),
      rock(shade(stone, 1.06), [0, 0.012, 0], [wide * 1.5, 0.03, wide * 1.5], 0.6, 8),
    ],
    at,
    turn,
  );
}

export const moss = (at: Vec, size: number, seed: number): Piece[] =>
  Array.from({ length: 30 }, (_, k) => {
    const a = k * 2.4 + seed;
    const r = Math.sqrt(k / 30) * size;
    return bead(['#414d22', '#556229', '#36411f', '#68722f'][(k + seed) % 4], [at[0] + sin(a) * r, at[1] + 0.002 * (k % 3), at[2] + cos(a) * r], [0.017, 0.012 + (k % 4) * 0.004, 0.016], [0, a, 0]);
  });

export const grass = (at: Vec, tall: number, seed = 0): Piece[] =>
  Array.from({ length: 9 }, (_, k) => {
    const a = k * 2.4 + seed;
    return feather(['#4f5c26', '#6b7634', '#3e4a20'][k % 3], [at[0] + sin(a) * 0.014, at[1] + tall * 0.42, at[2] + cos(a) * 0.014], [0.0085, tall * (0.7 + (k % 4) * 0.14), 0.004], [cos(a) * 0.4, a, -sin(a) * 0.4]);
  });

export const bones = (spots: readonly [Vec, number][], scale: number): Piece[] => spots.flatMap(([at, spin]) => skull(at, [0.1, spin, 0.12 * sin(spin * 3)], scale));

export function plume(root: Vec, colors: readonly string[], reach: number): Piece[] {
  return Array.from({ length: 70 }, (_, k) => {
    const lane = (k % 7) / 6 - 0.5;
    const lift = (Math.floor(k / 7) % 5) / 4;
    const long = reach * (0.72 + 0.28 * sin(k * 1.9));
    const at = (t: number): Vec => [root[0] + t * long * 0.86, root[1] + sin(t * 2.5) * (0.06 + lift * 0.05) - t * t * (0.07 - lift * 0.05) + sin(k + t * 5) * 0.006, root[2] - 0.02 - t * 0.09 + lane * 0.055 * (0.5 + t)];
    return [0, 0.1, 0.2, 0.32, 0.45, 0.6, 0.78, 1].map(at);
  }).flatMap((points, k) => curl(colors[k % colors.length], points, 0.0175, 0.003));
}
