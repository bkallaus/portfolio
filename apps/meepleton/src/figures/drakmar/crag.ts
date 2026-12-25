import { shade } from '../../avatars/dye.ts';
import { bead, drum, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, feather, limb, metal, set } from '../kit.ts';
import { glow, plate, rock, tube } from '../parts.ts';
import { boneDrake, drake } from './drakes.ts';
import { cord, crack, crest, FLAME, flames, horn, type Paint, plus, } from './parts.ts';

const { sin, cos, PI, hypot, sqrt } = Math;
type Spot = readonly [number, number];

export const BASALT = '#4b4449';

const clip = (shape: readonly Spot[], mid: Spot, way: Spot, limit: number): Spot[] => {
  const depth = ([x, y]: Spot) => (x - mid[0]) * way[0] + (y - mid[1]) * way[1] - limit;
  return shape.flatMap((from, k) => {
    const to = shape[(k + 1) % shape.length];
    const [a, b] = [depth(from), depth(to)];
    const cut: Spot = [from[0] + ((to[0] - from[0]) * a) / (a - b), from[1] + ((to[1] - from[1]) * a) / (a - b)];
    return [...(a <= 0 ? [from] : []), ...(a <= 0 !== b <= 0 ? [cut] : [])];
  });
};

function cells(radius: number, count: number, seed: number, gap: number): Spot[][] {
  const seeds = Array.from({ length: count }, (_, k): Spot => {
    const a = k * 2.4 + seed + 0.35 * sin(k * 3.1 + seed);
    const r = radius * 0.94 * sqrt((k + 0.4) / count);
    return [sin(a) * r, cos(a) * r];
  });
  const disc = around(30, (a): Spot => [sin(a) * radius, cos(a) * radius]);
  return seeds.map((own, k) =>
    seeds.reduce<Spot[]>((shape, other, n) => {
      if (n === k) return shape;
      const far = hypot(other[0] - own[0], other[1] - own[1]);
      const open = sin((k + n) * 2.3 + seed) > -0.35 ? 1 : 0.3;
      return clip(shape, [(own[0] + other[0]) / 2, (own[1] + other[1]) / 2], [(other[0] - own[0]) / far, (other[1] - own[1]) / far], (-gap * open) / 2);
    }, disc),
  );
}

const slate = (color: string, shape: readonly Spot[], top: number, thick: number, tilt: number): Piece => {
  const middle = shape.reduce<Spot>((sum, s) => [sum[0] + s[0] / shape.length, sum[1] + s[1] / shape.length], [0, 0]);
  return plate(color, shape.map(([x, z]): Spot => [x - middle[0], middle[1] - z]), [middle[0], top - thick / 2, middle[1]], [1, 1, thick], [-PI / 2 + tilt * 0.6, tilt, 0], 0.06);
};

export type Ground = { wide?: number; seed?: number; count?: number; gap?: number; stone?: string };
export function crag(paint: Paint, { wide = 0.62, seed = 1, count = 13, gap = 0.012, stone = BASALT }: Ground = {}): Piece[] {
  const radius = wide * 0.478;
  return [
    drum('#141216', [0, 0.023, 0], [wide * 1.06, 0.046, wide * 1.06], 0.94),
    { ...ring(paint.bronze, [0, 0.043, 0], [wide * 1.13, wide * 1.13, 0.012], [PI / 2, 0, 0]), metal: true },
    drum('#1f1a1d', [0, 0.048, 0], [wide * 0.98, 0.014, wide * 0.98]),
    ...glow(drum('#c03200', [0, 0.062, 0], [wide * 0.93, 0.018, wide * 0.93])),
    ...cells(radius, count, seed, gap).flatMap((shape, k) => {
      if (shape.length < 3) return [];
      const top = 0.0785 + 0.0035 * sin(k * 2.1 + seed);
      return [slate(shade(stone, 0.82 + ((k * 5 + 2) % 7) * 0.06), shape, top, 0.03, 0.022 * sin(k * 3.7))];
    }),
    ...set(crest(paint.brass, paint.ember, [0, 0, 0], 0.052), [0, 0.032, wide * 0.523], [-0.1, 0, 0]),
  ];
}

export const boulder = (at: Vec, wide: number, tall: number, seed: number, paint?: Paint, stone = BASALT): Piece[] => [
  rock(shade(stone, 0.84), [at[0], at[1] + tall * 0.3, at[2]], [wide, tall * 0.7, wide * 0.86], seed, 8),
  rock(shade(stone, 1.06), [at[0] + wide * 0.03, at[1] + tall * 0.72, at[2] - wide * 0.02], [wide * 0.82, tall * 0.56, wide * 0.7], seed + 1.3, 7),
  ...(paint ? crack(paint.ember, [[at[0] - wide * 0.2, at[1] + tall * 0.1, at[2] + wide * 0.375], [at[0] - wide * 0.08, at[1] + tall * 0.42, at[2] + wide * 0.36], [at[0] + wide * 0.04, at[1] + tall * 0.5, at[2] + wide * 0.36], [at[0] + wide * 0.1, at[1] + tall * 0.92, at[2] + wide * 0.31]], 0.0055) : []),
];

export const shards = (at: Vec, tall: number, seed: number, stone = BASALT, count = 5): Piece[] =>
  Array.from({ length: count }, (_, k): Piece => {
    const a = k * 2.4 + seed;
    const reach = tall * (k ? 0.42 + 0.3 * sin(k * 2.3 + seed) ** 2 : 1);
    const off = k ? tall * 0.24 : 0;
    return { form: 'blade', color: shade(stone, 0.8 + (k % 3) * 0.16), at: [at[0] + sin(a) * off, at[1] + reach * 0.42, at[2] + cos(a) * off], size: [tall * 0.3, reach, tall * 0.26], turn: [cos(a) * 0.3 * (k ? 1 : 0.3), a, -sin(a) * 0.3 * (k ? 1 : 0.3)], taper: 0.62 };
  });

export const gravel = (spots: readonly Spot[], stone = BASALT, size = 0.036): Piece[] =>
  spots.map(([x, z], k) => gem(shade(stone, 0.75 + (k % 4) * 0.16), [x, 0.085, z], [size * (0.8 + (k % 3) * 0.25), size * 0.7, size], [k, k * 1.9, 0.3]));

export const ash = (at: Spot, tall = 0.08, seed = 0): Piece[] =>
  Array.from({ length: 10 }, (_, k) => {
    const a = k * 2.4 + seed;
    return feather(['#8d7550', '#a48a5c', '#6e5638', '#8a4a30'][k % 4], [at[0] + sin(a) * 0.015, 0.072 + tall * 0.42, at[1] + cos(a) * 0.015], [0.009, tall * (0.65 + (k % 4) * 0.16), 0.004], [cos(a) * 0.42, a, -sin(a) * 0.42]);
  });

export const cinders = (paint: Paint, at: Spot, spread: number, seed = 0, count = 16): Piece[] =>
  Array.from({ length: count }, (_, k) => {
    const a = k * 2.4 + seed;
    const r = sqrt(k / count) * spread;
    const lit = k % 3 === 0;
    const piece = gem(lit ? paint.ember : ['#2a2326', '#3a3033'][k % 2], [at[0] + sin(a) * r, 0.084 + 0.012 * (1 - k / count), at[1] + cos(a) * r], [0.022, 0.018, 0.02], [k, a, 0.5]);
    return lit ? glow(piece)[0] : piece;
  });

export const ribs = (paint: Paint, at: Vec, turn: Vec, scale: number, count = 4): Piece[] =>
  set(
    [
      ...cord((t) => shade(paint.bone, 0.8 + 0.2 * sin(t * 9)), [[0, 0.02, -0.16], [0, 0.03, 0], [0, 0.02, 0.16]], () => 0.018, 4, 0.12),
      ...Array.from({ length: count }, (_, k) => {
        const z = -0.12 + (k / Math.max(1, count - 1)) * 0.24;
        const tall = 0.17 + 0.04 * sin((k / count) * PI);
        return [1, -1].flatMap((s) => horn(paint.bone, shade(paint.bone, 0.62), [[0, 0.02, z], [s * 0.07, 0.05, z], [s * 0.105, tall * 0.62, z + 0.01], [s * 0.05, tall, z + 0.03]], 0.0135, 2));
      }).flat(),
    ],
    at,
    turn,
    scale,
  );

export const relic = (paint: Paint, at: Vec, yaw: number, scale: number, open = 0.12): Piece[] => set(drake(boneDrake(paint), { open, hollow: true }), at, [0.06, yaw, 0.1], scale);

export function brokenShield(paint: Paint, at: Vec, turn: Vec, scale: number, field = '#46607a'): Piece[] {
  const jagged: Spot[] = [...around(13, (a): Spot => [sin(a) * 0.5, cos(a) * 0.5], -1.9, 3.5), [0.2, -0.16], [0.16, 0.02], [-0.02, -0.12], [-0.12, 0.05], [-0.26, -0.05]];
  return set(
    [
      ...metal(plate('#8b8a88', jagged, [0, 0, 0], [0.27, 0.27, 0.018], undefined, 0.8), plate(field, jagged, [0, 0.004, 0.008], [0.225, 0.225, 0.018], undefined, 0.8), bead('#a5a29c', [0, 0.02, 0.026], [0.07, 0.07, 0.036])),
      ...around(6, (a) => ({ ...bead('#b8b4aa', [sin(a) * 0.12, cos(a) * 0.12, 0.011], [0.013, 0.013, 0.012]), metal: true }), -1.5, 3),
      ...[[-0.06, 0.02], [0.03, 0.05]].map(([x, y]) => slab('#1c1717', [x, y, 0.024], [0.006, 0.09, 0.008], [0, 0, 0.6 + x * 5])),
      ...metal(slab(paint.edge, [0.05, 0.06, 0.03], [0.02, 0.01, 0.03])),
    ],
    at,
    turn,
    scale,
  );
}

export const lostSword = (at: Vec, turn: Vec, scale: number): Piece[] =>
  set([...metal({ form: 'blade', color: '#8f959c', at: [0, -0.13, 0], size: [0.034, 0.26, 0.012], turn: [PI, 0, 0], taper: 0.85 }, slab('#8a7a5a', [0, 0.004, 0], [0.09, 0.014, 0.018]), bead('#8a7a5a', [0, 0.086, 0], [0.026, 0.026, 0.026])), tube('#4a5a70', [0, 0.01, 0], [0, 0.076, 0], [0.009, 0.0105, 0.009])], at, turn, scale);

export const campfire = (paint: Paint, at: Vec, scale: number, seed = 0): Piece[] => [
  ...set([...around(7, (a, k) => gem(shade(BASALT, 0.9 + (k % 3) * 0.16), [sin(a) * 0.075, 0.012, cos(a) * 0.075], [0.046, 0.04, 0.042], [k, a, 0])), ...around(5, (a) => limb('#3a2a22', [sin(a) * 0.055, 0.012, cos(a) * 0.055], [-sin(a) * 0.012, 0.062, -cos(a) * 0.012], 0.02, 0.014))], at, [0, 0, 0], scale),
  ...flames(paint, plus(at, [0, 0.02 * scale, 0]), 0.15 * scale, seed),
];

export const ore = (paint: Paint, at: Vec, scale: number, seed = 0, stone = '#3d363b'): Piece[] => [
  ...boulder(at, 0.2 * scale, 0.13 * scale, seed, undefined, stone),
  ...Array.from({ length: 9 }, (_, k) => {
    const a = k * 2.4 + seed;
    const high = 0.045 + 0.085 * ((k * 0.618) % 1);
    const r = (0.098 - high * 0.36) * scale;
    const lump = gem(k % 3 ? paint.ember : paint.heat, [at[0] + sin(a) * r, at[1] + high * scale, at[2] + cos(a) * r * 0.86], [0.03 * scale, (0.05 + (k % 3) * 0.014) * scale, 0.028 * scale], [cos(a) * 0.9, a, -sin(a) * 0.9]);
    return glow(lump)[0];
  }),
];

export const log = (at: Vec, turn: Vec, long: number, thick: number, bark = '#4a352a'): Piece[] =>
  set(
    [
      tube(shade(bark, 0.8), [0, 0, -long / 2], [0, 0, long / 2], [thick * 0.94, thick, thick * 0.95, thick]),
      ...around(19, (a, k) => tube(shade(bark, 0.85 + (k % 4) * 0.12), [sin(a) * thick * 0.95, cos(a) * thick * 0.95, -long * (0.48 + 0.012 * sin(k * 3))], [sin(a + 0.12) * thick * 0.95, cos(a + 0.12) * thick * 0.95, long * (0.48 + 0.014 * sin(k * 2))], [thick * 0.16, thick * (0.2 + 0.03 * sin(k * 5)), thick * 0.21, thick * 0.15])),
      ...[1, -1].flatMap((s) => [
        drum('#b98a58', [0, 0, s * long * 0.503], [thick * 1.86, 0.01, thick * 1.86], 1, [PI / 2, 0, 0]),
        ...[0.62, 0.32].map((r) => ring('#8d6238', [0, 0, s * (long * 0.503 + 0.0045)], [thick * 2 * r, thick * 2 * r, 0.004])),
      ]),
    ],
    at,
    turn,
  );

export const stump = (at: Vec, thick: number, tall: number, paint?: Paint): Piece[] => [
  ...set(log([0, 0, 0], [0, 0, 0], tall, thick), [at[0], at[1] + tall / 2, at[2]], [-PI / 2, 0, 0]),
  ...around(6, (a) => limb('#3c2b23', [at[0] + sin(a) * thick * 0.8, at[1] + tall * 0.34, at[2] + cos(a) * thick * 0.8], [at[0] + sin(a) * thick * 1.7, at[1] + 0.004, at[2] + cos(a) * thick * 1.7], thick * 0.6, thick * 0.3)),
  ...(paint ? crack(paint.ember, [[at[0] + thick * 0.2, at[1] + tall * 0.2, at[2] + thick], [at[0] + thick * 0.1, at[1] + tall * 0.6, at[2] + thick * 1.05], [at[0] + thick * 0.24, at[1] + tall * 0.95, at[2] + thick * 0.98]], 0.005) : []),
];

export function banner(cloth: string, trim: string, mark: string, core: string, wide: number, tall: number): Piece[] {
  const ragged: Spot[] = [[-0.5, 0.5], [0.5, 0.5], [0.48, 0.1], [0.5, -0.28], [0.36, -0.36], [0.27, -0.24], [0.13, -0.5], [0.02, -0.34], [-0.14, -0.46], [-0.24, -0.28], [-0.38, -0.42], [-0.49, -0.24], [-0.46, 0.1]];
  return [
    plate(trim, ragged, [0, -tall / 2, 0], [wide, tall, 0.007], undefined, 1.4),
    ...[1, -1].map((s) => plate(cloth, ragged, [0, -tall * 0.485, s * 0.0045], [wide * 0.86, tall * 0.92, 0.007], undefined, 1.4)),
    ...[1, -1].flatMap((s) => [plate(mark, FLAME, [0, -tall * 0.42, s > 0 ? 0.0165 : -0.005], [wide * 0.5, tall * 0.44, 0.006], undefined, 0.8), plate(core, FLAME, [0, -tall * 0.47, s > 0 ? 0.021 : -0.0095], [wide * 0.24, tall * 0.22, 0.005], undefined, 0.8)]),
  ];
}
