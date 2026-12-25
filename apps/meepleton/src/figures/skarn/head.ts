import { mix, shade } from '../../avatars/dye.ts';
import { bead, drum, mirror, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { antler, BONE, bell, bend, DAGS, DARK, IRON, LEATHER, orb, level, patch, PARCHMENT, RUST, skirt, smooth, shift, wire } from './parts.ts';

const { sin, cos, PI } = Math;

export type Nose = 'hook' | 'long' | 'snub' | 'bent';
export type Mouth = 'grin' | 'smirk' | 'shout' | 'purse';
export type Face = { skin: string; eyes?: string; nose?: Nose; mouth?: Mouth; ears?: number; droop?: number; brow?: number; brows?: string; warts?: boolean; old?: boolean; lashes?: boolean; hoops?: string; slim?: number };

const EAR: Outline = [[0.18, -0.5], [0.4, -0.34], [0.5, -0.08], [0.42, 0.12], [0.3, 0.2], [0.27, 0.3], [0.08, 0.5], [-0.06, 0.3], [-0.2, 0.08], [-0.36, -0.06], [-0.44, -0.26], [-0.3, -0.45]];
const EAR_WELL: Outline = [[0.1, -0.46], [0.3, -0.3], [0.38, -0.06], [0.22, 0.14], [0.06, 0.44], [-0.08, 0.1], [-0.22, -0.1], [-0.26, -0.3]];

const NOSES: Record<Nose, { path: readonly Vec[]; radii: readonly number[] }> = {
  hook: { path: [[0, 0.03, 0.074], [0, 0.026, 0.112], [0, 0.004, 0.146], [0, -0.034, 0.158]], radii: [0.013, 0.019, 0.0185, 0.017, 0.008] },
  long: { path: [[0, 0.026, 0.074], [0, 0.018, 0.12], [0, 0.006, 0.168], [0, 0.004, 0.2]], radii: [0.013, 0.02, 0.018, 0.019, 0.008] },
  snub: { path: [[0, 0.022, 0.078], [0, 0.006, 0.108], [0, -0.002, 0.13], [0, 0.008, 0.142]], radii: [0.011, 0.016, 0.02, 0.012] },
  bent: { path: [[0, 0.03, 0.074], [0.008, 0.028, 0.112], [-0.008, 0.002, 0.142], [0.004, -0.02, 0.17]], radii: [0.013, 0.022, 0.016, 0.019, 0.007] },
};

function nose(skin: string, kind: Nose): Piece[] {
  const { path, radii } = NOSES[kind];
  const tip = path[path.length - 1];
  const warm = mix(skin, '#a3553f', 0.32);
  const route = smooth(path, 5);
  const split = Math.floor(route.length * 0.62);
  return [
    ...bend(skin, route.slice(0, split + 1), radii.slice(0, 3), 1),
    ...bend(mix(skin, warm, 0.6), route.slice(split), [radii[2], level(radii, 0.85), radii[radii.length - 1]], 1),
    orb(warm, [tip[0], tip[1] + 0.003, tip[2] - 0.004], [0.026, 0.026, 0.028]),
    ...pair(orb(skin, [0.0155, -0.006, 0.098], [0.02, 0.02, 0.03]), bead(DARK, [0.0135, -0.016, 0.105], [0.01, 0.008, 0.013])),
  ];
}

function eyes({ skin, eyes: iris = '#c98a00', brow = 0.3, brows, lashes, old }: Face): Piece[] {
  const lid = shade(skin, 1.08);
  const deep = mix(shade(skin, 0.5), '#3a2030', 0.4);
  return [
    ...pair(orb(deep, [0.033, 0.015, 0.062], [0.05, 0.036, 0.036], [0, 0.4, 0.1])),
    ...pair(orb('#e3cf7a', [0.032, 0.014, 0.0745], [0.034, 0.025, 0.022], [0, 0.35, 0])),
    ...glow(...pair(orb(iris, [0.0295, 0.0135, 0.0835], [0.017, 0.017, 0.009], [0, 0.3, 0]))),
    ...pair(orb('#17120f', [0.0285, 0.0135, 0.0868], [0.0055, 0.0125, 0.006], [0, 0.3, 0])),
    ...pair(orb(lid, [0.034, 0.0265, 0.0725], [0.046, 0.018, 0.032], [0.2, 0.35, brow * 0.7])),
    ...pair(...bend(shade(skin, 0.92), [[0.012, 0.002, 0.083], [0.032, -0.004, 0.083], [0.055, 0.006, 0.066]], [0.003, 0.0055, 0.003], 3)),
    ...pair(...bend(lid, [[0.008, 0.03 - brow * 0.016, 0.089], [0.036, 0.037 + brow * 0.02, 0.083], [0.07, 0.033 + brow * 0.05, 0.05]], [0.0105, 0.0135, 0.006], 4)),
    ...(brows ? pair(...[0, 1, 2, 3, 4, 5].map((k) => tuftOf(brows, [0.014 + k * 0.0105, 0.041 - brow * 0.012 + k * 0.0035, 0.094 - k * k * 0.0011], 0.024 + (k % 2) * 0.008, [0.5, 0, -0.75 - k * 0.12]))) : []),
    ...(lashes ? pair(...[0, 1, 2].map((k) => blade('#241a1c', [0.047 + k * 0.006, 0.02 + k * 0.001, 0.078 - k * 0.006], [0.004, 0.017, 0.003], [0.9, 0.2, -0.8 - k * 0.25], 0.3))) : []),
    ...(old ? pair(...bend(shade(skin, 0.86), [[0.018, -0.006, 0.083], [0.036, -0.012, 0.079], [0.056, -0.004, 0.062]], [0.002, 0.004, 0.002], 3)) : []),
  ];
}

const tuftOf = (color: string, at: Vec, long: number, turn: Vec): Piece => set([{ form: 'blade', color, at: [0, long / 2, 0], size: [0.009, long, 0.007], taper: 0.35 }], at, turn)[0];

const MOUTHS: Record<Mouth, { top: readonly Vec[]; low: readonly Vec[]; teeth: number; drop: number }> = {
  grin: { top: [[-0.054, -0.014, 0.058], [-0.032, -0.031, 0.081], [0, -0.0375, 0.0905], [0.032, -0.031, 0.081], [0.054, -0.014, 0.058]], low: [[-0.05, -0.022, 0.058], [-0.03, -0.05, 0.078], [0, -0.0605, 0.088], [0.03, -0.05, 0.078], [0.05, -0.022, 0.058]], teeth: 9, drop: 0.011 },
  smirk: { top: [[-0.04, -0.04, 0.073], [-0.02, -0.041, 0.085], [0, -0.0395, 0.0905], [0.032, -0.029, 0.081], [0.056, -0.006, 0.054]], low: [[-0.038, -0.046, 0.073], [-0.02, -0.049, 0.084], [0, -0.052, 0.089], [0.032, -0.046, 0.079], [0.054, -0.014, 0.054]], teeth: 6, drop: 0.009 },
  shout: { top: [[-0.042, -0.026, 0.069], [-0.026, -0.034, 0.083], [0, -0.036, 0.0905], [0.026, -0.034, 0.083], [0.042, -0.026, 0.069]], low: [[-0.038, -0.044, 0.066], [-0.026, -0.072, 0.074], [0, -0.0825, 0.082], [0.026, -0.072, 0.074], [0.038, -0.044, 0.066]], teeth: 7, drop: 0.013 },
  purse: { top: [[-0.034, -0.045, 0.077], [-0.016, -0.041, 0.087], [0, -0.0425, 0.0905], [0.016, -0.041, 0.087], [0.034, -0.045, 0.077]], low: [[-0.032, -0.05, 0.077], [-0.016, -0.05, 0.086], [0, -0.051, 0.09], [0.016, -0.05, 0.086], [0.032, -0.05, 0.077]], teeth: 0, drop: 0 },
};

function mouth(skin: string, kind: Mouth): Piece[] {
  const { top, low, teeth, drop } = MOUTHS[kind];
  const upper = smooth(top, 4);
  const lower = smooth(low, 4);
  const lip = mix(shade(skin, 0.82), '#8a4a3e', 0.28);
  const gap = upper.slice(1, -1).map((a, k): Piece => {
    const b = lower[k + 1];
    return orb(k % 2 ? '#3a1719' : '#331416', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - 0.006], [0.017, Math.max(0.006, a[1] - b[1] + 0.004), 0.018]);
  });
  const tooth = (k: number, up: boolean): Piece[] => {
    const t = (k + 0.5) / teeth;
    const [x, y, z] = [0, 1, 2].map((axis) => level((up ? lower : upper).map((p) => p[axis]), t));
    const long = drop * (0.8 + 0.5 * Math.abs(sin(k * 2.3)));
    return [blade(k % 3 === 1 ? '#c9b478' : '#e6dab0', [x, y + (up ? long * 0.4 : -long * 0.45), z + 0.001], [0.0095, long * 1.3, 0.007], [up ? 0 : PI, x * 8, 0], 0.4)];
  };
  return [
    ...gap,
    ...bend(lip, top, [0.003, 0.0052, 0.0055, 0.0052, 0.003], 3),
    ...bend(shade(lip, 1.12), low, [0.003, 0.0058, 0.0066, 0.0058, 0.003], 3),
    ...Array.from({ length: teeth }, (_, k) => tooth(k, false)).flat(),
    ...(teeth ? [...tooth(1, true), ...tooth(teeth - 2, true)] : []),
    ...pair(...bend(shade(skin, 0.95), [[0.03, -0.004, 0.086], [0.053, -0.014, 0.072], [0.061, -0.036, 0.05]], [0.003, 0.0065, 0.002], 3)),
  ];
}

const flip = (p: Piece): Piece => ({ ...mirror(p), shape: p.form === 'plate' ? p.shape?.map(([x, y]): [number, number] => [-x, y]) : p.shape });

export function ear(skin: string, side: number, reach = 1, droop = 0, hoops?: string): Piece[] {
  const wide = 0.082 * (0.8 + reach * 0.2);
  const long = 0.178 * reach;
  const pieces = [
    plate(shade(skin, 0.95), EAR, [0, long / 2, 0], [wide, long, 0.02], undefined, -0.5, 0.9),
    plate(mix(shade(skin, 0.78), '#9c5344', 0.4), EAR_WELL, [0.002, long * 0.47, 0.008], [wide * 0.8, long * 0.84, 0.014], undefined, -0.6, 0.9),
    ...bend(shade(skin, 1.12), [[-0.024, 0.008, 0.012], [-0.031, long * 0.42, 0.009], [-0.008, long * 0.78, 0.008], [0.006, long * 0.98, 0.004]], [0.006, 0.0072, 0.005, 0.002], 4),
    ...bend(shade(skin, 0.9), [[0.004, 0.01, 0.012], [0.007, long * 0.34, 0.008], [0.004, long * 0.62, 0.006]], [0.007, 0.0045, 0.002], 3),
    ...(hoops ? metal(ring(hoops, [0.04, long * 0.36, 0.008], [0.036, 0.036, 0.007], [0, 0.5, 0]), ring(hoops, [0.026, long * 0.66, 0.008], [0.026, 0.026, 0.006], [0, 0.5, 0])) : []),
  ];
  const local = set(pieces, [0, 0, 0], [0, 0, 0]);
  const right = side < 0 ? local.map(flip) : local;
  return set(right, [side * 0.074, 0.012, -0.006], [-0.12, side * 0.42, -side * (1.2 + droop)]);
}

export function face(look: Face): Piece[] {
  const { skin, nose: kind = 'hook', mouth: lips = 'grin', ears = 1, droop = 0, warts, old, hoops, slim = 1 } = look;
  const light = shade(skin, 1.1);
  return [
    orb(skin, [0, 0.026, -0.008], [0.166, 0.152, 0.172]),
    { ...tube(skin, [0, 0.012, 0.012], [0, -0.09, 0.056], [0.066, 0.0735, 0.066 * slim, 0.048 * slim, 0.024], 0.88) },
    orb(light, [0, -0.0855, 0.066], [0.042 * slim, 0.036, 0.042], [0.3, 0, 0]),
    ...pair(orb(light, [0.054 * slim, -0.004, 0.058], [0.048, 0.036, 0.044], [0, 0.5, 0.3])),
    ...pair(orb(skin, [0.052, 0.04, 0.036], [0.064, 0.046, 0.068])),
    ...eyes(look),
    ...nose(skin, kind),
    ...mouth(skin, lips),
    ...ear(skin, 1, ears, droop, hoops),
    ...ear(skin, -1, ears * 0.97, droop - 0.08, hoops && old ? hoops : undefined),
    ...bend(shade(skin, 0.86), [[-0.03, 0.062, 0.076], [0, 0.058, 0.082], [0.032, 0.063, 0.075]], [0.002, 0.0045, 0.002], 2),
    ...(old ? bend(shade(skin, 0.86), [[-0.036, 0.074, 0.066], [0, 0.071, 0.074], [0.036, 0.075, 0.066]], [0.002, 0.004, 0.002], 3) : []),
    ...(warts ? [orb(light, [0.018, -0.079, 0.083], [0.011, 0.011, 0.011]), orb(light, [-0.05, 0.004, 0.077], [0.012, 0.011, 0.01]), orb(light, [0.007, 0.022, 0.13], [0.012, 0.012, 0.012])] : []),
  ];
}

export const faceless = (skin: string, hoops?: string, droop = 0): Piece[] => [orb(shade(skin, 0.8), [0, 0.02, -0.02], [0.16, 0.16, 0.15]), ...ear(skin, 1, 1, droop, hoops), ...ear(skin, -1, 1, droop - 0.06, hoops)];

export type Hood = { cloth: string; trim: string; patches: readonly string[]; peak: readonly Vec[]; fat?: number; charm?: Piece[] };

export function hood({ cloth, trim, patches, peak, fat = 0.09, charm = [] }: Hood): Piece[] {
  const loop = around(18, (a): Vec => [sin(a) * (0.094 - 0.012 * Math.max(0, -cos(a))), 0.012 + cos(a) * 0.106, 0.05 - 0.052 * Math.max(0, -cos(a)) - 0.012 * Math.abs(sin(a))]);
  const rim = [...loop, loop[0], loop[1]];
  const steps = peak.length;
  const sizes = peak.map((_, k) => fat * (1 - (k / (steps - 0.6)) ** 0.8));
  const tip = peak[steps - 1];
  const route = smooth(peak, 4);
  return [
    orb(cloth, [0, 0.022, -0.036], [0.218, 0.224, 0.196]),
    orb(shade(cloth, 0.94), [0, -0.055, -0.048], [0.19, 0.14, 0.15]),
    ...bend(cloth, peak, sizes, 4),
    ...[0.18, 0.34, 0.52, 0.7].flatMap((t, k) => {
      const at = Math.floor(t * (route.length - 1));
      return bend(shade(cloth, 1.12), foldAround(route[at], route[at + 1], level(sizes, t) * 1.02, k), [0.003, 0.007, 0.003], 1);
    }),
    ...bend(shade(cloth, 0.8), rim, [0.017, 0.017], 1),
    ...bend(trim, rim.map(([x, y, z]): Vec => [x * 1.05, (y - 0.012) * 1.05 + 0.012, z - 0.014]), [0.0085, 0.0085], 1),
    ...loop.filter((_, k) => k % 2 === 0).map(([x, y, z]) => slab(PARCHMENT, [x * 1.03, (y - 0.012) * 1.03 + 0.012, z + 0.013], [0.005, 0.02, 0.006], [0.2, 0, -x * 9])),
    ...patches.flatMap((dye, k) => patch(dye, [[0.092, 0.078, -0.03], [-0.09, 0.05, -0.05], [0.03, 0.03, -0.133]][k % 3] as unknown as Vec, [[-0.5, 1.35, 0.1], [-0.35, -1.45, -0.2], [0, PI, 0.15]][k % 3] as unknown as Vec, [0.066, 0.06], PARCHMENT, 0.3)),
    ...charm.length ? set(charm, tip) : [],
  ];
}

function foldAround(at: Vec, next: Vec, radius: number, seed: number): Vec[] {
  const [y, z] = [next[1] - at[1], next[2] - at[2]];
  const pitch = Math.atan2(z, y);
  return Array.from({ length: 7 }, (_, k): Vec => {
    const a = -1.9 + (k / 6) * 3.8 + seed * 1.6;
    const local: Vec = [sin(a) * radius, sin(k * 1.1 + seed) * radius * 0.16, cos(a) * radius];
    return shift(at, [local[0], local[1] * cos(pitch) - local[2] * sin(pitch), local[1] * sin(pitch) + local[2] * cos(pitch)]);
  });
}

export const cowl = (cloth: string, others: readonly string[], y = 0.265, reach = 1): Piece[] => [
  { form: 'turned', color: cloth, at: [0, y - 0.03, 0.004], size: [1.02 * reach, 0.13, 0.86 * reach], shape: [[0.146, -0.5], [0.152, -0.4], [0.135, -0.1], [0.098, 0.25], [0.076, 0.5]] },
  ...skirt(y - 0.062, { colors: [cloth, shade(cloth, 1.12), ...others], outlines: DAGS, count: 15, size: [0.074, 0.084], radius: 0.142 * reach, flat: 0.86, tilt: 0.34 }),
  ...around(7, (a, k) => bend(shade(cloth, k % 2 ? 1.14 : 0.86), [[sin(a) * 0.082, y + 0.03, cos(a) * 0.07], [sin(a + 0.1) * 0.12, y - 0.01, cos(a + 0.1) * 0.102], [sin(a + 0.12) * 0.152, y - 0.075, cos(a + 0.12) * 0.13]], [0.003, 0.008, 0.004], 1)).flat(),
];

export function beastMask(bone = BONE, horns: 'antler' | 'ram' | 'none' = 'antler', size = 1): Piece[] {
  const old = shade(bone, 0.8);
  return set(
    [
      orb(bone, [0, 0.03, 0.02], [0.17, 0.13, 0.17]),
      tube(bone, [0, 0.03, 0.06], [0, -0.075, 0.165], [0.052, 0.058, 0.042, 0.036, 0.022], 0.92),
      ...pair(tube(bone, [0.012, 0.062, 0.088], [0.078, 0.052, 0.05], [0.014, 0.018, 0.01])),
      ...pair(...bend(bone, [[0.07, 0.03, 0.06], [0.068, -0.01, 0.075], [0.04, -0.038, 0.11]], [0.011, 0.012, 0.007], 3)),
      ...pair(orb('#17130f', [0.043, 0.022, 0.083], [0.05, 0.042, 0.04], [0, 0.4, 0.2])),
      ...glow(...pair(orb('#c98a00', [0.044, 0.021, 0.111], [0.03, 0.02, 0.012], [0, 0.35, 0.3]))),
      ...pair(...[0, 1, 2].map((k) => orb('#8a2c1c', [0.028 - k * 0.003, -0.012 - k * 0.016, 0.124 + k * 0.013], [0.03, 0.007, 0.012], [0.6, 0.5, 0.35]))),
      ...bend('#8a2c1c', [[-0.04, 0.066, 0.089], [0, 0.079, 0.093], [0.04, 0.066, 0.089]], [0.003, 0.006, 0.003], 2),
      ...bend('#5d4d33', [[0.05, 0.07, 0.07], [0.04, 0.085, 0.055], [0.052, 0.094, 0.03], [0.03, 0.098, 0.01]], [0.003, 0.0035, 0.003, 0.001], 2),
      ...pair(bead('#17130f', [0.012, -0.058, 0.165], [0.012, 0.024, 0.018], [0.7, 0, 0.2])),
      ...pair(...bend('#5d4d33', [[0.006, 0.06, 0.105], [0.01, 0.075, 0.09], [0.004, 0.094, 0.072]], [0.0015, 0.003, 0.001], 2)),
      ...pair(...[0, 1, 2, 3].map((k) => blade('#efe5c4', [0.036 - k * 0.007, -0.057 - k * 0.011, 0.118 + k * 0.014], [0.011, 0.03 - (k % 2) * 0.008, 0.01], [PI + 0.2, 0, 0], 0.4))),
      ...(horns === 'antler' ? pair(...antler([0.05, 0.082, 0.0], 1, 0.22, old)) : []),
      ...(horns === 'ram' ? pair(...bend(old, [[0.05, 0.07, 0], [0.12, 0.11, -0.03], [0.165, 0.05, -0.05], [0.145, -0.03, -0.01], [0.115, -0.02, 0.05], [0.13, 0.025, 0.07]], [0.03, 0.028, 0.025, 0.019, 0.012, 0.003], 5)) : []),
      ...(horns === 'ram' ? pair(...[0.12, 0.24, 0.36, 0.48].map((t) => ring(shade(old, 0.78), [0.05 + sin(t * 5.2) * 0.1, 0.075 + sin(t * 6) * 0.03, -t * 0.09], [0.066 - t * 0.02, 0.066 - t * 0.02, 0.008], [0.2, 1.2, 0]))) : []),
    ],
    [0, 0, 0],
    [0, 0, 0],
    size,
  );
}

export function birdMask(bone: string, crest: readonly string[], lens = '#4fae1c'): Piece[] {
  return [
    orb(bone, [0, 0.032, 0.012], [0.176, 0.14, 0.18]),
    ...bend(bone, [[0, 0.02, 0.07], [0, 0.006, 0.13], [0, -0.03, 0.19], [0, -0.09, 0.222], [0, -0.13, 0.218]], [0.056, 0.042, 0.03, 0.019, 0.003], 4),
    ...bend(shade(bone, 0.7), [[0, -0.024, 0.07], [0, -0.044, 0.12], [0, -0.078, 0.165], [0, -0.108, 0.182]], [0.038, 0.027, 0.018, 0.004], 3),
    ...pair(...metal(tube('#8b7a4a', [0.05, 0.03, 0.062], [0.064, 0.031, 0.094], [0.029, 0.031, 0.031]), ring('#b39a55', [0.0645, 0.031, 0.095], [0.066, 0.066, 0.013], [0, 0.42, 0])), ...glow(orb(lens, [0.063, 0.031, 0.091], [0.044, 0.044, 0.014], [0, 0.42, 0]))),
    ...pair(orb(DARK, [0.021, -0.006, 0.135], [0.008, 0.011, 0.026], [0.5, 0.2, 0])),
    ...pair(...[0, 1, 2, 3].map((k) => slab('#5d4d33', [0.02 + k * 0.004, -0.022 - k * 0.002, 0.16 - k * 0.018], [0.004, 0.022, 0.005], [0.3, 0.9, 0.2]))),
    ...around(11, (a, k): Piece => set([{ form: 'quill', color: crest[k % crest.length], at: [0, 0.075, 0], size: [0.034, 0.15 + (k % 3) * 0.03, 0.012], sway: 0.6 * sin(k * 2) }], [sin(a) * 0.075, 0.06 + cos(a) * 0.03, -0.012], [-0.75, 0, -a * 0.9])[0], -1.5, 3),
    ...bend(LEATHER, around(15, (a): Vec => [sin(a) * 0.093, 0.028 + cos(a) * 0.004, -0.01 + cos(a) * 0.092]), [0.009, 0.009], 1),
  ];
}

export function bigHelm(color: string, trim: string, at: Vec, turn: Vec, size = 1, plume: readonly string[] = []): Piece[] {
  return set(
    [
      ...metal(
        { form: 'turned', color, at: [0, 0.03, 0], size: [1, 0.2, 1.08], shape: [[0.125, -0.5], [0.122, -0.2], [0.118, 0.12], [0.095, 0.36], [0.045, 0.5]] },
        ring(trim, [0, -0.066, 0], [0.272, 0.292, 0.026], [PI / 2, 0, 0]),
        ring(shade(trim, 0.85), [0, 0.036, 0], [0.25, 0.27, 0.016], [PI / 2, 0, 0]),
        tube(trim, [0, 0.038, 0.13], [0, 0.135, 0.02], [0.01, 0.014, 0.012]),
        tube(trim, [0, 0.135, 0.02], [0, 0.036, -0.134], [0.012, 0.014, 0.01]),
        ...around(12, (a) => bead(shade(trim, 1.2), [sin(a) * 0.13, 0.036, cos(a) * 0.14], [0.013, 0.013, 0.013])),
        ...around(9, (a, k) => bead(k % 2 ? shade(color, 0.7) : RUST, [sin(a * 1.7) * 0.119, 0.02 + sin(k * 2) * 0.05, cos(a * 1.7) * 0.128], [0.03, 0.024, 0.008], [0, a * 1.7, k])),
        tube(trim, [0, 0.125, 0], [0, 0.165, 0], [0.02, 0.013, 0.022]),
      ),
      ...plume.flatMap((dye, k) => bend(dye, [[0, 0.16, 0], [0.02 * (k - 1.5), 0.22 + (k % 3) * 0.02, -0.05], [0.026 * (k - 1.5), 0.2 + (k % 2) * 0.03, -0.12 - (k % 3) * 0.02], [0.034 * (k - 1.5), 0.11 + (k % 4) * 0.012, -0.17]], [0.007, 0.013, 0.01, 0.002], 4)),
    ],
    at,
    turn,
    size,
  );
}

export const pot = (at: Vec, turn: Vec, size: number, color = '#4b4d4e'): Piece[] =>
  set(
    metal(
      { form: 'turned', color, at: [0, 0.02, 0], size: [1, 0.16, 1], shape: [[0.128, -0.5], [0.134, -0.44], [0.124, -0.36], [0.132, 0], [0.112, 0.34], [0.06, 0.5]] },
      ring(shade(color, 1.35), [0, -0.055, 0], [0.284, 0.284, 0.024], [PI / 2, 0, 0]),
      ...pair(ring(shade(color, 1.2), [0.142, -0.005, 0], [0.05, 0.05, 0.016], [0, PI / 2, 0]), bead(shade(color, 1.3), [0.131, 0.018, 0], [0.02, 0.022, 0.03])),
      ...around(3, (a) => tube(color, [sin(a) * 0.06, 0.085, cos(a) * 0.06], [sin(a) * 0.08, 0.13, cos(a) * 0.08], [0.018, 0.013, 0.016])),
      bead(RUST, [0.05, 0.03, 0.115], [0.05, 0.036, 0.02], [0, 0.4, 0.4]),
    ),
    at,
    turn,
    size,
  );

export const bandana = (cloth: string, dots: string): Piece[] => [
  { ...drum(cloth, [0, 0.068, -0.008], [0.182, 0.115, 0.19], 0.62), form: 'turned', shape: [[0.5, -0.5], [0.51, -0.2], [0.48, 0.12], [0.38, 0.36], [0.2, 0.5]] },
  ...bend(shade(cloth, 1.12), around(13, (a): Vec => [sin(a) * 0.09, 0.03 + cos(a) * 0.006, -0.008 + cos(a) * 0.094]).concat([[0, 0.036, 0.086]]), [0.011, 0.011], 2),
  ...around(9, (a, k) => orb(dots, [sin(a) * 0.0895, 0.066 + (k % 2) * 0.02, -0.008 + cos(a) * 0.0935], [0.014, 0.014, 0.009], [0, a, 0])),
  orb(shade(cloth, 1.1), [0, 0.028, -0.108], [0.04, 0.034, 0.034]),
  ...[-1, 1].flatMap((s) => bend(cloth, [[s * 0.008, 0.026, -0.112], [s * 0.034, 0.0, -0.136], [s * 0.046, -0.05, -0.142 - s * 0.01]], [0.009, 0.017, 0.005], 3)),
];

export const goggles = (y: number, z: number, frame: string, lit: string): Piece[] => [
  ...bend(LEATHER, around(15, (a): Vec => [sin(a) * 0.092, y + cos(a) * 0.004, -0.008 + cos(a) * (z + 0.008)]), [0.009, 0.009], 2),
  ...pair(...metal(tube(frame, [0.033, y, z - 0.012], [0.037, y, z + 0.03], [0.027, 0.029, 0.03]), ring(shade(frame, 1.25), [0.037, y, z + 0.03], [0.064, 0.064, 0.014], [0, 0.1, 0])), ...glow(orb(lit, [0.0365, y, z + 0.026], [0.042, 0.042, 0.016], [0, 0.1, 0]))),
  ...metal(tube(frame, [-0.012, y, z + 0.01], [0.012, y, z + 0.01], [0.006, 0.008, 0.006])),
];

export function braid(color: string, points: readonly Vec[], fat: number, tie: string): Piece[] {
  const route = smooth(points, 5);
  const end = route[route.length - 1];
  return [
    ...route.slice(0, -1).flatMap((at, k) => {
      const size = fat * (1 - (k / route.length) * 0.45);
      return [orb(shade(color, k % 2 ? 1.1 : 0.88), [at[0] + (k % 2 ? 0.28 : -0.28) * size, at[1], at[2]], [size, size * 0.95, size * 0.85], [0, 0, k % 2 ? 0.6 : -0.6])];
    }),
    orb(tie, end, [fat * 0.75, fat * 0.5, fat * 0.75]),
    ...around(4, (a) => tuftOf(color, end, fat * 1.4, [PI + sin(a) * 0.3, 0, cos(a) * 0.3])),
  ];
}

export function locks(color: string, count: number, root: (t: number) => Vec, fall: (t: number) => Vec, fat = 0.012): Piece[] {
  return Array.from({ length: count }, (_, k) => {
    const t = k / Math.max(1, count - 1);
    const [from, by] = [root(t), fall(t)];
    const wave = 0.012 * sin(k * 2.7);
    return bend(shade(color, 0.86 + (k % 3) * 0.14), [from, shift(from, [by[0] * 0.4 + wave, by[1] * 0.35, by[2] * 0.7]), shift(from, [by[0] * 0.8 - wave, by[1] * 0.75, by[2] * 1.05]), shift(from, by)], [fat * 0.8, fat, fat * 0.75, fat * 0.12], 1);
  }).flat();
}

export const beard = (color: string, long: number, wide = 0.06): Piece[] => [
  ...locks(color, 11, (t) => [(t - 0.5) * 2 * wide, -0.052 - 0.03 * sin(t * PI), 0.05 + 0.024 * sin(t * PI)], (t) => [-(t - 0.5) * wide * 0.7, -long * (0.55 + 0.45 * sin(t * PI)), 0.03 * sin(t * PI) - 0.01], 0.0145),
  ...locks(shade(color, 1.12), 6, (t) => [(t - 0.5) * wide * 1.1, -0.078, 0.082], (t) => [-(t - 0.5) * wide * 0.4, -long * (0.7 + 0.3 * sin(t * PI)), 0.016], 0.0125),
];

export const moustache = (color: string): Piece[] => pair(...bend(color, [[0.006, -0.028, 0.098], [0.032, -0.03, 0.096], [0.062, -0.056, 0.078], [0.07, -0.085, 0.07]], [0.007, 0.01, 0.007, 0.0015], 4));

export const tipBell = (brass: string): Piece[] => bell([0, -0.035, 0], [0, 0, 0.1], 0.05, brass);
export const chinStrap = (color = LEATHER): Piece[] => pair(...wire(color, [[0.092, 0.03, 0.0], [0.084, -0.04, 0.03], [0.04, -0.09, 0.05], [0, -0.108, 0.055]], 0.011)).concat(metal(bead(IRON, [0.05, -0.08, 0.052], [0.018, 0.018, 0.012])));
export const brimHat = (felt: string, band: string, at: Vec, turn: Vec, wide = 0.34, tall = 0.14): Piece[] =>
  set(
    [
      { form: 'turned', color: felt, at: [0, 0, 0], size: [wide, 0.05, wide * 0.94], shape: [[0.48, -0.36], [0.5, -0.1], [0.46, 0.02], [0.3, -0.1], [0.26, 0.5]] },
      { form: 'turned', color: shade(felt, 1.1), at: [0, tall / 2, -0.006], size: [0.2, tall, 0.2], turn: [-0.1, 0, 0.08], shape: [[0.5, -0.5], [0.47, -0.2], [0.42, 0.14], [0.3, 0.42], [0.16, 0.5]] },
      ...bend(band, around(13, (a): Vec => [sin(a) * 0.1, 0.022, cos(a) * 0.1]).concat([[0, 0.022, 0.1]]), [0.011, 0.011], 1),
      ...around(17, (a, k) => slab(k % 2 ? shade(felt, 1.35) : shade(felt, 1.2), [sin(a) * wide * 0.475, 0.004, cos(a) * wide * 0.446], [0.02, 0.008, 0.008], [0, a, 0.2])),
      ...patch(band, [0.05, tall * 0.6, 0.074], [-0.3, 0.6, 0.1], [0.05, 0.045]),
    ],
    at,
    turn,
  );

export function capHat(color: string, spots: string, at: Vec, turn: Vec, wide = 0.42): Piece[] {
  const rise = (r: number) => 0.155 * Math.sqrt(Math.max(0, 1 - (r / 0.5) ** 2.2));
  const spot = (a: number, r: number, size: number): Piece => orb(spots, [sin(a) * r * wide, rise(r) - 0.004, cos(a) * r * wide], [size, size * 0.42, size], [r * 1.5 * cos(a), 0, -r * 1.5 * sin(a)]);
  return set(
    [
      { form: 'turned', color, at: [0, 0, 0], size: [wide, 0.155, wide], shape: [[0.44, -0.14], [0.5, -0.04], [0.49, 0.18], [0.42, 0.54], [0.3, 0.8], [0.15, 0.95], [0.03, 1]] },
      { form: 'turned', color: '#cdbf92', at: [0, -0.012, 0], size: [wide, 0.02, wide], shape: [[0.2, -0.9], [0.44, 0], [0.45, 0.5]] },
      ...around(22, (a) => slab('#a89a6c', [sin(a) * wide * 0.32, -0.021, cos(a) * wide * 0.32], [0.004, 0.012, wide * 0.24], [0.06, a, 0])),
      ...around(9, (a, k) => spot(a, 0.4, k % 2 ? 0.05 : 0.036)),
      ...around(6, (a, k) => spot(a + 0.3, 0.24, k % 2 ? 0.058 : 0.04)),
      spot(0.4, 0.05, 0.062),
    ],
    at,
    turn,
  );
}

export const spectacles = (frame: string, lens = '#cfdcc0'): Piece[] => [
  ...pair(...metal(ring(frame, [0.033, 0.006, 0.108], [0.058, 0.054, 0.007], [0.05, 0.16, 0]), tube(frame, [0.06, 0.01, 0.1], [0.088, 0.022, 0.01], [0.0028, 0.0028]))),
  ...metal(tube(frame, [-0.008, 0.01, 0.118], [0.008, 0.01, 0.118], [0.003, 0.003])),
  ...pair(slab(lens, [0.046, 0.016, 0.1105], [0.003, 0.016, 0.002], [0, 0.16, -0.6])),
];
