import { mix, shade } from '../../avatars/dye.ts';
import { ball, bead, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { drake, type Hide } from './drakes.ts';
import { band, both, cord, crest, fang, horn, lock, mail, minus, oval, type Paint, plus, rivets, spike, taper, trail, unit } from './parts.ts';

const { sin, cos, PI } = Math;

export type Mood = 'grim' | 'fierce' | 'calm' | 'merry' | 'shout' | 'glee';
export type Look = { skin: string; hair: string; mood?: Mood; iris?: string; jaw?: number; old?: boolean; scar?: boolean; soot?: boolean; stripe?: string; lips?: string; patch?: string; young?: boolean };

const BROWS: Record<Mood, readonly [number, number, number]> = { grim: [0.0125, 0.019, 0.017], fierce: [0.0095, 0.0215, 0.02], calm: [0.0165, 0.021, 0.015], merry: [0.0185, 0.0255, 0.018], shout: [0.0105, 0.0235, 0.022], glee: [0.0235, 0.0295, 0.021] };
const SMILES: Record<Mood, number> = { grim: -0.0035, fierce: -0.004, calm: 0.001, merry: 0.0075, shout: 0, glee: 0 };

function mouth(mood: Mood, lips: string): Piece[] {
  if (mood === 'shout')
    return [
      bead('#3b1213', [0, -0.043, 0.05], [0.03, 0.024, 0.016]),
      slab('#efe6d2', [0, -0.0345, 0.0565], [0.021, 0.0055, 0.005]),
      slab('#e4d8c0', [0, -0.052, 0.0555], [0.016, 0.0045, 0.005]),
      bead('#a8443a', [0, -0.047, 0.0555], [0.016, 0.007, 0.008]),
    ];
  if (mood === 'glee')
    return [
      plate('#4a1716', [[-0.5, 0.42], [0, 0.3], [0.5, 0.42], [0.36, -0.2], [0, -0.5], [-0.36, -0.2]], [0, -0.0395, 0.0545], [0.046, 0.025, 0.007], undefined, 0.8, 1.2),
      plate('#f6efe0', [[-0.5, 0.5], [0, 0.2], [0.5, 0.5], [0.4, -0.3], [0, -0.5], [-0.4, -0.3]], [0, -0.0335, 0.0585], [0.036, 0.0095, 0.005], undefined, 0.6, 1.2),
      bead('#b5524a', [0, -0.0465, 0.0565], [0.019, 0.007, 0.007]),
      ...both(cord(lips, [[0, -0.0535, 0.0565], [0.013, -0.0485, 0.0545], [0.0245, -0.0275, 0.0455]], () => 0.0025, 2)),
    ];
  const up = SMILES[mood];
  const path: Vec[] = [[-0.021, -0.0395 + up, 0.0465], [-0.011, -0.0405 + up * 0.2, 0.0545], [0, -0.041, 0.0575], [0.011, -0.0405 + up * 0.2, 0.0545], [0.021, -0.0395 + up, 0.0465]];
  return [
    ...cord(shade(lips, 0.36), path, () => 0.0021, 2),
    ...cord(lips, path.slice(1, 4).map((p) => plus(p, [0, 0.0032, 0.0002])), () => 0.0032, 2),
    ...cord(shade(lips, 1.08), path.slice(1, 4).map((p) => plus(p, [0, -0.0042, -0.0004])), () => 0.0038, 2),
  ];
}

export function face(look: Look): Piece[] {
  const { skin, hair, mood = 'grim', iris = '#5b3a1e', jaw = 1, old = false, scar = false, soot = false, stripe, lips = mix(skin, '#8e3b34', 0.45), patch, young = false } = look;
  const warm = mix(skin, '#b05a44', 0.12);
  const dim = shade(skin, 0.8);
  const [inner, middle, outer] = BROWS[mood];
  const wide = young ? 1.32 : 1;
  const eye = set([
    bead(shade(skin, 0.5), [0.0205, 0.002, 0.0475], [0.028, 0.0175, 0.016]),
    bead('#f3ebdd', [0.0205, 0.0012, 0.0522], [0.021, mood === 'shout' ? 0.0135 : 0.0118, 0.0095]),
    bead(iris, [0.0194, 0.0012, 0.0567], [0.0098, 0.0104, 0.0042]),
    bead('#100b0c', [0.0194, 0.0012, 0.0581], [0.005, 0.0056, 0.003]),
    tube(dim, [0.0095, 0.0055, 0.0548], [0.0325, 0.0045, 0.0475], [0.0026, 0.0042, 0.0028]),
    tube(skin, [0.0105, -0.0065, 0.0535], [0.0315, -0.0045, 0.0465], [0.0024, 0.0034, 0.0024]),
  ], [0.0205 * (1 - wide), 0.002 * (1 - wide), 0.0515 * (1 - wide)], [0, 0, 0], wide);
  const nose = [
    tube(skin, [0, 0.013, 0.053], [0, -0.018, 0.0675], [0.0055, 0.0066, 0.0088, 0.0074]),
    bead(warm, [0, -0.0172, 0.0665], [0.0155, 0.0135, 0.014]),
    ...both([bead(warm, [0.0072, -0.0182, 0.0585], [0.0125, 0.0105, 0.015])]),
  ];
  return [
    bead(skin, [0, 0.022, -0.008], [0.104, 0.106, 0.122]),
    bead(skin, [0, -0.014, 0.012], [0.09, 0.112, 0.088]),
    bead(skin, [0, -0.049, 0.018], [0.07 * jaw, 0.048, 0.066]),
    bead(skin, [0, -0.0615, 0.04], [0.032 * jaw, 0.024, 0.026]),
    ...(young ? [bead(skin, [0, -0.017, 0.0135], [0.1, 0.112, 0.0885])] : [bead(skin, [0, 0.0165, 0.041], [0.08, 0.019, 0.029])]),
    ...both([
      bead(warm, [0.027, -0.0165, 0.0335], [0.038, 0.032, 0.022]),
      bead(skin, [0.0525, -0.003, -0.004], [0.014, 0.034, 0.024]),
      bead(dim, [0.0565, -0.002, -0.001], [0.006, 0.018, 0.012]),
      tube(hair, [0.0065, inner, 0.0575], [0.021, middle, 0.0545], [0.0034, 0.0046]),
      tube(hair, [0.02, middle, 0.0548], [0.0375, outer, 0.0405], [0.0046, 0.0036, 0.0018]),
      ...(old ? [tube(dim, [0.012, -0.024, 0.0575], [0.026, -0.042, 0.0445], [0.0018, 0.0026, 0.0016]), tube(dim, [0.036, 0.0, 0.0455], [0.043, -0.006, 0.033], [0.0014, 0.002, 0.0012]), tube(dim, [0.004, 0.034, 0.0525], [0.03, 0.035, 0.041], [0.0014, 0.0022, 0.0014])] : []),
      ...(stripe ? [tube(stripe, [0.012, -0.013, 0.0565], [0.04, -0.0215, 0.0365], [0.0024, 0.005, 0.0034]), tube(stripe, [0.016, -0.024, 0.0545], [0.038, -0.0335, 0.034], [0.002, 0.0042, 0.0026])] : []),
    ]),
    ...eye,
    ...both(eye).slice(eye.length).filter(() => !patch),
    ...(patch ? [plate(patch, [[-0.5, 0.4], [0.5, 0.5], [0.42, -0.2], [0, -0.5], [-0.42, -0.2]], [-0.0205, 0.001, 0.0555], [0.033, 0.028, 0.006], [0, -0.35, 0], 0.8), tube(patch, [0.044, 0.044, 0.034], [-0.05, 0.004, 0.028], [0.0026, 0.0026, 0.0026])] : []),
    ...(young ? set(nose, [0, -0.007, 0.0175], [0, 0, 0], 0.68) : nose),
    ...(young ? both([bead(mix(skin, '#c8523f', 0.4), [0.031, -0.02, 0.0405], [0.021, 0.015, 0.012])]) : []),
    ...mouth(mood, lips),
    ...(scar ? cord('#d9998a', [[0.03, 0.036, 0.0465], [0.0265, 0.016, 0.0572], [0.0285, -0.012, 0.053], [0.022, -0.032, 0.0515]], () => 0.0021, 3) : []),
    ...(soot ? [bead('#2c2425', [0.029, -0.0205, 0.0482], [0.021, 0.0125, 0.008], [0, 0.5, 0.3]), bead('#33292a', [-0.018, 0.038, 0.0482], [0.026, 0.0095, 0.007], [0, -0.3, -0.2])] : []),
  ];
}

export const neckOf = (skin: string, from: Vec, head: Vec): Piece => tube(skin, plus(from, [0, -0.045, 0]), plus(head, [0, -0.025, -0.006]), [0.05, 0.036, 0.034, 0.037]);

export const scalp = (hair: string): Piece[] => [bead(shade(hair, 0.86), [0, 0.0285, -0.0155], [0.116, 0.112, 0.124])];

export function swept(hair: string, long: number, count = 13, wave = 0.008): Piece[] {
  return [
    ...scalp(hair),
    ...Array.from({ length: count }, (_, k) => {
      const x = ((k / (count - 1)) * 2 - 1) * 0.05;
      const drop = long * (0.8 + 0.2 * sin(k * 2.6));
      const flick = wave * sin(k * 2.1);
      return cord(k % 3 ? hair : shade(hair, 1.22), [[x * 0.74, 0.056 - x * x * 6, 0.041], [x * 1.06, 0.0855 - x * x * 9, -0.004], [x * 1.18, 0.05, -0.066], [x * 1.16 + flick, 0.0 - drop * 0.4, -0.08], [x * 1.35 + flick * 2, -0.02 - drop, -0.076 - drop * 0.16]], (t) => 0.0115 * (1 - t * 0.5) * (t > 0.86 ? 0.6 : 1), 3);
    }).flat(),
    ...both([-0.01, 0.014].flatMap((z, k) => cord(k ? hair : shade(hair, 1.12), [[0.044, 0.05, z + 0.012], [0.0585, 0.018, z - 0.008], [0.06, -0.02 - long * 0.3, z - 0.022]], taper(0.0105, 0.004), 3))),
  ];
}

export const tousled = (hair: string, long = 0.045, rows = 4): Piece[] => [
  ...scalp(hair),
  ...Array.from({ length: rows }, (_, row) =>
    around(13 - row * 2, (a, k) => {
      const b = 0.35 + row * 0.36;
      const root: Vec = [sin(a) * 0.05 * cos(b), 0.03 + 0.05 * sin(b), -0.014 + cos(a) * 0.056 * cos(b)];
      if (cos(a) > 0.45 && row === 0) return [];
      const swing = a + 0.5 * sin(k * 3.3 + row);
      return [lock(shade(hair, 0.9 + 0.3 * ((k * 0.618 + row * 0.3) % 1)), root, plus(root, [sin(swing) * long * cos(b), long * (sin(b) * 0.8 - 0.35), cos(swing) * long * cos(b)]), 0.026)];
    }, row * 0.25).flat(),
  ).flat(),
];

export function braid(hair: string, clasp: string, path: readonly Vec[], thick: number): Piece[] {
  const points = trail(path, 6);
  const last = points.length - 1;
  return points.flatMap((p, k) => {
    const next = points[Math.min(last, k + 1)];
    const way = unit(minus(next, points[Math.max(0, k - 1)]));
    const size = thick * (1 - (k / last) * 0.4);
    if (k === last) return [spike(clasp, p, plus(p, way, thick * 2.4), size * 0.62), band(clasp, p, way, size * 0.7, 0.01)];
    const off: Vec = [way[1] * (k % 2 ? 1 : -1) * size * 0.4, -way[0] * (k % 2 ? 1 : -1) * size * 0.4, 0];
    return [tube(k % 2 ? hair : shade(hair, 1.18), plus(plus(p, off), way, -size * 0.75), plus(plus(p, off, -0.4), way, size * 0.75), [size * 0.32, size * 0.62, size * 0.3])];
  });
}

export const mohawk = (hair: string, tall: number, root = shade(hair, 0.6)): Piece[] => [
  bead(root, [0, 0.03, -0.012], [0.09, 0.106, 0.12]),
  ...Array.from({ length: 13 }, (_, k) => {
    const a = -0.75 + (k / 12) * 2.9;
    return [-1, 0, 1].map((side) => {
      const at: Vec = [side * 0.007, 0.024 + cos(a) * 0.05, -0.01 - sin(a) * 0.056];
      const reach = tall * (0.72 + 0.28 * sin(k * 1.7 + side)) * (1 - Math.abs(k - 5) * 0.045);
      return lock(shade(hair, 0.88 + 0.16 * ((k + side + 3) % 3)), at, plus(at, [side * 0.012, cos(a - 0.12) * reach, -sin(a + 0.25) * reach]), 0.02);
    });
  }).flat(),
];

export const bun = (hair: string, pinned: string): Piece[] => [
  bead(hair, [0, 0.082, -0.05], [0.066, 0.058, 0.062]),
  ...around(5, (a) => cord(shade(hair, 1.16), [[sin(a) * 0.028, 0.08 + cos(a) * 0.025, -0.032], [sin(a + 0.8) * 0.03, 0.082 + cos(a + 0.8) * 0.027, -0.054], [sin(a + 1.4) * 0.014, 0.082 + cos(a + 1.4) * 0.014, -0.08]], () => 0.0065, 2)).flat(),
  { ...tube(pinned, [-0.055, 0.098, -0.056], [0.055, 0.072, -0.05], [0.002, 0.0045, 0.0045, 0.002]) },
];

export function beard(hair: string, long: number, wide = 1): Piece[] {
  return [
    ...[0, 1].flatMap((row) =>
      around(13 - row * 4, (a, k) => {
        const root: Vec = [sin(a) * 0.043 * wide, -0.034 - 0.024 * cos(a) - row * 0.006, 0.012 + cos(a) * 0.034];
        const reach = long * (0.34 + 0.66 * cos(a * 0.92) ** 2) * (1 - row * 0.22);
        const tip: Vec = [root[0] * 0.62 + 0.004 * sin(k * 3), root[1] - reach, root[2] + 0.012 + row * 0.008];
        return cord(k % 3 ? shade(hair, 0.94 + row * 0.12) : shade(hair, 1.22), [root, plus(along(root, tip, 0.45), [root[0] * 0.12, 0, 0.01]), tip], (t) => 0.0098 * (1 - t) ** 0.7 + 0.0014, 2);
      }, row ? -1 : -1.45, row ? 2 : 2.9).flat(),
    ),
    ...both(cord(shade(hair, 1.14), [[0.002, -0.0285, 0.0615], [0.016, -0.032, 0.058], [0.03, -0.047, 0.0465], [0.034, -0.066, 0.043]], (t) => 0.0066 * (1 - t * 0.75), 3)),
  ];
}

const CHEEK: Outline = [[-0.45, 0.5], [0.5, 0.42], [0.46, 0.05], [0.2, -0.18], [0.3, -0.42], [-0.05, -0.5], [-0.4, -0.2], [-0.5, 0.2]];

export const bullHorns = (paint: Pick<Paint, 'bone'>, reach = 1, lift = 1): Piece[] =>
  both(horn('#6d5747', paint.bone, [[0.05, 0.05, -0.006], [0.05 + 0.055 * reach, 0.058, 0.0], [0.05 + 0.1 * reach, 0.058 + 0.05 * lift, 0.018], [0.05 + 0.094 * reach, 0.058 + 0.135 * lift, 0.026]], 0.0215, 5));
export const ramHorns = (paint: Pick<Paint, 'bone'>, reach = 1): Piece[] =>
  both(horn('#5d4a3f', paint.bone, [[0.046, 0.056, -0.004], [0.046 + 0.05 * reach, 0.086, -0.03], [0.046 + 0.07 * reach, 0.036, -0.074], [0.046 + 0.062 * reach, -0.03, -0.044], [0.046 + 0.072 * reach, -0.032, 0.022], [0.046 + 0.096 * reach, 0.0, 0.05]], 0.022, 5));
export const sweptHorns = (paint: Pick<Paint, 'bone'>, reach = 1): Piece[] =>
  both(horn('#3f3334', paint.bone, [[0.038, 0.072, -0.004], [0.062, 0.118, -0.05 * reach], [0.084, 0.142, -0.12 * reach], [0.082, 0.19, -0.19 * reach]], 0.0195, 5));

export function shell(paint: Paint, dome = paint.iron): Piece[] {
  return metal(
    { ...tube(dome, [0, 0.014, -0.008], [0, 0.094, -0.014], [0.0605, 0.064, 0.0595, 0.046, 0.021]), size: [1, 0.08, 1.14] },
    { ...tube(paint.bronze, [0, 0.012, -0.007], [0, 0.031, -0.008], [0.063, 0.067, 0.0645]), size: [1, 0.019, 1.14] },
    ...cord(paint.bronze, [[0, 0.026, 0.066], [0, 0.07, 0.048], [0, 0.0975, -0.008], [0, 0.074, -0.068], [0, 0.02, -0.084]], () => 0.0072, 3),
    ...rivets(paint.brass, around(11, (a) => [sin(a) * 0.066, 0.0215, -0.0075 + cos(a) * 0.075] as Vec, -2.4, 4.8), 0.0095),
  );
}

export const aventail = (paint: Paint, colors: readonly string[] = [paint.red, paint.deep, paint.red]): Piece[] => mail(colors, (t) => [0.074 - t * 0.01, 0.08 - t * 0.008], 0.092, { rows: 5, count: 13, size: 0.027, from: 1.0, sweep: PI * 2 - 2.0, lift: 0.18 }).map((p) => ({ ...p, at: [p.at[0], p.at[1] - 0.07, p.at[2] - 0.01] }));

export const guards = (paint: Paint): Piece[] =>
  metal(...both([plate(paint.bronze, CHEEK, [0.0555, -0.017, 0.022], [0.066, 0.092, 0.01], [0.02, 1.08, 0.03], 0.6, 0.4), plate(paint.iron, CHEEK, [0.0585, -0.0155, 0.0245], [0.05, 0.07, 0.01], [0.02, 1.08, 0.03], 0.6, 0.4), bead(paint.brass, [0.0665, 0.008, 0.012], [0.014, 0.014, 0.012])]));

export function openHelm(paint: Paint): Piece[] {
  return [
    ...shell(paint),
    ...guards(paint),
    ...aventail(paint),
    ...metal(tube(paint.bronze, [0, 0.036, 0.065], [0, -0.012, 0.0735], [0.0058, 0.0088, 0.0046]), ...both([tube(paint.bronze, [0.004, 0.0255, 0.0705], [0.052, 0.034, 0.044], [0.0072, 0.0086, 0.006])])),
    ...both([0, 1, 2].map((k) => fang(paint.bone, [0.017 + k * 0.0135, 0.0245 + k * 0.0015, 0.0665 - k * 0.0085], [0.0165 + k * 0.014, 0.0105 + k * 0.002, 0.0705 - k * 0.0085], 0.0075))),
    ...crest(paint.brass, paint.ember, [0, 0.054, 0.062], 0.034, [-0.35, 0, 0]),
  ];
}

const VISOR: Outline = [[-0.44, 0.5], [0, 0.4], [0.44, 0.5], [0.5, 0.1], [0.34, -0.3], [0, -0.5], [-0.34, -0.3], [-0.5, 0.1]];
export function fangedHelm(paint: Paint, slits = paint.ember): Piece[] {
  return [
    ...shell(paint),
    ...aventail(paint, [paint.iron, paint.soot, paint.edge]),
    ...metal(
      tube(paint.iron, [0, -0.07, -0.008], [0, 0.02, -0.008], [0.052, 0.057, 0.061]),
      plate(paint.bronze, VISOR, [0, -0.02, 0.054], [0.106, 0.104, 0.014], [0.06, 0, 0], 0.9, 1.5),
      plate(paint.iron, VISOR, [0, -0.02, 0.0585], [0.09, 0.09, 0.014], [0.06, 0, 0], 0.9, 1.5),
      tube(paint.brass, [0, 0.03, 0.074], [0, -0.022, 0.08], [0.004, 0.008, 0.0035]),
      ...both([tube(paint.bronze, [0.005, 0.0135, 0.076], [0.045, 0.031, 0.049], [0.0066, 0.0084, 0.005])]),
    ),
    ...both([bead('#120c0e', [0.0215, 0.0075, 0.0665], [0.031, 0.0125, 0.013], [0, 0.42, 0.34]), ...glow(bead(slits, [0.0215, 0.0072, 0.0702], [0.0235, 0.0062, 0.0085], [0, 0.42, 0.34]))]),
    bead('#120c0e', [0, -0.0395, 0.066], [0.056, 0.021, 0.02]),
    ...both([0, 1, 2].flatMap((k) => [fang(paint.bone, [0.005 + k * 0.0105, -0.0275, 0.0755 - k * 0.0038], [0.0055 + k * 0.011, -0.0465, 0.0775 - k * 0.004], 0.0082), fang(paint.bone, [0.01 + k * 0.0098, -0.0525, 0.0745 - k * 0.0044], [0.0105 + k * 0.0098, -0.0355, 0.0765 - k * 0.0044], 0.0072)])),
    ...both([spike(paint.edge, [0.04, -0.048, 0.04], [0.064, -0.076, 0.062], 0.0072), spike(paint.edge, [0.05, -0.026, 0.03], [0.081, -0.041, 0.038], 0.0072)]),
  ];
}

export function drakeHelm(paint: Paint, skin: Hide, scale = 1.12): Piece[] {
  return [
    ...aventail(paint),
    ...guards(paint),
    ...metal({ ...tube(paint.bronze, [0, 0.022, -0.008], [0, 0.044, -0.01], [0.0635, 0.066, 0.063]), size: [1, 0.02, 1.12] }),
    ...set(drake(skin, { jaw: false }), [0, 0.054, 0.0], [-0.02, 0, 0], scale),
    ...[0, 1, 2, 3].map((k) => spike(skin.horn, [0, 0.07 - k * 0.026, -0.068 - k * 0.006], [0, 0.085 - k * 0.032, -0.108 - k * 0.004], 0.0095)),
  ];
}

export const skullMask = (paint: Paint, skin: Hide): Piece[] => [
  ...set(drake(skin, { jaw: false, hollow: true }), [0, 0.03, -0.004], [0.06, 0, 0], 1.3),
  ...both(cord(paint.strap, [[0.058, 0.01, 0.0], [0.05, -0.04, 0.012], [0.02, -0.074, 0.02]], () => 0.0042, 3)),
];

export function hood(cloth: string, trim: string): Piece[] {
  const arc = Array.from({ length: 13 }, (_, k): Vec => {
    const a = -2.35 + (k / 12) * 4.7;
    return [sin(a) * 0.062, 0.014 + cos(a) * 0.083, 0.044 - 0.02 * cos(a) ** 2];
  });
  const crease = (x: number): Piece[] => cord(shade(cloth, 0.78), [[x * 0.7, 0.086 - x * x * 7, 0.018], [x * 1.1, 0.084 - x * x * 9, -0.045], [x * 1.2, 0.03, -0.0985], [x * 1.3, -0.05, -0.088]], () => 0.0052, 3);
  return [
    ball(cloth, [0, 0.014, -0.032], [0.146, 0.176, 0.136]),
    ball(cloth, [0, -0.064, -0.02], [0.166, 0.078, 0.142]),
    ...cord(cloth, arc, () => 0.0125, 2),
    ...cord(trim, arc.map((p) => plus(p, [0, 0, 0.009])), () => 0.0062, 2),
    ...[-0.034, 0, 0.034].flatMap(crease),
    ...cord(shade(cloth, 0.95), [[0, 0.07, -0.06], [0, 0.058, -0.112], [0.006, 0.01, -0.142], [0.004, -0.03, -0.134]], taper(0.04, 0.005), 4),
  ];
}

export function kerchief(cloth: string, tail = 1): Piece[] {
  const knot: Vec = [0.024, 0.012, -0.088];
  return [
    oval(tube(cloth, [0, 0.018, -0.009], [0, 0.094, -0.017], [0.0605, 0.064, 0.0635, 0.058, 0.047, 0.03, 0.012]), 1, 1.12),
    ...[-0.044, -0.022, 0, 0.022, 0.044].flatMap((x, k) => cord(shade(cloth, k % 2 ? 1.3 : 0.7), [[x, 0.032, 0.0605 - x * x * 9], [x * 1.12, 0.08 - x * x * 9, 0.022], [x * 0.95 + 0.006, 0.077 - x * x * 9, -0.046], knot], (t) => 0.005 - t * 0.002, 3)),
    ...cord(shade(cloth, 1.2), around(17, (a): Vec => [sin(a) * 0.063, 0.024 + 0.008 * cos(a), -0.009 + cos(a) * 0.0715], 0, PI * 2 - 0.001), () => 0.0072, 1),
    bead(shade(cloth, 1.1), knot, [0.028, 0.024, 0.024]),
    ...[-1, 1].flatMap((s) => cord(shade(cloth, s > 0 ? 0.9 : 1.05), [knot, plus(knot, [0.012 + s * 0.012, -0.03 * tail, -0.014]), plus(knot, [0.02 + s * 0.022, -0.075 * tail, -0.008])], (t) => 0.006 + 0.008 * sin(t * 2.6), 3)),
  ];
}

export const goggles = (paint: Paint): Piece[] => [
  ...both([...metal(tube(paint.bronze, [0.0225, 0.04, 0.045], [0.0245, 0.046, 0.064], [0.0175, 0.0185, 0.017])), ...glow(bead(paint.ember, [0.025, 0.0465, 0.0635], [0.024, 0.024, 0.007]))]),
  ...cord(paint.strap, around(13, (a): Vec => [sin(a) * 0.0665, 0.038 + 0.006 * cos(a), -0.012 + cos(a) * 0.0715]), () => 0.0052, 1),
];

export const circlet = (paint: Paint): Piece[] => [
  ...metal(
    { ...tube(paint.bronze, [0, 0.032, -0.012], [0, 0.048, -0.014], [0.0625, 0.0655, 0.0625]), size: [1, 0.016, 1.1] },
    ...around(9, (a) => spike(paint.brass, [sin(a) * 0.062, 0.044, -0.013 + cos(a) * 0.068], [sin(a) * 0.074, 0.074 + 0.022 * cos(a), -0.013 + cos(a) * 0.08], 0.0075), -2, 4),
  ),
  ...glow(bead(paint.ember, [0, 0.042, 0.0585], [0.015, 0.02, 0.009])),
];
