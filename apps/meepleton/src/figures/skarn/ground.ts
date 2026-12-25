import { mix, shade } from '../../avatars/dye.ts';
import { bead, dome, drum, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, feather, metal, set, skull } from '../kit.ts';
import { glow, grass, type Outline, plate, rock, tube } from '../parts.ts';
import { bend, coins, crescent, crown, GLOW, goblet, hoop, IRON, orb, type Paint, plank, shift, WOOD, wire } from './parts.ts';

const { sin, cos, PI, sqrt } = Math;

const MUD = '#4f3d29';
const STONE = '#7d8076';
const ROOT = '#5d4a36';
const BLOB: Outline = around(16, (a, k): [number, number] => {
  const r = 0.42 + 0.06 * sin(k * 2.1) + 0.03 * sin(k * 4.3);
  return [sin(a) * r, -cos(a) * r];
});

const clump = (at: Vec, size: number, seed: number): Piece[] =>
  Array.from({ length: 8 }, (_, k) => {
    const a = k * 2.4 + seed;
    const r = sqrt(k / 8) * size;
    return bead(['#4a5626', '#5f6c2e', '#3a4520', '#74803a'][(k + seed) % 4], [at[0] + sin(a) * r, at[1], at[2] + cos(a) * r], [0.037, 0.024 + (k % 3) * 0.006, 0.034], [0, a, 0]);
  });

export function mire(paint: Paint, seed: number, wide = 0.62): Piece[] {
  const r = wide / 2;
  const spread = (count: number, from: number, to: number, turn: number) =>
    Array.from({ length: count }, (_, k): Vec => {
      const a = k * 2.399 + seed * 1.31 + turn;
      const d = r * (from + (to - from) * sqrt((k + 0.5) / count));
      return [sin(a) * d, 0.06, cos(a) * d];
    });
  return [
    drum('#1c1b1d', [0, 0.021, 0], [wide, 0.042, wide], 0.94),
    drum(paint.olive, [0, 0.044, 0], [wide * 0.952, 0.008, wide * 0.952]),
    drum(MUD, [0, 0.05, 0], [wide * 0.935, 0.024, wide * 0.935], 0.94),
    ...spread(9, 0.2, 0.86, 0).map((at, k) => dome(shade(MUD, 0.86 + (k % 4) * 0.13), [at[0], 0.066, at[2]], [0.15 - (k % 3) * 0.02, 0.026 + (k % 3) * 0.006, 0.13], [0, k, 0])),
    ...spread(4, 0.5, 0.88, 1.1).flatMap((at, k) => rock(shade(STONE, 0.86 + (k % 3) * 0.12), [at[0], 0.074, at[2]], [0.1 + (k % 2) * 0.03, 0.034, 0.08], seed + k * 1.7, 6)),
    ...spread(14, 0.3, 0.94, 2.3).map((at, k) => gem(shade(STONE, 0.72 + (k % 3) * 0.16), [at[0], 0.07, at[2]], [0.034, 0.028, 0.03], [k, k * 1.7, 0.3])),
    ...spread(6, 0.55, 0.9, 0.4).flatMap((at, k) => clump([at[0], 0.071, at[2]], 0.048, seed + k)),
    ...spread(4, 0.7, 0.9, 1.9).flatMap((at, k) => grass(at, 0.075 + (k % 3) * 0.022, seed + k)),
  ];
}

export const puddle = ([x, z]: readonly [number, number], size: number, spin = 0): Piece[] => {
  const y = 0.0795;
  return [
    plate(shade(MUD, 0.62), BLOB, [x, y - 0.002, z], [size * 1.14, size * 0.94, 0.008], [-PI / 2, 0, spin], 0.1),
    ...metal(plate('#4c5a30', BLOB, [x, y + 0.001, z], [size, size * 0.8, 0.007], [-PI / 2, 0, spin])),
    ...glow(...[0, 1, 2].map((k) => bead(shade(GLOW, 0.6), [x + size * 0.2 * sin(k * 2.3 + spin), y + 0.005, z + size * 0.18 * cos(k * 2.3)], [0.013 - k * 0.002, 0.008, 0.013 - k * 0.002]))),
  ];
};

export function toadstool(at: Vec, tall: number, wide: number, lean: number, lit = GLOW): Piece[] {
  const cap = mix(lit, '#24401c', 0.5);
  const top: Vec = [at[0] + lean * tall, at[1] + tall, at[2] + lean * tall * 0.3];
  return [
    ...bend('#cfc69c', [at, shift(at, [lean * tall * 0.2, tall * 0.5, 0]), top], [wide * 0.2, wide * 0.13, wide * 0.12], 2),
    ...set(
      [
        { form: 'turned', color: cap, at: [0, 0, 0], size: [wide, wide * 0.62, wide], shape: [[0.5, -0.5], [0.52, -0.38], [0.42, -0.02], [0.24, 0.34], [0.06, 0.5]] },
        ...glow({ form: 'turned', color: shade(lit, 0.72), at: [0, -wide * 0.31, 0], size: [wide, wide * 0.05, wide], shape: [[0.42, -0.5], [0.46, 0.5]] }),
        ...glow(...around(wide > 0.055 ? 6 : 4, (a, k) => orb(lit, [sin(a) * wide * (k % 2 ? 0.4 : 0.27), wide * (k % 2 ? -0.03 : 0.14), cos(a) * wide * (k % 2 ? 0.4 : 0.27)], [wide * 0.17, wide * 0.11, wide * 0.17], [0, a, 0]))),
        hoop('#cfc69c', [0, -wide * 0.34, 0], [wide * 0.34, wide * 0.05, wide * 0.34]),
      ],
      top,
      [lean * 0.3, 0, -lean * 0.8],
    ),
  ];
}

export const toadstools = (at: Vec, size = 1, lit = GLOW): Piece[] => [
  ...toadstool(at, 0.085 * size, 0.074 * size, 0.18, lit),
  ...toadstool(shift(at, [0.046 * size, 0, 0.022 * size]), 0.052 * size, 0.05 * size, 0.3, lit),
  ...toadstool(shift(at, [-0.04 * size, 0, 0.026 * size]), 0.04 * size, 0.042 * size, -0.35, lit),
  ...toadstool(shift(at, [0.008 * size, 0, 0.05 * size]), 0.026 * size, 0.03 * size, 0.1, lit),
];

export function root(points: readonly Vec[], fat = 0.03, color = ROOT): Piece[] {
  const [a, b] = [points[1], points[points.length - 1]];
  return [
    ...bend(color, points, points.map((_, k) => fat * (1 - (k / points.length) * 0.75)), 4),
    ...[0.6, -0.5].flatMap((side) => bend(shade(color, 1.22), points.map(([x, y, z], k): Vec => [x + side * fat * 0.7 * cos(k * 1.4), y + fat * 0.62, z + side * fat * 0.6 * sin(k * 1.4)]), points.map((_, k) => fat * 0.32 * (1 - (k / points.length) * 0.8)), 2)),
    ...bend(shade(color, 0.86), [a, shift(a, [0.03, 0.045, 0.024]), shift(a, [0.055, 0.05, 0.05]), shift(a, [0.08, 0.02, 0.07])], [fat * 0.55, fat * 0.42, fat * 0.3, fat * 0.08], 3),
    orb(shade(color, 0.8), shift(b, [0, -0.01, 0]), [fat, fat * 0.8, fat]),
  ];
}

const SLAB: Outline = [[-0.46, -0.5], [0.46, -0.5], [0.5, 0.1], [0.44, 0.32], [0.3, 0.4], [0.24, 0.46], [0, 0.5], [-0.26, 0.46], [-0.4, 0.34], [-0.36, 0.22], [-0.5, 0.12]];

export function headstone(at: Vec, turn: Vec, size: number, color = STONE, mossy = true): Piece[] {
  return set(
    [
      plate(shade(color, 0.86), SLAB, [0, 0.5, 0], [0.8, 1.06, 0.16]),
      plate(color, SLAB, [0, 0.5, 0.05], [0.68, 0.92, 0.13]),
      ...crescent(shade(color, 0.42), [0.0, 0.72, 0.112], 0.32, [0, 0, 0.5], false),
      ...[0.48, 0.38, 0.28].map((y, k) => slab(shade(color, 0.42), [(k % 2) * 0.03, y, 0.115], [0.38 - k * 0.06, 0.032, 0.02], [0, 0, 0.03 * (k - 1)])),
      ...wire(shade(color, 0.36), [[0.3, 0.9, 0.115], [0.2, 0.74, 0.116], [0.27, 0.6, 0.116], [0.19, 0.5, 0.116]], 0.018),
      ...(mossy ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => bead(['#63722c', '#4d5b24', '#7a8838'][k % 3], [-0.36 + k * 0.05, 0.93 + 0.05 * sin(k * 0.8), 0.02], [0.13, 0.07, 0.17], [0, k, 0])) : []),
    ],
    at,
    turn,
    size,
  );
}

export const hoard = (at: Vec, paint: Paint, seed = 0, size = 1): Piece[] => [
  ...coins(shift(at, [0, 0.008, 0]), 0.07 * size, Math.round(18 * size), paint.shine, seed, 0.04 * size),
  ...goblet(shift(at, [0.05 * size, 0.04, 0.02]), [0.3, seed, 1.0], 0.064, paint.shine),
];

export const lostCrown = (at: Vec, turn: Vec, paint: Paint, size = 0.1): Piece[] => crown(at, turn, size, paint.shine);

export const reeds = (at: Vec, tall: number, seed = 0): Piece[] => [
  ...Array.from({ length: 7 }, (_, k) => {
    const a = k * 2.4 + seed;
    return feather(['#7d8a45', '#66733a', '#94995a'][k % 3], [at[0] + sin(a) * 0.022, at[1] + tall * 0.42, at[2] + cos(a) * 0.022], [0.013, tall * (0.7 + (k % 3) * 0.16), 0.005], [cos(a) * 0.22, a, -sin(a) * 0.22]);
  }),
  ...[0, 1].flatMap((k) => {
    const x = at[0] + (k - 0.5) * 0.03;
    return [tube('#7d8a45', [x, at[1], at[2]], [x + (k - 0.5) * 0.04, at[1] + tall * (1 + k * 0.14), at[2]], [0.004, 0.0032, 0.0025]), tube('#6b4022', [x + (k - 0.5) * 0.03, at[1] + tall * (0.74 + k * 0.14), at[2]], [x + (k - 0.5) * 0.038, at[1] + tall * (0.96 + k * 0.14), at[2]], [0.008, 0.0115, 0.0115, 0.008])];
  }),
];

export const boneHeap = (at: Vec, spin = 0, size = 0.9): Piece[] => [
  ...skull(shift(at, [0, 0.012, 0]), [0.1, spin, 0.14], size),
  ...[0.5, -0.6].flatMap((a, k) => {
    const end: Vec = [sin(spin + a) * 0.075, 0, cos(spin + a) * 0.075];
    const from = shift(at, [-end[0] * 0.4 + 0.02 * k, -0.004, -end[2] * 0.4]);
    const to = shift(at, [end[0], -0.002, end[2]]);
    return [tube('#d9cca4', from, to, [0.009, 0.0065, 0.0065, 0.009]), orb('#d9cca4', from, [0.02, 0.018, 0.02]), orb('#d9cca4', to, [0.022, 0.018, 0.02])];
  }),
];

export const stump = (at: Vec, wide: number, tall: number, color = WOOD): Piece[] => [
  { form: 'turned', color: shade(color, 0.82), at: shift(at, [0, tall / 2, 0]), size: [wide, tall, wide], shape: [[0.66, -0.5], [0.52, -0.3], [0.46, 0.1], [0.48, 0.5]] },
  drum('#b99a66', shift(at, [0, tall, 0]), [wide * 0.86, 0.008, wide * 0.86]),
  ...[0.62, 0.4, 0.18].map((r) => ring('#8b6a3f', shift(at, [0.004, tall + 0.0035, 0]), [wide * r, wide * r, 0.004], [PI / 2, 0, 0])),
  ...around(11, (a, k) => bend(shade(color, k % 2 ? 0.66 : 1.04), [shift(at, [sin(a) * wide * 0.47, tall * 0.98, cos(a) * wide * 0.47]), shift(at, [sin(a + 0.1) * wide * 0.48, tall * 0.4, cos(a + 0.1) * wide * 0.48]), shift(at, [sin(a) * wide * (0.66 + (k % 3) * 0.1), 0.004, cos(a) * wide * (0.66 + (k % 3) * 0.1)])], [0.011, 0.013, 0.008], 2)).flat(),
];

export const crate = (at: Vec, turn: Vec, size: number, color = WOOD): Piece[] =>
  set(
    [
      slab(shade(color, 0.6), [0, 0.5, 0], [0.86, 0.9, 0.86]),
      ...[0, PI / 2, PI, -PI / 2].flatMap((a, s) => set([...[-0.3, 0, 0.3].map((y, k) => slab(shade(color, 0.9 + ((k + s) % 3) * 0.12), [0, 0.5 + y, 0.45], [0.94, 0.26, 0.07])), slab(shade(color, 0.78), [-0.4, 0.5, 0.49], [0.13, 1, 0.07]), slab(shade(color, 0.78), [0.4, 0.5, 0.49], [0.13, 1, 0.07]), ...[-0.3, 0, 0.3].flatMap((y) => [-0.4, 0.4].map((x) => ({ ...bead(IRON, [x, 0.5 + y, 0.53], [0.05, 0.05, 0.04]), metal: true })))], [0, 0, 0], [0, a, 0])),
      ...[-0.31, 0, 0.31].map((x, k) => slab(shade(color, 0.94 + (k % 2) * 0.14), [x, 0.97, 0], [0.28, 0.07, 0.94])),
    ],
    at,
    turn,
    size,
  );

export const barrel = (at: Vec, turn: Vec, size: number, color = WOOD, hoop = IRON): Piece[] =>
  set(
    [
      { form: 'turned', color: shade(color, 0.7), at: [0, 0.5, 0], size: [1, 1, 1], shape: [[0.31, -0.5], [0.37, -0.2], [0.38, 0], [0.37, 0.2], [0.31, 0.5]] },
      ...around(14, (a, k) => wire(shade(color, 0.92 + (k % 3) * 0.12), [[sin(a) * 0.31, 0, cos(a) * 0.31], [sin(a) * 0.375, 0.5, cos(a) * 0.375], [sin(a) * 0.31, 1, cos(a) * 0.31]], 0.145, 2)).flat(),
      ...metal(...[0.12, 0.34, 0.66, 0.88].map((y) => ring(hoop, [0, y, 0], [0.8 + 0.12 * sin(y * PI), 0.8 + 0.12 * sin(y * PI), 0.06], [PI / 2, 0, 0]))),
      drum(shade(color, 1.1), [0, 0.97, 0], [0.6, 0.03, 0.6]),
    ],
    at,
    turn,
    size,
  );

export const flotsam = (at: Vec, spin: number, color = WOOD): Piece[] => [...plank(shift(at, [0, 0.008, 0]), [-PI / 2 + 0.06, 0, spin], [0.052, 0.22, 0.016], color, spin), ...plank(shift(at, [0.03, 0.02, 0.02]), [-PI / 2 - 0.05, 0.08, spin + 0.7], [0.046, 0.17, 0.015], shade(color, 1.16), spin + 2)];
