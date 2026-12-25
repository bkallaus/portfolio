import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { glow, type Outline, plate, rock, tube } from '../parts.ts';
import { cloak, fist, kit, mantle, openHand, plated, shoulderCap } from './body.ts';
import { beard, face, hair, heronWings, SKINS, towerHelm, whiskers } from './faces.ts';
import { add, facing, rigOf } from './frame.ts';
import { cord, fern, flow, glyph, heron, knotLine, knotRing, lantern, leafy, menhir, net, type Paint, paintOf, plait, sod, spiral, stoneGuard, strand, tower, wrapped } from './parts.ts';
import { ashlar, cove, heronFeathers, island, LAND, lily, pebbles, reeds, ripple, root, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

const CRESCENT: Outline = [[-0.5, 0.12], [-0.2, 0.17], [0.02, 0.34], [0.2, 0.5], [0.3, 0.36], [0.42, 0.18], [0.5, -0.04], [0.46, -0.26], [0.3, -0.5], [0.16, -0.34], [0, -0.2], [-0.22, -0.13], [-0.5, -0.1]];
const EDGE: Outline = [[0.08, 0.36], [0.2, 0.52], [0.33, 0.36], [0.45, 0.18], [0.53, -0.04], [0.49, -0.28], [0.3, -0.53], [0.23, -0.34], [0.32, -0.06], [0.25, 0.18]];
const flip = (outline: Outline): Outline => outline.map(([x, y]) => [-x, y] as const);

function stillwaterHalberd(p: Paint): Piece[] {
  const sides = [1, -1];
  const face = (s: number): Vec => [0, s > 0 ? 0 : PI, 0];
  return [
    ...[0, 1].flatMap((k) => root(shade(p.bark, 0.86 + k * 0.24), Array.from({ length: 9 }, (_, n): Vec => [sin(n * 1.2 + k * PI) * 0.0085, -0.6 + n * 0.135, cos(n * 1.2 + k * PI) * 0.0085]), 0.0125)),
    ...wrapped(p.cloth, -0.09, 0.09, 0.0195, 12),
    ...wrapped(p.leather, -0.36, -0.24, 0.019, 9),
    ...metal(
      tube(p.pale, [0, -0.64, 0], [0, -0.54, 0], [0.004, 0.02, 0.026, 0.019, 0.023]),
      tube(p.steel, [0, 0.36, 0], [0, 0.74, 0], [0.024, 0.031, 0.027, 0.027, 0.031, 0.024]),
      ...[0.4, 0.7].map((y) => ring(p.bronze, [0, y, 0], [0.076, 0.076, 0.02], [PI / 2, 0, 0])),
      blade(p.pale, [0, 0.86, 0], [0.06, 0.25, 0.026], undefined, 0.3),
      blade(p.steel, [0, 0.82, 0], [0.024, 0.2, 0.034], undefined, 0.6),
    ),
    ...sides.flatMap((s) => [
      plate(shade(p.stone, 0.96), s > 0 ? CRESCENT : flip(CRESCENT), [-0.145, 0.55, s * 0.004], [0.27, 0.4, 0.034], face(-s), 0.5),
      ...metal(plate(p.pale, s > 0 ? EDGE : flip(EDGE), [-0.145, 0.55, s * 0.0055], [0.27, 0.4, 0.028], face(-s), 0.3)),
      ...glow(...spiral(p.rune, [-0.16, 0.555, s * 0.0315], 0.105, face(s), s, 0.09)),
      ...glyph(1, p.rune, [-0.185, 0.645, s * 0.0265], 0.045, face(s)),
      ...glyph(4, p.rune, [-0.185, 0.47, s * 0.0265], 0.045, face(s)),
      ...knotLine(p.iron, [-0.075, 0.548, s * 0.031], [-0.035, 0.548, s * 0.031], 0.03, 2, 0.005, [0, 0, s]),
      ...tower(p.pale, [0.092, 0.55, s * 0.043], 0.07, face(s)).map((piece) => ({ ...piece, metal: true })),
    ]),
    slab(shade(p.stone, 0.94), [0.07, 0.55, 0], [0.12, 0.115, 0.08]),
    slab(shade(p.stone, 1.1), [0.135, 0.55, 0], [0.03, 0.14, 0.1]),
    ...[-1, 0, 1].map((k) => slab(shade(p.stone, 1.04), [0.16, 0.55 + k * 0.05, 0], [0.032, 0.03, 0.09])),
    ...metal(...[0.035, 0.108].map((x) => slab(p.steel, [x, 0.55, 0], [0.013, 0.126, 0.09]))),
    ...knotRing(p.bronze, [0, 0.45, 0], [0.031, 0.031], 0.022, 7, 0.005),
    ...knotRing(p.bronze, [0, 0.65, 0], [0.031, 0.031], 0.022, 7, 0.005),
    ...sod([0.06, 0.612, 0], 0.032, 2, 10),
    ...sod([-0.19, 0.738, 0], 0.026, 3, 8),
    ...heronFeathers([0.016, 0.35, 0.022], 0.15, [PI - 0.1, 0, 0.18]),
    ...heronFeathers([-0.016, 0.33, 0.02], 0.12, [PI - 0.1, 0.4, -0.2]),
  ];
}

function watchtower(p: Paint, tall: number, wide: number): Piece[] {
  const at = (t: number) => wide * (0.5 - 0.12 * t);
  const rows = 9;
  const course = (row: number) => {
    const t = (row + 0.5) / rows;
    return around(9, (a, k) => slab(shade(p.stone, 0.8 + ((k * 5 + row * 3) % 5) * 0.075), [sin(a + (row % 2) * 0.35) * at(t), t * tall, cos(a + (row % 2) * 0.35) * at(t)], [at(t) * 0.68, (tall / rows) * 0.93, wide * 0.15], [0, a + (row % 2) * 0.35, 0]));
  };
  const lit = (a: number, t: number, high: number) => [
    slab('#1a1d20', [sin(a) * at(t) * 1.1, tall * t, cos(a) * at(t) * 1.1], [wide * 0.17, high * 1.35, wide * 0.09], [0, a, 0]),
    ...glow(slab(p.rune, [sin(a) * at(t) * 1.17, tall * t, cos(a) * at(t) * 1.17], [wide * 0.095, high, wide * 0.06], [0, a, 0])),
    slab(shade(p.stone, 1.18), [sin(a) * at(t) * 1.17, tall * t + high * 0.82, cos(a) * at(t) * 1.17], [wide * 0.24, wide * 0.055, wide * 0.09], [0, a, 0]),
  ];
  return [
    tube(shade(p.stone, 0.7), [0, 0, 0], [0, tall, 0], [at(0), at(1)]),
    ...Array.from({ length: rows }, (_, row) => course(row)).flat(),
    ...lit(0, 0.3, 0.05),
    ...lit(0.35, 0.68, 0.036),
    ...lit(-1.5, 0.5, 0.036),
    ...lit(1.7, 0.42, 0.036),
    ...lit(PI, 0.6, 0.036),
    ...lit(PI + 0.9, 0.3, 0.036),
    tube(shade(p.stone, 0.9), [0, tall * 0.96, 0], [0, tall * 1.09, 0], [wide * 0.4, wide * 0.52, wide * 0.54]),
    ...around(12, (a) => slab(shade(p.stone, 0.72), [sin(a) * wide * 0.46, tall * 0.985, cos(a) * wide * 0.46], [wide * 0.08, wide * 0.12, wide * 0.12], [0, a, 0])),
    ...around(9, (a, k) => slab(shade(p.stone, k % 2 ? 1.12 : 1), [sin(a) * wide * 0.5, tall * 1.13, cos(a) * wide * 0.5], [wide * 0.22, wide * 0.24, wide * 0.13], [0, a, 0])),
    tube(p.deep, [0, tall * 1.06, 0], [0, tall * 1.45, 0], [wide * 0.4, wide * 0.27, wide * 0.13, 0.002]),
    ...[0, 1, 2, 3].flatMap((row) => around(12 - row * 2, (a, k) => plate(shade(p.cloth, 0.76 + ((k + row) % 3) * 0.14), [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.2], [0, -0.5], [-0.5, -0.2]], [sin(a + row * 0.3) * wide * (0.375 - row * 0.088), tall * (1.105 + row * 0.082), cos(a + row * 0.3) * wide * (0.375 - row * 0.088)], [wide * 0.23, tall * 0.13, wide * 0.045], facing([-sin(a + row * 0.3) * 0.72, 1, -cos(a + row * 0.3) * 0.72], [sin(a + row * 0.3), 0.6, cos(a + row * 0.3)]), 0.4))),
    ...metal(tube(p.bronze, [0, tall * 1.42, 0], [0, tall * 1.62, 0], [0.006, 0.004]), bead(p.bronze, [0, tall * 1.45, 0], [0.018, 0.016, 0.018])),
    plate(p.bright, [[-0.5, 0.5], [0.5, 0.34], [0.22, 0], [0.5, -0.34], [-0.5, -0.5]], [0.032, tall * 1.565, 0], [0.062, 0.036, 0.005], [0, -0.3, 0], 0.2, 0.3),
    ...around(5, (a, k) => strand(shade('#4c6330', 0.85 + (k % 2) * 0.3), flow([[sin(a) * at(0) * 1.2, 0, cos(a) * at(0) * 1.2], [sin(a + 0.4) * at(0.2) * 1.22, tall * 0.2, cos(a + 0.4) * at(0.2) * 1.22], [sin(a + 0.2) * at(0.45) * 1.22, tall * (0.34 + (k % 3) * 0.1), cos(a + 0.2) * at(0.45) * 1.22]], 2), [0.0045, 0.002])).flat(),
    ...around(5, (a, k) => sod([sin(a + 0.25) * at(0.25) * 1.2, tall * (0.12 + (k % 3) * 0.1), cos(a + 0.25) * at(0.25) * 1.2], 0.022, k, 7, [cos(a) * 1.3, 0, -sin(a) * 1.3])).flat(),
    ...sod([wide * 0.4, tall * 1.18, wide * 0.24], 0.02, 1, 6),
  ];
}

function shoulderOak(p: Paint): Piece[] {
  const bark = shade(p.bark, 1.05);
  const trunk: Vec[] = [[0, -0.06, 0], [-0.03, 0.08, -0.01], [0.02, 0.2, -0.02], [-0.02, 0.32, -0.01], [0.04, 0.44, 0]];
  const limbs: Vec[][] = [
    [[-0.01, 0.24, -0.02], [-0.1, 0.32, 0.0], [-0.13, 0.42, 0.03], [-0.2, 0.47, 0.04]],
    [[-0.01, 0.3, -0.01], [0.1, 0.37, -0.02], [0.19, 0.41, 0.02], [0.27, 0.48, 0.03]],
    [[0.03, 0.42, 0], [-0.02, 0.52, 0.03], [-0.06, 0.6, 0.02]],
    [[0.04, 0.44, 0], [0.11, 0.52, -0.02], [0.14, 0.61, 0.0]],
    [[0, 0.34, -0.01], [0.02, 0.42, -0.1], [0.06, 0.5, -0.14]],
    [[0.02, 0.38, 0], [0.05, 0.47, 0.08], [0.04, 0.54, 0.1]],
    [[-0.02, 0.1, -0.02], [-0.09, 0.15, -0.05], [-0.13, 0.22, -0.06]],
  ];
  const crowns: [Vec, number][] = [[[-0.21, 0.5, 0.04], 0.085], [[-0.12, 0.47, -0.02], 0.075], [[-0.06, 0.64, 0.02], 0.1], [[0.05, 0.67, 0.01], 0.105], [[0.15, 0.64, 0.0], 0.095], [[0.28, 0.51, 0.03], 0.088], [[0.2, 0.52, -0.05], 0.085], [[0.06, 0.53, -0.14], 0.09], [[0.04, 0.57, 0.1], 0.082], [[-0.13, 0.57, 0.03], 0.075], [[0.22, 0.6, 0.02], 0.07], [[-0.135, 0.25, -0.065], 0.045]];
  const greens = ['#5c7a34', '#7a9a44', '#456230', '#93ab52', '#a8a849'];
  return [
    ...strand(bark, flow(trunk, 4), [0.052, 0.044, 0.038, 0.034, 0.02]),
    ...around(7, (a, k) => strand(shade(bark, 0.78 + (k % 3) * 0.18), flow(trunk.map(([x, y, z], n): Vec => [x + sin(a + n * 0.5) * (0.042 - n * 0.006), y, z + cos(a + n * 0.5) * (0.042 - n * 0.006)]), 2), [0.016, 0.013, 0.008])).flat(),
    ...limbs.flatMap((path, k) => root(shade(bark, 0.9 + (k % 3) * 0.1), path, 0.0235)),
    ...crowns.flatMap(([at, size], k) => [bead('#33491f', at, [size * 1.5, size * 1.05, size * 1.5]), ...leafy(at, size, 90, k * 3 + 1, greens)]),
    ...[[-0.2, 0.44, 0.06], [0.27, 0.44, 0.05], [0.12, 0.46, 0.08]].flatMap((v, k) => {
      const [x, y, z] = v;
      return [cord('#4a4030', [x, y, z], [x, y - 0.05 - k * 0.012, z], 0.004, 0.004), ...(k === 2 ? [] : lantern(p, [x, y - 0.066 - k * 0.012, z], 0.62))];
    }),
    ...around(9, (a, k) => cord('#6d7f45', [sin(a) * 0.17 + 0.04, 0.47 + (k % 3) * 0.02, cos(a) * 0.09], [sin(a) * 0.175 + 0.04, 0.38 + (k % 4) * 0.015, cos(a) * 0.095], 0.005, 0.005)),
    ...sod([0.045, 0.2, 0.0], 0.03, 2, 9, [0, 0, -1.2]),
    ...sod([-0.06, 0.09, 0.02], 0.03, 4, 9, [0.6, 0, 1.0]),
    ...[[0.0, 0.26, -0.062], [0.012, 0.235, -0.066], [-0.012, 0.15, -0.058]].map((v) => plate('#c9824a', [[-0.5, 0], [-0.3, 0.42], [0.3, 0.42], [0.5, 0], [0.3, -0.36], [-0.3, -0.36]], v as unknown as Vec, [0.045, 0.034, 0.01], [-PI / 2 + 0.2, 0, 0], 0.6)),
  ];
}

const rootHarness = (p: Paint): Piece[] => [
  ...root(shade(p.bark, 1.1), [[-0.04, 0.3, -0.13], [-0.12, 0.33, -0.05], [-0.115, 0.29, 0.07], [-0.07, 0.2, 0.135], [-0.02, 0.11, 0.14], [0.04, 0.05, 0.125]], 0.02),
  ...root(shade(p.bark, 0.94), [[-0.04, 0.27, -0.13], [-0.15, 0.31, -0.02], [-0.13, 0.21, 0.09], [-0.12, 0.11, 0.095], [-0.09, 0.03, 0.11]], 0.0175),
  ...root(p.bark, [[0.0, 0.25, -0.14], [0.02, 0.12, -0.14], [0.05, 0.02, -0.13], [0.09, -0.08, -0.12]], 0.02),
  ...root(shade(p.bark, 1.16), [[-0.03, 0.24, -0.14], [-0.05, 0.1, -0.14], [-0.04, -0.04, -0.13]], 0.018),
  ...root(shade(p.bark, 1.05), [[0.01, 0.32, -0.17], [-0.02, 0.2, -0.205], [-0.075, 0.1, -0.225], [-0.09, -0.03, -0.27], [-0.13, -0.12, -0.29]], 0.03),
  ...root(shade(p.bark, 0.88), [[0.02, 0.32, -0.17], [0.02, 0.2, -0.215], [0.0, 0.09, -0.24], [0.03, -0.02, -0.275]], 0.034),
  ...root(shade(p.bark, 1.16), [[0.04, 0.32, -0.17], [0.08, 0.22, -0.2], [0.1, 0.12, -0.225], [0.15, 0.04, -0.235], [0.16, -0.06, -0.265]], 0.028),
  ...sod([0.02, 0.29, -0.212], 0.04, 5, 10, [-1.2, 0, 0]),
  ...sod([-0.118, 0.32, 0.02], 0.03, 1, 8),
  ...fern([-0.1, 0.32, 0.03], 0.075, 2, 5),
];

function livingWater(p: Paint, at: Vec): Piece[] {
  const helix = (phase: number, turns: number, tall: number, wide: number): Vec[] => Array.from({ length: 19 }, (_, k): Vec => {
    const t = k / 18;
    const a = phase + t * turns * PI * 2;
    const r = 0.018 + wide * sin(t * PI * 0.72) ** 1.2;
    return [sin(a) * r, t * tall, cos(a) * r];
  });
  const fish = (turn: number, y: number, size: number) =>
    set([bead('#d98a4a', [0, 0, 0], [0.028, 0.034, 0.075]), bead('#f0e6d2', [0, -0.006, 0.006], [0.024, 0.026, 0.06]), ...pair(bead('#15161a', [0.0125, 0.006, 0.026], [0.005, 0.006, 0.006])), plate('#e6a060', [[-0.5, 0.5], [0.5, 0.5], [0.12, -0.5], [-0.12, -0.5]], [0, 0.002, -0.05], [0.045, 0.036, 0.006], [PI / 2, 0, PI / 2], 0.2), plate('#e6a060', [[-0.4, 0.5], [0.4, 0.2], [0.5, -0.5], [-0.5, -0.5]], [0, 0.022, -0.004], [0.032, 0.022, 0.005], [0, PI / 2, 0])], [sin(turn) * 0.085, y, cos(turn) * 0.085], [-0.5, turn + PI / 2, 0], size);
  return set(
    [
      ...metal(...strand(shade(p.bright, 1.25), helix(0, 1.5, 0.27, 0.075), [0.012, 0.0175, 0.013, 0.003]), ...strand(shade(p.water, 1.3), helix(2.1, 1.5, 0.24, 0.07), [0.01, 0.0145, 0.011, 0.002])),
      ...glow(...strand(p.rune, helix(4.2, 1.6, 0.3, 0.08), [0.004, 0.0065, 0.005, 0.001]), gem(p.rune, [0, 0.12, 0], [0.034, 0.056, 0.034])),
      ...around(9, (a, k) => bead(k % 2 ? '#cfeee6' : p.bright, [sin(a * 1.6) * (0.05 + (k % 3) * 0.025), 0.05 + k * 0.03, cos(a * 1.6) * (0.05 + (k % 3) * 0.025)], [0.011, 0.014, 0.011])).map((piece) => ({ ...piece, metal: true })),
      ...fish(0.3, 0.17, 1),
      ...fish(3.2, 0.09, 0.8),
    ],
    at,
  );
}

function sanctuary(p: Paint): Piece[] {
  return [
    ...island(p, 0.96),
    ...cove(p, 0.12, 0.92, 0.96),
    ...ripple(p, [0.05, 0.35], 0.13),
    ...ripple(p, [-0.17, 0.33], 0.08),
    ...lily([-0.08, 0.385], 0.1, 0.4, true),
    ...lily([-0.24, 0.32], 0.08, 2.1),
    ...lily([0.17, 0.375], 0.085, 1.3, true),
    ...lily([0.27, 0.3], 0.07, 3.2),
    ...step(p, -0.2, 0.03, 0.31, 0.09, 0.8),
    ...step(p, 0.19, 0.09, 0.32, 0.09, 2.2),
    ...step(p, 0.0, -0.1, 0.3, 0.06, 1.3),
    ...menhir(p, [-0.33, LAND - 0.01, -0.22], 0.5, 0.17, 0.5, 1, 0.06),
    ...menhir(p, [0.31, LAND - 0.01, -0.25], 0.38, 0.15, -0.55, 3, -0.05),
    ...ashlar(p, [0.08, 0.12, -0.36], [0.22, 0.12, 0.12], [0.04, 0.25, 0.03], 2),
    ...ashlar(p, [-0.12, 0.1, -0.35], [0.17, 0.09, 0.12], [0, -0.2, -0.04], 4),
    ...ashlar(p, [0.06, 0.208, -0.36], [0.15, 0.07, 0.1], [0, 0.05, 0], 3),
    rock(shade(p.stone, 1.05), [0.02, LAND + 0.012, 0.19], [0.2, 0.034, 0.13], 0.6, 7),
    ...glow(ring(p.rune, [0.02, LAND + 0.031, 0.19], [0.085, 0.085, 0.005], [PI / 2, 0, 0]), ...spiral(p.rune, [0.02, LAND + 0.031, 0.19], 0.055, [-PI / 2, 0, 0], 1, 0.12)),
    ...root(p.bark, [[-0.42, 0.06, 0.06], [-0.34, 0.11, 0.01], [-0.26, 0.1, -0.1], [-0.14, 0.12, -0.2], [0.02, 0.07, -0.22]], 0.034),
    ...root(shade(p.bark, 1.14), [[-0.42, 0.06, 0.0], [-0.38, 0.1, 0.08], [-0.33, 0.08, 0.17], [-0.36, 0.06, 0.25]], 0.028),
    ...root(shade(p.bark, 0.9), [[0.43, 0.06, 0.0], [0.38, 0.1, -0.08], [0.24, 0.09, -0.14], [0.16, 0.12, -0.24]], 0.03),
    ...pebbles(p, [[-0.36, 0.13], [0.39, 0.1], [0.34, 0.2], [-0.05, 0.12], [0.03, -0.24], [0.42, -0.1], [-0.22, -0.33], [-0.1, 0.24]], 0.055),
    ...reeds([-0.34, 0.1], 15, 0.33, 2, 0.06),
    ...reeds([0.22, -0.36], 13, 0.36, 4, 0.055),
    ...reeds([-0.24, -0.34], 9, 0.28, 1),
    ...fern([-0.38, LAND, -0.08], 0.16, 1, 7),
    ...fern([0.4, LAND, 0.12], 0.13, 3, 7),
    ...fern([0.17, LAND, -0.27], 0.13, 5, 6),
    ...turf([[-0.06, 0.14], [0.36, 0.02], [-0.4, 0.2], [0.05, -0.27], [-0.18, -0.24], [0.4, -0.19], [-0.02, 0.05], [0.33, 0.26], [0.12, 0.22]], 0.066),
    ...tufts([[-0.31, 0.22], [0.42, 0.04], [0.03, 0.08], [-0.05, -0.27], [0.36, -0.1], [-0.42, -0.02]], 0.12),
    ...perch(p),
    ...heron(p, [0.375, LAND + 0.052, 0.165], -0.75, 1.24, true),
  ];
}

const perch = (p: Paint): Piece[] => [rock(shade(p.stone, 0.82), [0.375, LAND + 0.016, 0.165], [0.15, 0.036, 0.13], 1.2, 8), rock(shade(p.stone, 1), [0.375, LAND + 0.04, 0.165], [0.12, 0.024, 0.1], 2.2, 7)];

export function stillwaterWarden(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.ruddy, hair: '#c3c2b8', old: true, frown: 0.009, eyes: '#38b09c' };
  const hands: [Vec, Vec] = [[-0.305, 0.625, 0.135], [0.285, 0.565, 0.235]];
  const rig = rigOf({ wide: 1.06, hips: [0, 0.455, -0.005], lean: [0.02, 0.06, 0.0], look: [0.06, 0.08, -0.02], feet: [[-0.165, 0.1, 0.03], [0.155, 0.1, 0.085]], toes: [-0.5, 0.35], hands, elbows: [[-1, -0.6, -0.2], [1, -0.7, -0.2]] });
  const snow = '#c3c2b8';
  const ash = '#99968c';
  const braids: [number, number, number][] = [[-0.05, 0.27, 0.027], [-0.022, 0.35, 0.031], [0.02, 0.38, 0.034], [0.052, 0.3, 0.027]];
  const figure = [
    ...plated(p, rig, { tabard: 0.33 }),
    ...cloak(p.cloth, p.deep, rig, 0.6, 0.62, [0.24, 0.06, 0], 0.08, 0.1),
    ...rig.torso([
      ...kit(p, ['pouch', 'horn', 'keys', 'bag', 'net', 'knife'], 0.15),
      ...rootHarness(p),
      ...set(shoulderOak(p), [0.025, 0.28, -0.165], [-0.06, 0, 0.02]),
      ...net('#b3a272', (u, v) => [0.15 + v * 0.02 + 0.02 * sin(u * 9), 0.0 - v * 0.16, 0.1 - u * 0.2], 8, 6, 0.0044),
    ]),
    ...mantle('#8f979a', rig, 1.08),
    ...rig.skull(
      [
        ...hair(snow, 0.12, false),
        ...face(look),
        ...beard(snow, 0.24, 1.35),
        ...whiskers(snow, 0.11, 0.055),
        ...braids.flatMap(([x, long, thick], k) => plait(k % 3 ? snow : ash, [[x * 0.7, -0.07, 0.072], [x * 1.15, -0.14, 0.128], [x * 1.25, -0.14 - long * 0.5, 0.152], [x * 1.1, -0.14 - long, 0.15]], thick, p.pale, [0.24, 0.55, 0.95])),
        ...towerHelm(p),
        ...set(heronWings(p, 0.8), [0, 0.012, 0], [0, 0, 0], 1.18),
        ...glow(gem(p.rune, [0, 0.082, 0.071], [0.02, 0.03, 0.012])),
        ...metal(ring(p.bronze, [0, 0.082, 0.067], [0.036, 0.046, 0.01])),
      ],
      1.06,
    ),
    ...shoulderCap(p, rig, 0, set(stoneGuard(p, 1), [0, 0.01, 0.004], [0, 0, 0], 1.16), 0.5),
    ...shoulderCap(p, rig, 1, set(stoneGuard(p, 2), [0, -0.012, 0.004], [0, 0, 0], 1.12), 0.4),
    ...set(watchtower(p, 0.25, 0.125), rig.spot([0.185, 0.3, -0.035]), [rig.lean[0], 0.35, -0.1]),
    ...root(shade(p.bark, 1.08), [rig.spot([0.02, 0.28, -0.15]), rig.spot([0.12, 0.34, -0.1]), rig.spot([0.2, 0.32, 0.03]), rig.spot([0.235, 0.25, 0.09])], 0.017),
    ...set(stillwaterHalberd(p), hands[0], [0.02, 0.35, 0.045]),
    ...fist(p.steel, rig.arms[0], [-0.045, 1, 0.02]),
    ...openHand(p.steel, rig.arms[1], [0.1, 1, 0.15], 1.12, 0.9),
    ...livingWater(p, add(hands[1], [0.004, 0.026, 0.012])),
  ];
  return [...sanctuary(p), ...set(figure, [0, 0.043, -0.01], [0, 0, 0], 1.16)];
}
