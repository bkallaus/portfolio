import { mix, shade } from '../../avatars/dye.ts';
import { ball, bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { facing, span, sub } from './frame.ts';
import { cord, fluff, flow, knotRing, type Paint, plait, rivets, spiral, strand } from './parts.ts';

const { cos, sin, PI, abs } = Math;

export type Look = { skin: string; hair: string; eyes?: string; old?: boolean; soft?: boolean; frown?: number; smile?: boolean; young?: boolean };

export const SKINS = { fair: '#d9a582', ruddy: '#cf9270', tan: '#b57c56', brown: '#8d5b3e', deep: '#6d4530' };
export const HAIRS = { copper: '#a5532a', ash: '#8f8a80', white: '#d9d6cc', chestnut: '#6b4029', black: '#33292a', straw: '#c39a55' };

function gentleFace({ skin, hair, eyes = '#2f7f80', old = false, frown = 0.006, smile = false, young = false }: Look): Piece[] {
  const warm = mix(skin, '#c4594a', 0.2);
  const lips = mix(skin, '#a8483f', 0.62);
  const big = young ? 1.3 : 1.14;
  const eye = young ? 0.0005 : 0.004;
  return [
    tube(shade(skin, 0.8), [0, -0.115, -0.012], [0, -0.03, -0.006], [0.042, young ? 0.029 : 0.032, 0.036]),
    ball(skin, [0, 0.014, -0.004], [0.107, 0.13, 0.12]),
    ball(skin, [0, -0.03, 0.01], [young ? 0.096 : 0.087, young ? 0.077 : 0.082, 0.099]),
    ...pair(ball(mix(skin, warm, young ? 0.95 : 0.75), [0.0275, young ? -0.0205 : -0.019, 0.0418], [0.034, 0.027, 0.021], [0, 0.5, 0])),
    ...pair(bead(shade(skin, 0.84), [0.0235, eye + 0.001, 0.0502], [0.029 * big, 0.0165 * big, 0.012], [0, 0.3, 0])),
    ...pair(ball('#f2ece0', [0.0235, eye, 0.0533], [0.0198 * big, 0.0125 * big, 0.011], [0, 0.28, 0])),
    ...pair(ball(eyes, [0.0228, eye, 0.0575], [0.0096 * big, 0.0112 * big, 0.0052], [0, 0.22, 0]), bead('#121418', [0.0226, eye, 0.0595], [0.0052 * big, 0.0064 * big, 0.0034], [0, 0.22, 0]), gem('#ffffff', [0.0246, eye + 0.0028, 0.0614], [0.0026, 0.0026, 0.002])),
    ...pair(...strand(shade(hair, 0.4), flow([[0.0118, eye + 0.0035 * big, 0.0562], [0.023, eye + 0.0072 * big, 0.0578], [0.0365, eye + 0.0036, 0.0505]], 2), [0.0012, 0.0021, 0.0016])),
    ...pair(...strand(old ? shade(hair, 0.9) : shade(hair, 0.86), flow([[0.0095, 0.0212 - frown, 0.0585], [0.0225, 0.0242 - frown * 0.3, 0.057], [0.0385, 0.0215, 0.047]], 2), [0.0026, old ? 0.0044 : 0.0033, 0.0014])),
    tube(skin, [0, 0.014, 0.0535], [0, -0.0125, 0.0635], young ? [0.0024, 0.0036, 0.0052] : [0.0042, 0.0052, 0.0068]),
    ball(mix(skin, warm, 0.6), [0, -0.0125, 0.0635], young ? [0.0145, 0.0115, 0.0135] : [0.0155, 0.0125, 0.0165]),
    ...strand(shade(lips, 0.42), flow(smile ? [[-0.0165, -0.0318, 0.0555], [-0.008, -0.0365, 0.0598], [0, -0.0378, 0.0606], [0.008, -0.0365, 0.0598], [0.0165, -0.0318, 0.0555]] : [[-0.0125, -0.0355, 0.0572], [0, -0.0345, 0.0606], [0.0125, -0.0355, 0.0572]], 2), [0.0008, 0.0014, 0.0008]),
    ...pair(tube(lips, [0.0005, -0.0345 + (smile ? -0.0012 : 0.0018), 0.0592], [0.0115, -0.0342 + (smile ? 0.0006 : 0), 0.0567], [0.0024, 0.0028, 0.0008])),
    ball(lips, [0, smile ? -0.0412 : -0.0385, 0.0572], [0.0185, 0.0068, 0.0085]),
    ...pair(bead(warm, [0.0555, 0.001, -0.006], [0.013, 0.031, 0.022], [0, 0.3, 0])),
    ...(old ? pair(tube(shade(skin, 0.74), [0.0165, -0.0155, 0.0572], [0.025, -0.036, 0.051], [0.001, 0.0018, 0.0008]), tube(shade(skin, 0.74), [0.036, 0.002, 0.0485], [0.045, -0.002, 0.039], [0.001, 0.0016, 0.0008]), tube(shade(skin, 0.78), [0.013, -0.0075, 0.0555], [0.032, -0.0085, 0.0515], [0.0008, 0.0016, 0.0008])) : []),
  ];
}

export function face(look: Look): Piece[] {
  return look.soft ? gentleFace(look) : sternFace(look);
}

function sternFace({ skin, hair, eyes = '#2f7f80', old = false, frown = 0.006, smile = false }: Look): Piece[] {
  const warm = mix(skin, '#c4594a', 0.24);
  const dim = shade(skin, 0.78);
  const brow = old ? 0.0085 : 0.0062;
  return [
    tube(dim, [0, -0.115, -0.012], [0, -0.03, -0.006], [0.046, 0.041, 0.04]),
    ball(skin, [0, 0.014, -0.004], [0.11, 0.13, 0.122]),
    ball(skin, [0, -0.036, 0.014], [0.09, 0.066, 0.086]),
    bead(skin, [0, -0.056, 0.041], [0.046, 0.026, 0.03]),
    ...pair(ball(warm, [0.029, -0.013, 0.042], [0.034, 0.028, 0.026])),
    ...pair(bead(dim, [0.0235, 0.007, 0.0515], [0.031, 0.019, 0.016])),
    ...pair(bead('#efe8da', [0.0235, 0.0062, 0.0558], [0.0215, 0.0125, 0.01], [0, 0.25, 0])),
    ...pair(bead(eyes, [0.0225, 0.006, 0.0597], [0.0096, 0.0108, 0.005], [0, 0.2, 0]), bead('#14161a', [0.0222, 0.006, 0.0615], [0.005, 0.0062, 0.0036], [0, 0.2, 0])),
    ...pair(tube(shade(skin, 0.92), [0.0115, 0.0122, 0.0572], [0.0365, 0.011, 0.0502], [0.0022, 0.0046, 0.0026])),
    ...pair(tube(hair, [0.0095, 0.0215 - frown, 0.061], [0.04, 0.0245, 0.0475], [brow * 0.9, brow, brow * 0.5])),
    tube(skin, [0, 0.018, 0.055], [0, -0.0135, 0.0725], [0.0066, 0.0088, 0.0135]),
    bead(warm, [0, -0.0135, 0.0705], [0.0235, 0.0165, 0.019]),
    ...pair(bead(shade(warm, 0.9), [0.0092, -0.0155, 0.064], [0.0125, 0.011, 0.013])),
    ...(smile
      ? [bead('#5c2a28', [0, -0.0345, 0.0535], [0.032, 0.0125, 0.012]), slab('#f1ead9', [0, -0.0325, 0.0592], [0.0215, 0.0042, 0.003]), ...pair(tube(shade(skin, 0.86), [0.015, -0.0345, 0.0555], [0.0195, -0.0275, 0.0515], [0.0014, 0.0022, 0.001]))]
      : [slab('#5c2a28', [0, -0.034, 0.0565], [0.029, 0.0036, 0.006])]),
    bead(mix(skin, '#a8483f', 0.45), [0, smile ? -0.0422 : -0.0392, 0.0548], [0.025, 0.0092, 0.011]),
    ...pair(bead(warm, [0.0565, 0.001, -0.006], [0.015, 0.033, 0.023], [0, 0.3, 0]), bead(dim, [0.0615, 0.001, -0.002], [0.007, 0.02, 0.012], [0, 0.3, 0])),
    ...(old ? pair(tube(dim, [0.017, -0.012, 0.0605], [0.029, -0.037, 0.0475], [0.002, 0.003, 0.0015]), tube(dim, [0.035, 0.003, 0.0505], [0.045, -0.001, 0.041], [0.0015, 0.0022, 0.001])) : []),
  ];
}

export const lock = (color: string, from: Vec, to: Vec, wide: number, front: Vec, sway: number): Piece => ({ form: 'quill', color, at: along(from, to, 0.5), size: [wide, span(sub(to, from)), wide * 0.62], turn: facing(sub(to, from), front), sway: sway * 0.5 });

export function beard(color: string, long: number, wide = 1, tint = 0.14): Piece[] {
  const pale = mix(color, '#f0e3cc', tint);
  const deep = shade(color, 0.72);
  const fall = (a: number, t: number): Vec => {
    const c = cos(a);
    const drop = long * (0.3 + 0.7 * c * c);
    const bulge = sin(Math.min(1, t * 1.35) * PI * 0.62);
    return [sin(a) * (0.05 + 0.014 * bulge * wide - 0.03 * t * t), -0.014 - 0.038 * c - drop * t, 0.058 * c + (0.024 + 0.03 * c) * bulge];
  };
  const locks = [0, 1, 2, 3].flatMap((row) =>
    around(13 - row * 2, (a, k) => {
      const from = (3 - row) * 0.21;
      const lean = a * (1 - from * 0.35);
      return lock([color, deep, color, pale][(k + row) % 4], fall(lean, from), fall(lean * 0.9, Math.min(1.04, from + 0.42 + 0.05 * sin(k * 2.3))), 0.036 - (3 - row) * 0.002, [sin(a), 0.25, cos(a)], (k % 2 ? 0.5 : -0.5) + 0.3 * sin(k + row));
    }, -1.42, 2.84),
  );
  return [tube(deep, fall(0, 0.82), [0, -0.03, 0.02], [0.006, 0.016, 0.027, 0.036]), ...locks];
}

export const whiskers = (color: string, droop = 0.05, wide = 0.04): Piece[] =>
  [0, 1].flatMap((n) => [-1, 1].flatMap((s) => strand(n ? mix(color, '#f0e3cc', 0.16) : color, flow([[s * 0.003, -0.0235 - n * 0.003, 0.068 + n * 0.003], [s * wide * 0.5, -0.03 - n * 0.004, 0.07], [s * wide, -0.03 - droop * 0.45, 0.062], [s * (wide + 0.004 - n * 0.008), -0.03 - droop, 0.066]], 2), [0.006, 0.0095, 0.007, 0.0014])));

export function hair(color: string, long: number, fringe = true): Piece[] {
  const deep = shade(color, 0.74);
  const pale = shade(mix(color, '#f3dfb8', 0.08), 1.18);
  const back = [0, 1].flatMap((row) =>
    around(9 - row, (a, k) => {
      const [x, z] = [sin(a), cos(a)];
      const drop = long * (0.82 + 0.22 * sin(k * 2.1 + row));
      const out = 1 + row * 0.1;
      const paint = [color, deep, pale][(k + row) % 3];
      const [top, ear, end]: Vec[] = [[x * 0.026, 0.084, z * 0.026 - 0.004], [x * 0.066 * out, 0.012, z * 0.07 * out - 0.006], [x * 0.06 + sin(k * 2) * 0.006, -0.03 - drop, z * 0.07 * out - 0.012]];
      return [lock(shade(paint, 0.94), along(top, ear, 0.45), end, 0.042, [x, 0.2, z], sin(k * 1.7) * 0.8), lock(paint, top, along(ear, end, 0.2), 0.04, [x, 0.8, z], sin(k * 2.3) * 0.6)];
    }, PI * 0.42, PI * 1.16).flat(),
  );
  return [ball(deep, [0, 0.022, -0.012], [0.118, 0.126, 0.12]), ...back, ...(fringe ? bangs(color) : [])];
}

export function bangs(color: string): Piece[] {
  const paints = [color, shade(color, 0.74), shade(mix(color, '#f3dfb8', 0.08), 1.18)];
  return [0, 1].flatMap((row) => around(10 - row, (a, k) => lock(paints[(k + row) % 3], [sin(a) * 0.012, 0.085 + row * 0.002, 0.012 * cos(a) - row * 0.018], [sin(a) * 0.064, 0.036 - abs(sin(a)) * 0.022 + row * 0.024, 0.006 + cos(a) * 0.058], 0.032, [sin(a), 0.9, cos(a)], a * 0.5), -1.5, 3));
}

export const plaits = (color: string, silver: string, long: number, thick = 0.028, forward = 0.075): Piece[] =>
  [-1, 1].flatMap((s) => plait(color, [[s * 0.058, -0.018, 0.0], [s * 0.074, -0.07, 0.03], [s * 0.078, -0.11, forward], [s * 0.07, -0.1 - long * 0.6, forward + 0.028], [s * 0.066, -0.1 - long, forward + 0.018]], thick, silver, [0.42, 0.9]));

export const circlet = (p: Paint): Piece[] => [
  ...metal(ring(p.steel, [0, 0.04, -0.002], [0.13, 0.142, 0.014], [PI / 2 - 0.1, 0, 0])),
  ...metal(...around(9, (a) => gem(p.pale, [sin(a) * 0.064, 0.041 - cos(a) * 0.006, cos(a) * 0.069], [0.01, 0.014, 0.01]), -1.4, 2.8)),
  ...glow(gem(p.rune, [0, 0.036, 0.074], [0.016, 0.022, 0.01])),
];

const CHEEK: Outline = [[-0.45, 0.5], [0.5, 0.42], [0.46, 0], [0.24, -0.38], [-0.1, -0.5], [-0.42, -0.24], [-0.5, 0.2]];

const cheeks = (p: Paint): Piece[] =>
  metal(
    ...pair(plate(p.pale, CHEEK, [0.0555, -0.022, 0.026], [0.062, 0.084, 0.011], [0.02, 1.08, 0.04], 0.6, 0.5)),
    ...pair(plate(p.steel, CHEEK, [0.059, -0.021, 0.029], [0.044, 0.062, 0.011], [0.02, 1.08, 0.04], 0.6, 0.5)),
  );

export function towerHelm(p: Paint): Piece[] {
  return [
    ...metal(
      { ...tube(p.steel, [0, 0.02, -0.006], [0, 0.1, -0.006], [0.068, 0.07, 0.066, 0.058]), size: [1, 0.08, 1.08] },
      tube(p.steel, [0, -0.05, -0.028], [0, 0.03, -0.02], [0.058, 0.057, 0.06]),
      { ...tube(p.pale, [0, 0.022, -0.004], [0, 0.044, -0.004], [0.073, 0.0755, 0.073]), size: [1, 0.022, 1.08] },
      { ...tube(p.pale, [0, 0.092, -0.006], [0, 0.112, -0.006], [0.062, 0.071, 0.071]), size: [1, 0.02, 1.06] },
      ...around(8, (a) => slab(p.steel, [sin(a) * 0.062, 0.124, -0.006 + cos(a) * 0.065], [0.03, 0.03, 0.018], [0, a, 0])),
      tube(p.iron, [0, 0.105, -0.006], [0, 0.118, -0.006], [0.056, 0.056]),
      tube(p.pale, [0, 0.048, 0.07], [0, -0.012, 0.081], [0.0085, 0.0085, 0.0065]),
      ...pair(tube(p.pale, [0.004, 0.026, 0.0735], [0.052, 0.03, 0.05], [0.0068, 0.0068, 0.005])),
    ),
    ...cheeks(p),
    ...[0, 1, 2, 3, 4].map((k) => slab('#16181c', [sin((k - 2) * 0.62) * 0.067, 0.07, -0.006 + cos((k - 2) * 0.62) * 0.072], [0.009, 0.024, 0.006], [0, (k - 2) * 0.62, 0])),
    ...rivets(p.bronze, around(13, (a) => [sin(a) * 0.075, 0.033, -0.004 + cos(a) * 0.081] as Vec), 0.009),
  ];
}

export function roundHelm(p: Paint, crest: readonly Piece[] = []): Piece[] {
  return [
    ...metal(
      { ...tube(p.steel, [0, 0.022, -0.006], [0, 0.104, -0.008], [0.068, 0.0695, 0.064, 0.05, 0.028, 0.006]), size: [1, 0.082, 1.08] },
      tube(p.steel, [0, -0.05, -0.03], [0, 0.03, -0.02], [0.062, 0.058, 0.06]),
      { ...tube(p.pale, [0, 0.016, -0.004], [0, 0.042, -0.004], [0.072, 0.0755, 0.072]), size: [1, 0.026, 1.08] },
      ...pair(...[0].map(() => tube(p.pale, [0.004, 0.106, -0.008], [0.062, 0.036, 0.014], [0.004, 0.006, 0.005]))),
      ...strand(p.pale, flow([[0, 0.04, 0.072], [0, 0.088, 0.048], [0, 0.108, -0.006], [0, 0.088, -0.062], [0, 0.03, -0.082]], 3), [0.007, 0.0085, 0.007]),
      tube(p.pale, [0, 0.042, 0.071], [0, -0.012, 0.081], [0.0085, 0.0085, 0.0065]),
    ),
    ...knotRing(p.iron, [0, 0.029, -0.004], [0.075, 0.081], 0.013, 12, 0.0036, -PI / 2, PI),
    ...cheeks(p),
    ...crest,
  ];
}

export const mailHood = (p: Paint): Piece[] => [
  { ...tube(p.iron, [0, -0.13, 0.002], [0, -0.03, -0.012], [0.112, 0.094, 0.07, 0.064]), size: [1, 0.1, 0.92], metal: true },
  ...metal(...[0, 1, 2, 3, 4, 5, 6].flatMap((k) => around(26, (n) => {
    const a = n + k * 0.12;
    const r = 0.114 - k * 0.0078;
    return gem(k % 2 ? shade(p.steel, 0.72) : p.steel, [sin(a) * r, -0.13 + k * 0.015, cos(a) * r * 0.92 - k * 0.002], [0.03, 0.025, 0.009], facing([-sin(a) * 0.5, 1, -cos(a) * 0.5], [sin(a), 0.4, cos(a)]));
  }))),
];

export function hood(color: string, trim: string): Piece[] {
  const rim = flow([[0, 0.088, 0.044], [0.05, 0.066, 0.05], [0.069, 0.01, 0.046], [0.057, -0.05, 0.05], [0, -0.085, 0.066], [-0.057, -0.05, 0.05], [-0.069, 0.01, 0.046], [-0.05, 0.066, 0.05], [0, 0.088, 0.044]], 3);
  return [
    ball(color, [0, 0.016, -0.022], [0.148, 0.158, 0.144]),
    tube(shade(color, 0.86), [0, 0.06, -0.05], [0, 0.02, -0.12], [0.05, 0.036, 0.016, 0.004]),
    { ...tube(color, [0, -0.135, -0.006], [0, -0.04, -0.012], [0.128, 0.114, 0.082, 0.068]), size: [1, 0.095, 0.86] },
    ...around(11, (a, k) => tube(k % 2 ? color : shade(color, 0.8), [sin(a) * 0.124, -0.136, cos(a) * 0.106], [sin(a) * 0.066, -0.046, cos(a) * 0.056 - 0.008], [0.016, 0.013, 0.008])),
    ...strand(trim, rim, [0.0095, 0.0095]),
  ];
}

export function kerchief(color: string, trim: string): Piece[] {
  return [
    ball(color, [0, 0.03, -0.014], [0.13, 0.122, 0.136]),
    ...strand(trim, flow([[-0.062, -0.006, 0.006], [-0.052, 0.05, 0.036], [0, 0.068, 0.052], [0.052, 0.05, 0.036], [0.062, -0.006, 0.006]], 3), [0.007, 0.0095, 0.007]),
    ...pair(tube(shade(color, 0.85), [0.02, -0.02, -0.075], [0.045, -0.09, -0.092], [0.02, 0.022, 0.006])),
    bead(shade(color, 0.7), [0, -0.012, -0.08], [0.038, 0.032, 0.026]),
  ];
}

export function reedHat(straw: string, band: string): Piece[] {
  return set(
    [
      tube(shade(straw, 0.7), [0, 0.03, 0], [0, 0.056, 0], [0.142, 0.108, 0.074]),
      tube(shade(straw, 0.9), [0, 0.05, 0], [0, 0.128, 0], [0.073, 0.071, 0.066, 0.05, 0.014]),
      ...around(46, (a, k) => {
        const paint = shade(straw, 0.74 + ((k * 5) % 4) * 0.13);
        const at = (r: number, y: number): Vec => [sin(a) * r, y, cos(a) * r];
        const path = [at(0.158 + (k % 3) * 0.006, 0.024), at(0.072, 0.058), at(0.071, 0.09), at(0.05, 0.12), at(0.006, 0.133)];
        return path.slice(1).map((p, n) => cord(paint, path[n], p, n ? 0.0098 : 0.0165, 0.007, [sin(a), 1, cos(a)]));
      }).flat(),
      ...[0.1, 0.128, 0.15].map((r) => ring(shade(straw, 0.62), [0, 0.082 - r * 0.355, 0], [r * 2.2, r * 2.2, 0.0075], [PI / 2, 0, 0])),
      tube(band, [0, 0.062, 0], [0, 0.082, 0], [0.079, 0.08, 0.077]),
    ],
    [0, 0.0, -0.006],
    [-0.1, 0, 0.03],
  );
}

export function minerHelm(p: Paint, lamp = true): Piece[] {
  return [
    ...metal(
      { ...tube(p.bronze, [0, 0.026, -0.006], [0, 0.102, -0.008], [0.071, 0.07, 0.06, 0.04, 0.008]), size: [1, 0.076, 1.08] },
      { ...tube(shade(p.bronze, 0.76), [0, 0.016, -0.002], [0, 0.034, -0.002], [0.09, 0.082, 0.072]), size: [1, 0.018, 1.12] },
      ...strand(shade(p.bronze, 1.3), flow([[0, 0.036, 0.074], [0, 0.088, 0.046], [0, 0.106, -0.008], [0, 0.086, -0.064], [0, 0.03, -0.084]], 3), [0.008, 0.01, 0.008]),
      ...(lamp ? [drum(p.steel, [0, 0.058, 0.074], [0.04, 0.026, 0.04], 1.1, [PI / 2, 0, 0]), ring(p.pale, [0, 0.058, 0.088], [0.046, 0.046, 0.01])] : []),
    ),
    ...(lamp ? glow(bead(p.rune, [0, 0.058, 0.088], [0.03, 0.03, 0.014])) : []),
    ...rivets(p.pale, around(12, (a) => [sin(a) * 0.084, 0.027, cos(a) * 0.093] as Vec), 0.009),
    ...pair(tube(p.strap, [0.062, 0.02, 0.008], [0.045, -0.05, 0.026], [0.004, 0.005, 0.004])),
  ];
}

export function kettleHelm(p: Paint, crest: readonly Piece[] = []): Piece[] {
  return [
    ...metal(
      { ...tube(p.steel, [0, 0.03, -0.006], [0, 0.118, -0.008], [0.069, 0.07, 0.066, 0.055, 0.036, 0.01]), size: [1, 0.088, 1.08] },
      { ...tube(p.steel, [0, 0.024, -0.002], [0, 0.05, -0.004], [0.1, 0.088, 0.075, 0.07]), size: [1, 0.026, 1.06] },
      ring(p.pale, [0, 0.026, -0.002], [0.208, 0.22, 0.013], [PI / 2, 0, 0]),
      ...around(6, (a) => tube(p.pale, [sin(a) * 0.071, 0.042, cos(a) * 0.077 - 0.005], [sin(a) * 0.03, 0.112, cos(a) * 0.032 - 0.008], [0.006, 0.0075, 0.005])),
      drum(p.pale, [0, 0.122, -0.008], [0.036, 0.014, 0.036]),
    ),
    ...knotRing(p.iron, [0, 0.057, -0.005], [0.074, 0.079], 0.014, 22, 0.0038),
    ...rivets(p.bronze, around(16, (a) => [sin(a) * 0.092, 0.036, cos(a) * 0.097] as Vec), 0.01),
    ...pair(...strand(p.strap, [[0.064, 0.02, 0.01], [0.056, -0.03, 0.024], [0.03, -0.066, 0.036]], [0.005, 0.005])),
    ...crest,
  ];
}

export const finCrest = (p: Paint): Piece[] =>
  Array.from({ length: 9 }, (_, k) => {
    const a = -0.5 + k * 0.32;
    const root: Vec = [0, 0.026 + Math.cos(a) * 0.078, -0.004 - Math.sin(a) * 0.082];
    return [lock(k % 2 ? p.bright : p.cloth, root, [0, root[1] + Math.cos(a + 0.35) * 0.07, root[2] - Math.sin(a + 0.35) * 0.07], 0.036, [1, 0, 0], 0.4), cord(p.pale, root, [0, root[1] + Math.cos(a + 0.35) * 0.066, root[2] - Math.sin(a + 0.35) * 0.066], 0.005, 0.005, [1, 0, 0])];
  }).flat();

export function flatCap(color: string, band: string): Piece[] {
  return [
    { ...tube(shade(band, 1), [0, 0.03, -0.004], [0, 0.052, -0.004], [0.068, 0.069, 0.066]), size: [1, 0.022, 1.08] },
    { ...tube(color, [0, 0.046, -0.01], [0, 0.092, -0.02], [0.064, 0.088, 0.086, 0.062, 0.012]), size: [1, 0.05, 1.05] },
    ...around(12, (a) => tube(shade(color, 0.78), [sin(a) * 0.084, 0.07, cos(a) * 0.088 - 0.014], [sin(a) * 0.016, 0.092, cos(a) * 0.016 - 0.02], [0.003, 0.005, 0.003])),
    bead(shade(color, 0.7), [0, 0.095, -0.02], [0.02, 0.014, 0.02]),
  ];
}

export function furCap(color: string, fur: string): Piece[] {
  return [
    { ...tube(color, [0, 0.03, -0.006], [0, 0.112, -0.016], [0.066, 0.068, 0.058, 0.038, 0.008]), size: [1, 0.084, 1.06] },
    { ...tube(shade(fur, 0.7), [0, 0.018, -0.005], [0, 0.056, -0.005], [0.068, 0.075, 0.074, 0.066]), size: [1, 0.038, 1.06] },
    ...[0, 1, 2].flatMap((row) => around(22, (a, k) => fluff(fur, [sin(a) * 0.07, 0.05 - row * 0.012, cos(a) * 0.074 - 0.005], [sin(a), -0.5, cos(a)], 0.026, k + row, 3)).flat()),
    ...pair(bead(shade(fur, 0.7), [0.061, -0.006, -0.012], [0.02, 0.058, 0.044]), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => fluff(fur, [0.067, 0.014 - Math.floor(k / 2) * 0.014, -0.026 + (k % 2) * 0.026], [1, -1, 0.1], 0.024, k, 3))),
  ];
}

export const heronWings = (p: Paint, spread = 0.6): Piece[] =>
  [-1, 1].flatMap((s) => [
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => lock([p.pale, '#aebcc4', '#5f7280'][k % 3], [s * 0.066, 0.036 - k * 0.004, -0.004 - k * 0.006], [s * (0.08 + spread * (0.03 + k * 0.012)), 0.036 + 0.135 - k * 0.0135, -0.05 - k * 0.013], 0.024, [s, 0.1, 0.35], s * 0.5)),
    ...metal(drum(p.pale, [s * 0.069, 0.032, -0.006], [0.044, 0.014, 0.044], 0.9, [0, 0, PI / 2]), gem(p.bronze, [s * 0.078, 0.032, -0.006], [0.012, 0.018, 0.018])),
  ]);

export const temple = (p: Paint): Piece[] => glow(...spiral(p.rune, [0, 0.05, 0.062], 0.024, [-0.25, 0, 0], 1, 0.12));
