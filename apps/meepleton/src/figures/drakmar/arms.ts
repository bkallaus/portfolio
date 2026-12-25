import { mix, shade } from '../../avatars/dye.ts';
import { bead, drum, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, blade, limb, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { boneDrake, drake, ironDrake } from './drakes.ts';
import { band, both, cord, crack, crest, fang, flames, horn, LICK, lock, mail, mirrored, type Paint, plus, rivets, spike, taper } from './parts.ts';

const { sin, cos, PI } = Math;
const TURN: Vec = [0, PI / 2, 0];

export const wrapped = (color: string, from: number, to: number, thick: number): Piece[] => {
  const turns = Math.round((to - from) / 0.0155);
  return [
    tube(shade(color, 0.7), [0, from, 0], [0, to, 0], [thick, thick]),
    ...Array.from({ length: turns }, (_, k) => ring(k % 2 ? color : shade(color, 0.84), [0, from + (k + 0.5) * ((to - from) / turns), 0], [thick * 2.45, thick * 2.45, 0.0135], [PI / 2 + (k % 2 ? 0.36 : -0.36), 0, 0])),
  ];
};

export const haft = (wood: string, from: number, to: number, thick: number, knots = 0): Piece[] => [
  tube(wood, [0, from, 0], [0, to, 0], [thick * 0.94, thick, thick * 0.96, thick, thick * 0.95]),
  ...Array.from({ length: knots }, (_, k) => tube(shade(wood, 0.72), [thick * 0.88 * sin(k * 2.2), from + (to - from) * ((k + 0.3) / knots), thick * 0.88 * cos(k * 2.2)], [thick * 0.88 * sin(k * 2.2 + 0.3), from + (to - from) * ((k + 0.85) / knots), thick * 0.88 * cos(k * 2.2 + 0.3)], [0.0006, thick * 0.2, 0.0006])),
];

const CRESCENT: Outline = [[-0.5, 0.1], [-0.3, 0.17], [-0.08, 0.36], [0.06, 0.62], [0.22, 0.52], [0.36, 0.34], [0.44, 0.14], [0.46, -0.06], [0.42, -0.26], [0.32, -0.46], [0.14, -0.66], [0.0, -0.78], [-0.02, -0.52], [-0.12, -0.3], [-0.3, -0.15], [-0.5, -0.1]];

export function fireAxe(paint: Paint): Piece[] {
  const at: Vec = [0.158, 0.44, 0];
  const edge = CRESCENT.slice(3, 12).map(([x, y]): Vec => [at[0] + x * 0.3, at[1] + y * 0.36, 0]);
  return [
    ...haft('#2c2124', -0.46, 0.5, 0.0155),
    ...wrapped(paint.red, -0.14, 0.1, 0.0155),
    ...metal(
      tube(paint.bronze, [0, -0.55, 0], [0, -0.44, 0], [0.002, 0.012, 0.024, 0.018, 0.021]),
      ...[-0.3, -0.16, 0.115, 0.24].map((y) => tube(paint.bronze, [0, y - 0.013, 0], [0, y + 0.013, 0], [0.018, 0.0235, 0.018])),
      tube(paint.iron, [0, 0.33, 0], [0, 0.54, 0], [0.022, 0.034, 0.038, 0.034, 0.024]),
      tube(paint.bronze, [0, 0.325, 0], [0, 0.348, 0], [0.024, 0.032, 0.027]),
      tube(paint.bronze, [0, 0.522, 0], [0, 0.545, 0], [0.027, 0.032, 0.022]),
    ),
    spike(paint.edge, [0, 0.54, 0], [0, 0.68, 0], 0.02),
    ...glow(plate(paint.ember, CRESCENT, at, [0.31, 0.37, 0.007])),
    ...metal(plate(paint.iron, CRESCENT, plus(at, [-0.012, 0.004, 0]), [0.27, 0.315, 0.019]), plate(paint.edge, CRESCENT, plus(at, [-0.024, 0.006, 0]), [0.215, 0.235, 0.026]), plate(paint.soot, CRESCENT, plus(at, [-0.032, 0.004, 0]), [0.165, 0.17, 0.031])),
    ...[1, -1].flatMap((s) => [
      ...crack(paint.ember, [[0.09, 0.45, s * 0.018], [0.125, 0.468, s * 0.018], [0.15, 0.44, s * 0.018], [0.188, 0.46, s * 0.0155], [0.225, 0.436, s * 0.0125]], 0.0055),
      ...crack(paint.ember, [[0.15, 0.44, s * 0.018], [0.168, 0.4, s * 0.017], [0.158, 0.355, s * 0.0135], [0.178, 0.312, s * 0.0115]], 0.005),
      ...crack(paint.ember, [[0.165, 0.448, s * 0.0165], [0.178, 0.5, s * 0.0145], [0.196, 0.53, s * 0.0115]], 0.004),
    ]),
    ...set(drake(ironDrake(paint), { open: 0.62 }), [0.012, 0.445, 0], TURN, 0.92),
    ...horn(paint.bronze, paint.brass, [[-0.03, 0.46, 0], [-0.1, 0.47, 0], [-0.16, 0.44, 0], [-0.19, 0.37, 0]], 0.024, 4),
    ...horn(paint.bronze, paint.brass, [[-0.03, 0.41, 0], [-0.075, 0.4, 0], [-0.11, 0.36, 0]], 0.014, 3),
    ...edge.flatMap((p, k) => {
      const out = Math.atan2(p[0] - at[0] + 0.09, p[1] - at[1]);
      const tall = 0.13 + 0.075 * sin(k * 2.2) ** 2;
      const lean = out * 0.62;
      return glow(
        plate(k % 2 ? '#a82400' : paint.ember, LICK, plus(p, [sin(lean) * tall * 0.36, cos(lean) * tall * 0.36, 0]), [0.072, tall, 0.012], [0, 0, -lean], 1),
        plate(paint.heat, LICK, plus(p, [sin(lean) * tall * 0.18, cos(lean) * tall * 0.18, 0]), [0.036, tall * 0.56, 0.02], [0, 0, -lean], 1),
      );
    }),
  ];
}

const HATCHET: Outline = [[-0.5, 0.13], [-0.18, 0.2], [0.2, 0.46], [0.36, 0.42], [0.47, 0.18], [0.5, -0.06], [0.42, -0.34], [0.26, -0.58], [0.1, -0.46], [-0.1, -0.2], [-0.5, -0.14]];

export function reaver(paint: Paint, hot = true): Piece[] {
  return [
    ...haft('#3a2822', -0.17, 0.27, 0.0125),
    ...wrapped(paint.red, -0.09, 0.055, 0.0125),
    ...metal(tube(paint.bronze, [0, -0.215, 0], [0, -0.155, 0], [0.004, 0.018, 0.0185, 0.0135]), tube(paint.bronze, [0, 0.055, 0], [0, 0.078, 0], [0.0135, 0.019, 0.0135]), tube(paint.bronze, [0, 0.165, 0], [0, 0.275, 0], [0.015, 0.0225, 0.0245, 0.022, 0.014])),
    ...(hot ? glow(plate(paint.ember, HATCHET, [0.093, 0.225, 0], [0.186, 0.226, 0.005])) : metal(plate('#b9b3b4', HATCHET, [0.093, 0.225, 0], [0.186, 0.226, 0.005]))),
    ...metal(plate(paint.edge, HATCHET, [0.085, 0.226, 0], [0.164, 0.194, 0.014]), plate(paint.iron, HATCHET, [0.074, 0.226, 0], [0.13, 0.142, 0.02])),
    ...[1, -1].flatMap((s) => (hot ? [[[0.03, 0.226], [0.06, 0.232], [0.088, 0.224], [0.13, 0.228]], [[0.06, 0.232], [0.078, 0.25], [0.104, 0.262]], [[0.088, 0.224], [0.102, 0.204], [0.124, 0.194]]].flatMap((path) => crack(paint.ember, path.map(([x, y]): Vec => [x, y, s * 0.0118]), 0.004)) : crest(paint.brass, paint.ember, [0.088, 0.226, s * 0.0115], 0.052, [0, s > 0 ? 0 : PI, 0]))),
    spike(paint.edge, [-0.012, 0.225, 0], [-0.105, 0.2, 0], 0.0165),
    spike(paint.edge, [0, 0.27, 0], [0, 0.335, 0], 0.0125),
    ...cord(paint.strap, [[0, -0.18, 0.012], [0.015, -0.23, 0.02], [0.005, -0.27, 0.012]], taper(0.004, 0.002), 3),
    ...[0, 1, 2].map((k) => lock(k % 2 ? paint.red : paint.cream, [0.005, -0.262, 0.012], [0.005 + (k - 1) * 0.02, -0.315, 0.014], 0.013)),
  ];
}

export function maul(paint: Paint): Piece[] {
  const face = (s: number): Piece[] => [
    ...metal(tube(paint.iron, [s * 0.06, 0.4, 0], [s * 0.17, 0.4, 0], [0.062, 0.066, 0.075, 0.075]), tube(paint.bronze, [s * 0.158, 0.4, 0], [s * 0.18, 0.4, 0], [0.079, 0.084, 0.08]), tube(paint.edge, [s * 0.178, 0.4, 0], [s * 0.198, 0.4, 0], [0.072, 0.066])),
    ...around(6, (a) => spike(paint.edge, [s * 0.194, 0.4 + cos(a) * 0.044, sin(a) * 0.044], [s * 0.232, 0.4 + cos(a) * 0.046, sin(a) * 0.046], 0.0145)),
  ];
  return [
    ...haft('#33262a', -0.4, 0.36, 0.0165),
    ...wrapped(paint.red, -0.12, 0.09, 0.0165),
    ...metal(tube(paint.bronze, [0, -0.46, 0], [0, -0.385, 0], [0.003, 0.022, 0.024, 0.0175]), ...[-0.25, 0.11, 0.25].map((y) => tube(paint.bronze, [0, y - 0.012, 0], [0, y + 0.012, 0], [0.0185, 0.0245, 0.0185])), tube(paint.bronze, [0, 0.305, 0], [0, 0.345, 0], [0.02, 0.032, 0.04])),
    ...face(1),
    ...face(-1),
    ...glow(tube(paint.ember, [-0.062, 0.4, 0], [0.062, 0.4, 0], [0.058, 0.058])),
    ...around(10, (a) => ({ ...slab(paint.iron, [0, 0.4 + cos(a) * 0.0635, sin(a) * 0.0635], [0.13, 0.018, 0.016], [a, 0, 0]), metal: true })),
    ...metal(...[-0.036, 0.036].map((x) => ring(paint.bronze, [x, 0.4, 0], [0.152, 0.152, 0.016], TURN))),
    ...flames(paint, [0, 0.452, 0], 0.17, 1, 6),
  ];
}

export function glaive(paint: Paint): Piece[] {
  const leaf: Outline = [[-0.28, -0.5], [-0.5, -0.32], [-0.3, -0.24], [-0.32, 0.1], [-0.16, 0.36], [0.16, 0.5], [0.4, 0.22], [0.5, -0.08], [0.44, -0.3], [0.26, -0.5]];
  return [
    ...haft('#3a2822', -0.62, 0.42, 0.0132, 5),
    ...wrapped(paint.red, -0.1, 0.1, 0.0132),
    ...metal(tube(paint.edge, [0, -0.7, 0], [0, -0.6, 0], [0.001, 0.011, 0.0165, 0.0145]), ...[-0.36, 0.125, 0.3].map((y) => tube(paint.bronze, [0, y - 0.011, 0], [0, y + 0.011, 0], [0.015, 0.021, 0.015])), tube(paint.bronze, [0, 0.36, 0], [0, 0.45, 0], [0.015, 0.026, 0.028, 0.02])),
    ...metal(plate('#c3bcbc', leaf, [0.018, 0.6, 0], [0.15, 0.36, 0.006]), plate(paint.edge, leaf, [0.012, 0.592, 0], [0.13, 0.325, 0.016]), plate(paint.iron, leaf, [0.004, 0.576, 0], [0.094, 0.26, 0.022])),
    ...[1, -1].flatMap((s) => crack(paint.ember, [[0.004, 0.47, s * 0.0125], [0.016, 0.52, s * 0.0125], [-0.004, 0.565, s * 0.0125], [0.016, 0.61, s * 0.0125], [0.006, 0.66, s * 0.0115]], 0.005)),
    ...horn(paint.bronze, paint.brass, [[-0.012, 0.44, 0], [-0.06, 0.46, 0], [-0.085, 0.52, 0], [-0.075, 0.575, 0]], 0.0135, 4),
    ...around(14, (a, k) => lock(k % 3 ? paint.red : paint.cream, [sin(a) * 0.019, 0.375, cos(a) * 0.019], [sin(a) * 0.05, 0.3 - 0.02 * sin(k * 2.3), cos(a) * 0.05], 0.0165)),
  ];
}

export function warSpear(paint: Paint): Piece[] {
  return [
    ...haft('#3a2822', -0.62, 0.62, 0.0138, 6),
    ...wrapped(paint.red, -0.08, 0.1, 0.0138),
    ...metal(tube(paint.edge, [0, -0.7, 0], [0, -0.6, 0], [0.001, 0.012, 0.017, 0.015]), ...[-0.32, 0.125, 0.6].map((y) => tube(paint.bronze, [0, y - 0.012, 0], [0, y + 0.012, 0], [0.016, 0.022, 0.016])), tube(paint.bronze, [0, 0.6, 0], [0, 0.7, 0], [0.017, 0.027, 0.025, 0.014])),
    { ...blade(paint.edge, [0, 0.82, 0], [0.072, 0.29, 0.03], undefined, 0.34) },
    ...both([spike(paint.edge, [0.014, 0.675, 0], [0.082, 0.755, 0], 0.012), spike(paint.brass, [0.018, 0.64, 0], [0.072, 0.61, 0], 0.0095)]),
    ...glow(...[1, -1].map((s) => blade(paint.ember, [0, 0.8, s * 0.0085], [0.016, 0.2, 0.016], undefined, 0.4))).map((p) => ({ ...p, metal: false })),
  ];
}

export function drakeTail(paint: Paint, root: Vec, points: readonly Vec[], thick: number): Piece[] {
  const path = points.map((p) => plus(root, p));
  return [
    ...cord((t) => mix(paint.red, paint.deep, t), path, (t) => thick * (1 - t * 0.86), 5),
    ...cord(mix(paint.cream, '#c4853e', 0.5), path.map((p) => plus(p, [0, -thick * 0.42, 0])), (t) => thick * 0.72 * (1 - t * 0.86), 5),
    ...Array.from({ length: 15 }, (_, k) => {
      const t = (k + 0.4) / 15.5;
      const n = t * (path.length - 1);
      const at = along(path[Math.floor(n)], path[Math.min(path.length - 1, Math.floor(n) + 1)], n % 1);
      const fat = thick * (1 - t * 0.86);
      return spike('#4a3a38', plus(at, [0, fat * 0.7, 0]), plus(at, [0.012, fat * 1.7 + 0.012, 0]), fat * 0.36);
    }),
  ];
}

const ROUND: Outline = around(24, (a): [number, number] => [sin(a) * 0.5, cos(a) * 0.5]);

export function roundShield(paint: Paint, wide = 0.42): Piece[] {
  const r = wide / 2;
  return [
    ...metal(
      plate(paint.bronze, ROUND, [0, 0, 0], [wide, wide, 0.022], undefined, 1.2),
      plate(paint.iron, ROUND, [0, 0, 0.0065], [wide * 0.88, wide * 0.88, 0.022], undefined, 1.2),
      ring(paint.bronze, [0, 0, 0.026], [wide * 0.6, wide * 0.6, 0.012]),
    ),
    ...around(8, (a, k) => plate(k % 2 ? paint.red : paint.deep, [[-0.36, 0.5], [0.36, 0.5], [0.5, 0.2], [0.13, -0.5], [-0.13, -0.5], [-0.5, 0.2]], [sin(a) * r * 0.54, cos(a) * r * 0.54, 0.02], [r * 0.5, r * 0.6, 0.012], [0, 0, -a], 0.8)).map((p) => ({ ...p, metal: true })),
    ...around(16, (a, k) => (k % 2 ? rivets(paint.brass, [[sin(a) * r * 0.94, cos(a) * r * 0.94, 0.014]], 0.0165) : [spike(paint.edge, [sin(a) * r * 0.97, cos(a) * r * 0.97, 0.004], [sin(a) * r * 1.18, cos(a) * r * 1.18, 0.006], 0.0135)])).flat(),
    ...glow(...around(8, (a) => slab(paint.ember, [sin(a + PI / 8) * r * 0.52, cos(a + PI / 8) * r * 0.52, 0.027], [0.0065, r * 0.5, 0.006], [0, 0, -a - PI / 8]))),
    ...set(drake(boneDrake(paint), { open: 0.5, hollow: true }), [0, 0.006, 0.026], [0.04, 0, 0], wide * 3.5),
  ];
}

export function scaleShield(paint: Paint, tall = 0.62): Piece[] {
  const husk: Outline = [[0, 0.5], [0.22, 0.44], [0.4, 0.3], [0.5, 0.08], [0.47, -0.14], [0.33, -0.33], [0.14, -0.46], [0, -0.5], [-0.14, -0.46], [-0.33, -0.33], [-0.47, -0.14], [-0.5, 0.08], [-0.4, 0.3], [-0.22, 0.44]];
  const wide = tall * 0.68;
  const layer = (color: string, size: number, z: number, y: number): Piece => ({ ...plate(color, husk, [0, y, z], [wide * size, tall * size, 0.024], undefined, 1.7, 0.42), metal: true });
  return [
    layer(paint.bronze, 1, 0, 0),
    layer(paint.deep, 0.93, 0.004, 0),
    layer(paint.red, 0.78, 0.013, -0.024),
    layer(shade(paint.red, 1.16), 0.6, 0.021, -0.05),
    layer(shade(paint.red, 1.3), 0.4, 0.028, -0.078),
    ...[-2, -1, 0, 1, 2].flatMap((k) => cord(shade(paint.red, 0.6), [[k * 0.02, -0.24, 0.036], [k * 0.05, -0.06, 0.06 - Math.abs(k) * 0.006], [k * 0.066, 0.12, 0.05 - Math.abs(k) * 0.009], [k * 0.058, 0.23, 0.026 - Math.abs(k) * 0.004]], (t) => 0.0055 * (1 - t * 0.5), 3)),
    ...crack(paint.ember, [[0.02, 0.21, 0.044], [0.045, 0.14, 0.054], [0.012, 0.075, 0.063], [0.052, 0.01, 0.0625], [0.022, -0.06, 0.066], [0.05, -0.13, 0.057]], 0.0075),
    ...crack(paint.ember, [[0.012, 0.075, 0.063], [-0.045, 0.055, 0.0595], [-0.075, 0.09, 0.05], [-0.115, 0.075, 0.037]], 0.0058),
    ...crack(paint.ember, [[0.052, 0.01, 0.0625], [0.098, -0.012, 0.0505], [0.125, 0.018, 0.0385]], 0.0052),
    ...rivets(paint.brass, husk.map(([x, y]): Vec => [x * wide * 0.94, y * tall * 0.94, 0.016 - x * x * 0.02]), 0.017),
    ...set(drake(ironDrake(paint), { open: 0.34 }), [0, tall * 0.36, 0.03], [0.2, 0, 0], 1.02),
    ...set([tube(paint.strap, [-0.07, 0, -0.03], [0.07, 0, -0.03], [0.011, 0.013, 0.011]), tube(paint.strap, [-0.08, 0.12, -0.024], [0.08, 0.12, -0.024], [0.011, 0.013, 0.011])], [0, 0, 0]),
  ];
}

export function falchion(paint: Paint): Piece[] {
  const bladeShape: Outline = [[-0.26, -0.5], [-0.3, 0], [-0.42, 0.34], [-0.5, 0.5], [0.0, 0.44], [0.36, 0.24], [0.5, 0.02], [0.32, -0.26], [0.26, -0.5]];
  return [
    ...wrapped(paint.red, -0.045, 0.045, 0.0125),
    ...metal(
      bead(paint.brass, [0, -0.064, 0], [0.034, 0.032, 0.034]),
      plate('#c8c2c2', bladeShape, [0.012, 0.27, 0], [0.086, 0.41, 0.005]),
      plate(paint.edge, bladeShape, [0.006, 0.264, 0], [0.066, 0.39, 0.015]),
      ...horn(paint.bronze, paint.brass, [[0.0, 0.052, 0], [0.04, 0.05, 0], [0.062, 0.02, 0], [0.056, -0.03, 0]], 0.0115, 3),
      ...horn(paint.bronze, paint.brass, [[0.0, 0.052, 0], [-0.035, 0.056, 0], [-0.05, 0.085, 0]], 0.0105, 3),
    ),
    ...[1, -1].flatMap((s) => crack(paint.ember, [[0.0, 0.1, s * 0.0085], [0.008, 0.15, s * 0.0085], [-0.004, 0.2, s * 0.0085], [0.008, 0.25, s * 0.0085], [0, 0.3, s * 0.0075]], 0.0042)),
  ];
}

export function mace(paint: Paint): Piece[] {
  return [
    ...haft(paint.soot, -0.1, 0.22, 0.0125),
    ...wrapped(paint.red, -0.06, 0.05, 0.0125),
    ...metal(
      tube(paint.bronze, [0, -0.15, 0], [0, -0.075, 0], [0.004, 0.019, 0.0205, 0.013]),
      tube(paint.bronze, [0, 0.055, 0], [0, 0.08, 0], [0.0135, 0.0205, 0.0135]),
      bead(paint.iron, [0, 0.285, 0], [0.1, 0.112, 0.1]),
      tube(paint.bronze, [0, 0.2, 0], [0, 0.236, 0], [0.0145, 0.0265, 0.034]),
      ...around(8, (a) => plate(paint.edge, [[-0.5, 0.5], [0.05, 0.42], [0.5, 0.1], [0.4, -0.12], [0.05, -0.42], [-0.5, -0.5]], [sin(a) * 0.052, 0.285, cos(a) * 0.052], [0.066, 0.125, 0.011], [0, a - PI / 2, 0])),
    ),
    spike(paint.brass, [0, 0.335, 0], [0, 0.405, 0], 0.0165),
    ...glow(...around(8, (a) => bead(paint.ember, [sin(a + 0.39) * 0.0465, 0.285, cos(a + 0.39) * 0.0465], [0.013, 0.05, 0.013]))),
  ];
}

export function boneBow(paint: Paint, draw: Vec, tall = 0.42): Piece[] {
  const arm = horn(paint.bone, '#6b5344', [[0, 0.03, 0], [0, 0.14, 0.046], [0, 0.29, 0.02], [0, tall, -0.075], [0, tall + 0.04, -0.05]], 0.0185, 5);
  const nock = (s: number): Vec => [0, s * (tall - 0.004), -0.078];
  const lower = arm.map((p) => ({ ...p, at: [p.at[0], -p.at[1], p.at[2]] as Vec, turn: p.turn && ([-p.turn[0], p.turn[1], -p.turn[2]] as Vec), shape: p.shape?.map(([r, y]): [number, number] => [r, -y]).reverse() }));
  return [
    ...arm,
    ...lower,
    ...wrapped(paint.red, -0.045, 0.045, 0.0155),
    ...[1, -1].flatMap((s) => [
      ...[0, 1, 2].map((k) => spike(paint.bone, [0, s * (0.12 + k * 0.075), 0.046 - k * 0.014], [0, s * (0.135 + k * 0.08), 0.098 - k * 0.02], 0.0085)).map((p) => ({ ...p, metal: false })),
      band(paint.bronze, [0, s * 0.062, 0.016], [0, 1, 0.4 * s], 0.0205, 0.02),
      band(paint.bronze, [0, s * 0.235, 0.036], [0, 1, -0.2 * s], 0.0165, 0.014),
      limb('#e9dfc8', nock(s), draw, 0.0036),
      ...[0, 1, 2].map((k) => lock(k % 2 ? paint.cream : paint.red, nock(s), plus(nock(s), [(k - 1) * 0.022, -0.075, -0.01]), 0.013)),
    ]),
  ];
}

export function emberArrow(paint: Paint, long = 0.4, lit = true): Piece[] {
  return [
    limb('#6b4a34', [0, 0, 0], [0, long, 0], 0.0072),
    { form: 'blade', color: lit ? paint.heat : paint.edge, at: [0, long + 0.028, 0], size: [0.026, 0.066, 0.015], taper: 0.34, metal: !lit, glow: lit },
    ...both([plate(paint.red, [[-0.5, 0.5], [0.5, 0.2], [0.5, -0.5], [-0.5, -0.34]], [0.0105, 0.036, 0], [0.018, 0.064, 0.003])]),
    ...set([plate(paint.cream, [[-0.5, 0.5], [0.5, 0.2], [0.5, -0.5], [-0.5, -0.34]], [0.0105, 0.036, 0], [0.018, 0.064, 0.003])], [0, 0, 0], TURN),
    ...(lit ? flames(paint, [0, long - 0.004, 0], 0.095, 2, 5) : []),
  ];
}

export function quiver(paint: Paint, count = 7, lit = true): Piece[] {
  return [
    tube(paint.leather, [0, -0.15, 0], [0, 0.12, 0], [0.034, 0.042, 0.045, 0.047], 0.8),
    ...mail([paint.red, paint.deep], () => [0.0475, 0.039], 0.16, { rows: 4, count: 9, size: 0.036, lift: 0.14 }).map((p) => ({ ...p, at: [p.at[0], p.at[1] - 0.1, p.at[2]] as Vec })),
    ...metal(...[-0.14, 0.1].map((y) => ({ ...tube(paint.bronze, [0, y - 0.012, 0], [0, y + 0.012, 0], [0.042, 0.0515, 0.048]), size: [1, 0.024, 0.82] as Vec }))),
    ...Array.from({ length: count }, (_, k) => {
      const a = k * 2.4;
      const r = 0.027 * Math.sqrt(k / count);
      const at: Vec = [sin(a) * r, 0.09, cos(a) * r * 0.8];
      const tall = 0.1 + 0.022 * sin(k * 2.7);
      return [limb('#6b4a34', at, plus(at, [sin(a) * 0.012, tall, cos(a) * 0.01]), 0.0062), ...[0, 1, 2].map((n) => plate(n ? paint.red : paint.cream, [[-0.5, 0.5], [0.5, 0.2], [0.5, -0.5], [-0.5, -0.34]], plus(at, [sin(a) * 0.012 + sin(n * 2.1) * 0.0085, tall - 0.012, cos(a) * 0.01 + cos(n * 2.1) * 0.0085]), [0.0165, 0.052, 0.003], [0, n * 2.1 - PI / 2, 0]))];
    }).flat(),
    ...(lit ? glow(bead(paint.ember, [0, 0.112, 0], [0.076, 0.012, 0.06])) : []),
  ];
}

export function crossbow(paint: Paint): Piece[] {
  const limbs = horn(paint.iron, paint.edge, [[0.02, 0.33, 0], [0.11, 0.35, 0], [0.2, 0.31, 0], [0.265, 0.23, 0]], 0.0185, 5);
  return [
    slab('#4a3026', [0, 0.1, 0], [0.036, 0.46, 0.05]),
    slab('#5d3d2e', [0, -0.12, -0.014], [0.034, 0.12, 0.078], [0.2, 0, 0]),
    ...metal(slab(paint.bronze, [0, 0.12, 0.024], [0.028, 0.4, 0.01]), ...[0.0, 0.16, 0.3].map((y) => slab(paint.bronze, [0, y, 0], [0.046, 0.022, 0.06])), tube(paint.bronze, [0, 0.02, -0.05], [0, 0.07, -0.028], [0.003, 0.005, 0.005]), bead(paint.brass, [0, 0.034, 0.03], [0.03, 0.03, 0.024])),
    ...limbs.map((p) => ({ ...p, metal: true })),
    ...mirrored(limbs).map((p) => ({ ...p, metal: true })),
    ...both([limb('#e9dfc8', [0.262, 0.234, 0], [0.006, 0.045, 0.03], 0.0048), spike(paint.brass, [0.12, 0.35, 0], [0.13, 0.41, 0.0], 0.0125), fang(paint.bone, [0.265, 0.236, 0], [0.292, 0.18, 0], 0.017)]),
    ...set(drake(boneDrake(paint), { open: 0.5, hollow: true, horns: 0.6 }), [0, 0.335, -0.012], [PI / 2, PI, 0], 0.95),
    ...set(emberArrow(paint, 0.36), [0, 0.06, 0.034]),
  ];
}

export function smithHammer(paint: Paint): Piece[] {
  return [
    ...haft('#6a452e', -0.1, 0.24, 0.0125, 3),
    ...wrapped(paint.strap, -0.07, 0.03, 0.0128),
    ...metal(slab(paint.iron, [0, 0.255, 0], [0.088, 0.064, 0.064]), slab(paint.edge, [0.058, 0.255, 0], [0.036, 0.076, 0.076]), { form: 'blade', color: paint.edge, at: [-0.074, 0.255, 0], size: [0.056, 0.07, 0.05], turn: [0, 0, PI / 2], taper: 0.3 }, slab(paint.bronze, [0, 0.255, 0], [0.036, 0.072, 0.072]), bead(paint.brass, [0, 0.294, 0], [0.024, 0.014, 0.024])),
  ];
}

export function tongs(paint: Paint): Piece[] {
  return [
    ...both(cord(paint.iron, [[0.018, -0.1, 0], [0.02, 0.0, 0], [-0.004, 0.08, 0], [-0.03, 0.12, 0], [-0.012, 0.18, 0]], () => 0.0068, 4)).map((p) => ({ ...p, metal: true })),
    { ...drum(paint.brass, [0, 0.073, 0], [0.026, 0.024, 0.026], 1, [PI / 2, 0, 0]), metal: true },
    ...glow(slab(paint.ember, [0, 0.22, 0], [0.034, 0.13, 0.03]), slab(paint.heat, [0, 0.25, 0], [0.037, 0.06, 0.033])),
  ];
}

export function feller(paint: Paint, wood = '#6f4a30'): Piece[] {
  const bit: Outline = [[-0.5, 0.2], [0.0, 0.3], [0.34, 0.5], [0.46, 0.3], [0.5, 0], [0.46, -0.3], [0.34, -0.56], [0.0, -0.3], [-0.5, -0.2]];
  return [
    ...haft(wood, -0.3, 0.36, 0.0142, 5),
    ...wrapped(paint.strap, -0.26, -0.13, 0.0142),
    ...metal(plate('#c8c2c0', bit, [0.066, 0.32, 0], [0.156, 0.166, 0.006]), plate(paint.edge, bit, [0.054, 0.32, 0], [0.13, 0.138, 0.024]), slab(paint.iron, [0, 0.32, 0], [0.05, 0.076, 0.046]), slab(paint.iron, [-0.042, 0.32, 0], [0.05, 0.056, 0.04]), tube(paint.bronze, [0, 0.262, 0], [0, 0.284, 0], [0.0165, 0.0225, 0.018])),
    ...[1, -1].flatMap((s) => crest(paint.brass, paint.ember, [0.05, 0.322, s * 0.0145], 0.046, [0, s > 0 ? 0 : PI, 0])),
  ];
}

export function pick(paint: Paint, foot = -0.3): Piece[] {
  return [
    ...haft('#6a452e', foot, 0.36, 0.0145, 5),
    ...wrapped(paint.strap, -0.24, -0.1, 0.0145),
    ...horn(paint.iron, '#cfc8c6', [[0.01, 0.34, 0], [0.09, 0.345, 0], [0.17, 0.31, 0], [0.235, 0.24, 0]], 0.0215, 4).map((p) => ({ ...p, metal: true })),
    ...horn(paint.iron, '#cfc8c6', [[-0.01, 0.34, 0], [-0.08, 0.35, 0], [-0.15, 0.33, 0], [-0.205, 0.275, 0]], 0.0215, 4).map((p) => ({ ...p, metal: true })),
    ...metal(slab(paint.iron, [0, 0.34, 0], [0.056, 0.066, 0.052]), slab(paint.bronze, [0, 0.34, 0], [0.026, 0.074, 0.06]), tube(paint.bronze, [0, 0.285, 0], [0, 0.31, 0], [0.0165, 0.0235, 0.019])),
  ];
}

export function lantern(paint: Paint): Piece[] {
  return [
    ...metal(ring(paint.bronze, [0, 0, 0], [0.05, 0.05, 0.009]), tube(paint.iron, [0, -0.05, 0], [0, -0.018, 0], [0.036, 0.03, 0.01]), tube(paint.iron, [0, -0.155, 0], [0, -0.135, 0], [0.034, 0.04, 0.038]), ...around(6, (a) => tube(paint.bronze, [sin(a) * 0.036, -0.14, cos(a) * 0.036], [sin(a) * 0.033, -0.046, cos(a) * 0.033], [0.0042, 0.0042]))),
    ...glow(tube(paint.heat, [0, -0.138, 0], [0, -0.05, 0], [0.02, 0.028, 0.027, 0.016])),
  ];
}

export function crook(paint: Paint): Piece[] {
  return [
    ...haft('#6a452e', -0.72, 0.32, 0.0138, 7),
    ...cord('#6a452e', [[0, 0.31, 0], [0, 0.39, 0], [0.035, 0.455, 0], [0.095, 0.45, 0], [0.115, 0.39, 0], [0.082, 0.35, 0]], taper(0.0138, 0.0095), 5),
    ...metal(...[0.0, 0.3].map((y) => tube(paint.bronze, [0, y - 0.011, 0], [0, y + 0.011, 0], [0.0155, 0.0215, 0.0155])), spike(paint.brass, [0.082, 0.352, 0], [0.066, 0.335, 0], 0.0095)),
    ...wrapped(paint.red, 0.03, 0.12, 0.0138),
    ...cord(paint.strap, [[0.1, 0.44, 0], [0.105, 0.36, 0.005], [0.1, 0.31, 0]], () => 0.003, 2),
    ...metal(tube(paint.brass, [0.1, 0.27, 0], [0.1, 0.312, 0], [0.024, 0.02, 0.0165, 0.006]), bead(paint.bronze, [0.1, 0.266, 0], [0.013, 0.013, 0.013])),
    ...[0, 1, 2].map((k) => lock(k % 2 ? paint.cream : paint.red, [0, 0.285, 0.012], [(k - 1) * 0.024, 0.2, 0.02], 0.014)),
  ];
}

export function fork(paint: Paint): Piece[] {
  return [
    ...haft('#77512f', -0.66, 0.36, 0.0132, 6),
    ...metal(tube(paint.bronze, [0, 0.32, 0], [0, 0.4, 0], [0.0145, 0.021, 0.0175]), ...both(cord(paint.edge, [[0, 0.395, 0], [0.05, 0.405, 0], [0.068, 0.46, 0.006], [0.062, 0.6, 0.018]], (t) => 0.0088 * (1 - t * 0.72), 5)), ...cord(paint.edge, [[0, 0.39, 0], [0, 0.48, 0.006], [0, 0.62, 0.018]], (t) => 0.0088 * (1 - t * 0.72), 5)),
    ...wrapped(paint.strap, -0.05, 0.05, 0.0134),
  ];
}

export const shardStaff = (paint: Paint): Piece[] => [
  ...cord('#5a3d2c', [[0.006, -0.7, 0], [-0.008, -0.4, 0.004], [0.008, -0.05, -0.004], [0, 0.32, 0]], (t) => 0.0145 + 0.0035 * sin(t * 9) ** 2, 6),
  ...metal(tube(paint.bronze, [0, 0.27, 0], [0, 0.31, 0], [0.016, 0.027, 0.02])),
  ...set(drake(boneDrake(paint), { open: 0.4, hollow: true, horns: 1.2 }), [0, 0.35, 0], [0.1, 0, 0], 1.15),
];
