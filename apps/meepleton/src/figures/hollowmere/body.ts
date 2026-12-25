import { mix, shade } from '../../avatars/dye.ts';
import { bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { aim, along, around, drape, feather, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { add, facing, type Limb, type Rig, span, spun, sub, unit } from './frame.ts';
import { bar, cord, flow, fluff, knot, knotLine, knotRing, type Paint, pouch, rivets, spiral, strand, tower, triskele } from './parts.ts';

const { cos, sin, PI, abs } = Math;

export const flatTube = (color: string, low: Vec, high: Vec, radii: readonly number[], deep: number): Piece => {
  const p = tube(color, low, high, radii);
  return { ...p, size: [1, p.size[1], deep] };
};

const hoop = (color: string, a: Vec, b: Vec, t: number, r: number, thick: number): Piece => {
  const [x, , z] = aim(a, b);
  return set([ring(color, [0, 0, 0], [r * 2.28, r * 2.28, thick], [PI / 2, 0, 0])], along(a, b, t), [x, 0, z])[0];
};

const TASSET: Outline = [[-0.44, 0.5], [0.44, 0.5], [0.5, 0.12], [0.46, -0.2], [0.27, -0.44], [0, -0.5], [-0.27, -0.44], [-0.46, -0.2], [-0.5, 0.12]];
const BANNER: Outline = [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.3], [0.26, -0.42], [0, -0.5], [-0.26, -0.42], [-0.5, -0.3]];

export function cuirass(p: Paint, sign = true): Piece[] {
  return [
    flatTube(p.mail, [0, -0.02, 0], [0, 0.12, 0], [0.108, 0.104, 0.11], 0.84),
    ...metal(
      ...[0, 1, 2].map((k) => flatTube(k % 2 ? shade(p.steel, 0.88) : p.steel, [0, 0.014 + k * 0.03, 0.002], [0, 0.05 + k * 0.03, 0.002], [0.116 + k * 0.004, 0.124 + k * 0.003, 0.116 + k * 0.004], 0.88)),
      flatTube(p.steel, [0, 0.092, 0.003], [0, 0.296, -0.004], [0.118, 0.137, 0.143, 0.138, 0.124, 0.1, 0.07], 0.88),
      flatTube(p.pale, [0, 0.09, 0.003], [0, 0.116, 0.003], [0.122, 0.134, 0.133], 0.9),
      flatTube(p.pale, [0, 0.268, -0.002], [0, 0.322, -0.004], [0.094, 0.088, 0.082, 0.088], 0.92),
      flatTube(p.iron, [0, 0.3, -0.004], [0, 0.324, -0.004], [0.079, 0.079], 0.92),
      ...pair(tube(p.pale, [0.092, 0.27, 0.06], [0.124, 0.12, 0.066], [0.006, 0.009, 0.006])),
      ...pair(tube(p.pale, [0.092, 0.27, -0.06], [0.124, 0.12, -0.066], [0.006, 0.009, 0.006])),
    ),
    ...knotRing(p.iron, [0, 0.104, 0.003], [0.135, 0.12], 0.014, 22, 0.0038),
    ...rivets(p.bronze, around(9, (a) => [sin(a) * 0.092, 0.294, cos(a) * 0.084] as Vec, -1.3, 2.6), 0.01),
    ...(sign ? [...metal(...tower(p.pale, [0, 0.196, 0.126], 0.088, [-0.12, 0, 0])), ...pair(...metal(...spiral(p.pale, [0.066, 0.2, 0.111], 0.05, [-0.1, 0.5, 0], 1, 0.11)))] : []),
  ];
}

export function belt(p: Paint, at = 0, wide = 0.122, deep = 0.84, buckle: 'ring' | 'tower' = 'ring'): Piece[] {
  const front = wide * deep;
  return [
    flatTube(p.strap, [0, at - 0.018, 0], [0, at + 0.018, 0], [wide - 0.002, wide, wide - 0.002], deep),
    flatTube(p.leather, [0, at - 0.011, 0], [0, at + 0.011, 0], [wide + 0.002, wide + 0.002], deep),
    ...rivets(p.pale, around(14, (a) => [sin(a) * (wide + 0.002), at, cos(a) * (front + 0.002)] as Vec, 0.4, PI * 2 - 0.8), 0.011),
    ...metal(
      ...(buckle === 'ring'
        ? [drum(p.steel, [0, at, front + 0.002], [0.062, 0.014, 0.062], 0.92, [PI / 2, 0, 0]), ring(p.pale, [0, at, front + 0.008], [0.066, 0.066, 0.012]), ...spiral(p.pale, [0, at, front + 0.012], 0.044, [0, 0, 0], 1, 0.13)]
        : [slab(p.steel, [0, at, front + 0.002], [0.07, 0.054, 0.016]), ...tower(p.pale, [0, at, front + 0.014], 0.048)]),
    ),
  ];
}

export function tassets(p: Paint, angles: readonly number[] = [-1.45, -0.78, 0.78, 1.45], drop = 0.15): Piece[] {
  return angles.flatMap((a) =>
    set(
      [
        ...metal(plate(p.pale, TASSET, [0, -drop / 2, 0], [0.106, drop, 0.016], undefined, 0.7, 0.7), plate(p.steel, TASSET, [0, -drop / 2 + 0.003, 0.0075], [0.086, drop * 0.82, 0.016], undefined, 0.7, 0.55)),
        ...metal(...spiral(p.pale, [0, -drop * 0.44, 0.029], 0.046, [0.04, 0, 0], a > 0 ? 1 : -1, 0.11)),
        ...rivets(p.bronze, [[-0.03, -0.018, 0.016], [0.03, -0.018, 0.016], [0, -drop * 0.86, 0.02]]),
        slab(p.strap, [0, 0.012, 0.002], [0.026, 0.044, 0.01]),
      ],
      [sin(a) * 0.142, -0.012, cos(a) * 0.12],
      [-0.2, a, 0],
    ),
  );
}

export function tabard(p: Paint, long: number, wide = 0.11, turn: Vec = [-0.17, 0, 0], sign: 'tower' | 'spiral' = 'tower', color = p.cloth, front = 0.124): Piece[] {
  return set(
    [
      plate(p.cream, BANNER, [0, -long / 2, 0], [wide, long, 0.012], undefined, 0.5, 0.35),
      plate(color, BANNER, [0, -long / 2 + 0.002, 0.004], [wide * 0.86, long * 0.93, 0.012], undefined, 0.5, 0.35),
      ...pair(...knotLine(p.pale, [wide * 0.36, -0.01, 0.0125], [wide * 0.36, -long * 0.74, 0.0125], 0.012, Math.round(long * 34), 0.0032)),
      ...(sign === 'tower' ? tower(p.cream, [0, -long * 0.46, 0.0215], wide * 0.52) : spiral(p.cream, [0, -long * 0.46, 0.0155], wide * 0.5)),
      ...tower(p.cream, [0, -long * 0.8, 0.0125], wide * 0.2),
    ],
    [0, -0.01, front],
    turn,
  );
}

export function skirt(color: string, from: number, to: number, top: number, bottom: number, folds: number, deep = 0.84, hem = ''): Piece[] {
  const spot = (a: number, t: number, grow = 1): Vec => {
    const r = (top + (bottom - top) * t) * grow;
    return [sin(a) * r, from + (to - from) * t, cos(a) * r * deep];
  };
  const wave = (k: number) => 1 + 0.035 * sin(k * 2.4);
  const lap = (k: number) => [1.17, 1.13, 1.06, 1.13][k % 4] * wave(Math.floor(((k + 1) % (folds * 4)) / 4));
  return [
    flatTube(shade(color, 0.62), [0, to + 0.004, 0], [0, from, 0], [bottom * 0.97, (top + bottom) * 0.485, top * 0.99], deep),
    ...around(folds, (a, k) => tube([color, shade(color, 0.86), shade(color, 1.1)][k % 3], spot(a, 1, wave(k)), spot(a, 0), [bottom * 0.17, ((top + bottom) / 2) * 0.17, top * 0.13])),
    ...(hem ? [0.9, 0.96].flatMap((t) => around(folds * 4, (a, k) => cord(t > 0.93 ? hem : shade(hem, 0.8), spot(a, t, lap(k)), spot(a + PI / folds / 2, t, lap(k + 1)), t > 0.93 ? 0.014 : 0.006, 0.008, [sin(a), 0, cos(a)]))) : []),
  ];
}

export function tunic(p: Paint, color: string, trim = p.cream, lower = 0.13): Piece[] {
  return [
    flatTube(color, [0, -0.03, 0], [0, 0.302, -0.004], [0.112, 0.108, 0.116, 0.127, 0.131, 0.126, 0.108, 0.066], 0.84),
    ...around(9, (a, k) => {
      const at = (t: number, r: number): Vec => [sin(a + (t - 0.5) * 0.24) * r, 0.02 + t * 0.15, cos(a + (t - 0.5) * 0.24) * r * 0.84];
      return strand(shade(color, k % 2 ? 1.06 : 0.86), [at(0, 0.106), at(0.35, 0.115), at(0.7, 0.1255), at(1, 0.125)], [0.004, 0.0065, 0.003]);
    }, 0.35).flat(),
    flatTube(shade(color, 0.66), [0, 0.186, -0.002], [0, 0.224, -0.003], [0.1315, 0.1315, 0.126], 0.85),
    ...knotRing(trim, [0, 0.204, -0.002], [0.1325, 0.113], 0.022, 26, 0.0046),
    ...[0.186, 0.224].map((y) => ring(trim, [0, y, -0.002], [y > 0.2 ? 0.252 : 0.265, y > 0.2 ? 0.215 : 0.226, 0.006], [PI / 2, 0, 0])),
    ...(lower ? skirt(color, 0, -lower, 0.112, 0.15, 17, 0.86, trim) : []),
    flatTube(trim, [0, 0.284, -0.004], [0, 0.306, -0.004], [0.084, 0.077, 0.068], 0.9),
    plate(trim, [[-0.5, 0.5], [0.5, 0.5], [0.2, -0.5], [-0.2, -0.5]], [0, 0.25, 0.092], [0.06, 0.11, 0.012], [-0.34, 0, 0], 0.4, 0.4),
    ...knotLine(shade(p.deep, 0.9), [0, 0.292, 0.088], [0, 0.206, 0.112], 0.024, 4, 0.0036, [0, 0.3, 1]),
  ];
}

export function vest(color: string, fur: string, silver: string): Piece[] {
  const shell = flatTube(color, [0, 0.01, 0], [0, 0.29, -0.004], [0.132, 0.138, 0.146, 0.144, 0.12, 0.074], 0.88);
  return [
    { ...shell, at: [0, shell.at[1], -0.014] },
    ...[-1, 1].flatMap((s) => Array.from({ length: 9 }, (_, k) => fluff(fur, [s * (0.048 + sin((k / 8) * PI) * 0.012), 0.02 + k * 0.03, 0.1 + sin((k / 8) * PI) * 0.014 - (k > 6 ? (k - 6) * 0.018 : 0)], [s * 0.3, -0.5, 1], 0.04, k, 9)).flat()),
    ...[0, 1].flatMap((row) => around(18, (a, k) => fluff(fur, [sin(a) * (0.082 + row * 0.014), 0.3 - row * 0.016, cos(a) * (0.072 + row * 0.012) - 0.006], [sin(a), 0.1 - row * 0.5, cos(a)], 0.044, k + row, 5)).flat()),
    ...metal(...[0, 1].map((k) => bar(silver, [-0.034, 0.1 + k * 0.05, 0.121], [0.034, 0.1 + k * 0.05, 0.121], 0.01, 0.008))),
  ];
}

export function apron(color: string, strap: string, silver: string, long = 0.24, bib = 0.16, stitch = shade(color, 0.6)): Piece[] {
  return [
    ...triskele(stitch, [0, 0.12, 0.1245], 0.07, [-0.02, 0, 0]),
    ...set(knotLine(stitch, [-0.082, 0, 0], [0.082, 0, 0], 0.02, 8, 0.0046), [0, -long * 0.86, 0.15 + long * 0.1], [-0.22, 0, 0]),
    plate(color, [[-0.36, 0.5], [0.36, 0.5], [0.5, 0.2], [0.5, -0.5], [-0.5, -0.5], [-0.5, 0.2]], [0, 0.12, 0.11], [0.15, bib, 0.012], [-0.02, 0, 0], 0.5, 0.55),
    plate(color, [[-0.44, 0.5], [0.44, 0.5], [0.5, -0.3], [0.42, -0.48], [0.1, -0.5], [-0.42, -0.46], [-0.5, -0.3]], [0, -long / 2, 0.146], [0.2, long, 0.014], [-0.22, 0, 0], 0.7, 0.8),
    ...pair(...strand(strap, [[0.05, 0.196, 0.112], [0.066, 0.27, 0.078], [0.062, 0.306, 0.01], [0.05, 0.28, -0.08]], [0.008, 0.008])),
    ...pair(plate(shade(color, 0.84), [[-0.5, 0.5], [0.5, 0.5], [0.44, -0.5], [-0.44, -0.5]], [0.05, -long * 0.42, 0.158], [0.062, 0.062, 0.01], [-0.22, 0.2, 0], 0.4, 0.2)),
    ...rivets(silver, [[-0.05, 0.188, 0.122], [0.05, 0.188, 0.122], [-0.076, -0.07, 0.146], [0.076, -0.07, 0.146], [-0.026, -0.07, 0.162], [0.026, -0.07, 0.162]]),
  ];
}

const shins = (rig: Rig, k: 0 | 1) => {
  const { from, mid, to } = rig.legs[k];
  const toe = rig.toes[k];
  return { hip: from, knee: mid, ankle: to, toe, ahead: [sin(toe), 0, cos(toe)] as Vec, s: rig.scale, g: rig.girth };
};

export function plateLeg(p: Paint, rig: Rig, k: 0 | 1): Piece[] {
  const { hip, knee, ankle, toe, ahead } = shins(rig, k);
  const thigh = sub(knee, hip);
  const shin = sub(ankle, knee);
  const kneeFront = unit(add(unit(ahead), add(unit(thigh), unit(shin), -1), 0.6));
  const shinTurn = facing(sub(knee, ankle), ahead);
  return [
    tube(p.mail, hip, knee, [0.074, 0.072, 0.062, 0.052]),
    tube(p.deep, knee, ankle, [0.05, 0.054, 0.044]),
    ...metal(
      tube(p.steel, along(hip, knee, 0.2), along(hip, knee, 0.86), [0.077, 0.083, 0.079, 0.068, 0.06]),
      hoop(p.pale, hip, knee, 0.62, 0.071, 0.012),
      tube(p.steel, along(knee, ankle, 0.1), along(knee, ankle, 0.98), [0.054, 0.066, 0.069, 0.062, 0.052, 0.048, 0.052]),
      tube(p.pale, along(knee, ankle, 0.12), along(knee, ankle, 0.27), [0.064, 0.0695, 0.0705]),
      tube(p.pale, along(knee, ankle, 0.84), along(knee, ankle, 0.99), [0.053, 0.055, 0.056]),
      ...set([tube(p.pale, [0, 0.04, 0.062], [0, -0.05, 0.053], [0.005, 0.009, 0.005]), ...spiral(p.pale, [0, 0.002, 0.071], 0.036, [0.08, 0, 0], k ? 1 : -1, 0.14)], along(knee, ankle, 0.55), shinTurn),
      ...set(
        [bead(p.steel, [0, 0, 0.012], [0.128, 0.128, 0.112]), ring(p.pale, [0, 0, 0.018], [0.138, 0.138, 0.024]), bead(p.pale, [0, 0, 0.064], [0.05, 0.05, 0.024]), ...around(8, (a) => gem(p.bronze, [sin(a) * 0.046, cos(a) * 0.046, 0.054], [0.011, 0.011, 0.012]))],
        knee,
        facing(add(unit(thigh), unit(shin)).map((v) => -v) as unknown as Vec, kneeFront),
      ),
    ),
    ...set(knotRing(p.iron, [0, 0, 0], [0.071, 0.071], 0.014, 11, 0.0036), along(knee, ankle, 0.2), shinTurn),
    ...sabaton(p, ankle, toe),
  ];
}

function sabaton(p: Paint, ankle: Vec, toe: number): Piece[] {
  return set(
    metal(
      tube(p.steel, [0, 0.05, -0.012], [0, 0, 0], [0.05, 0.055, 0.058]),
      bead(p.steel, [0, 0.008, -0.024], [0.102, 0.068, 0.088]),
      ...[0, 1, 2, 3].map((k) => bead(k % 2 ? p.pale : p.steel, [0, 0.016 - k * 0.0045, 0.026 + k * 0.024], [0.106 - k * 0.002, 0.058 - k * 0.0055, 0.052])),
      bead(p.pale, [0, 0.0, 0.112], [0.094, 0.042, 0.05]),
      slab(p.iron, [0, -0.0175, 0.036], [0.104, 0.017, 0.188]),
    ),
    [ankle[0], ankle[1] - 0.024, ankle[2]],
    [0, toe, 0],
  );
}

export type Boots = { leather: string; cuff: string; trousers: string; wrap?: string };

export function clothLeg(p: Paint, rig: Rig, k: 0 | 1, { leather, cuff, trousers, wrap }: Boots): Piece[] {
  const { hip, knee, ankle, toe, s, g } = shins(rig, k);
  const seat = (t: number) => along(knee, ankle, t);
  return [
    tube(trousers, hip, knee, [0.07 * g, 0.074 * g, 0.066 * g, 0.058 * g]),
    bead(trousers, knee, [0.112 * g, 0.11 * g, 0.112 * g]),
    ...[0.5, 0.8].map((t, n) => hoop(shade(trousers, 0.9), hip, knee, t, (0.0705 - n * 0.004) * g, 0.011 * g)),
    tube(trousers, knee, seat(0.6), [0.056 * g, 0.064 * g, 0.056 * g]),
    ...(wrap ? [0.12, 0.23, 0.34, 0.45].map((t, n) => hoop(n % 2 ? wrap : shade(wrap, 0.82), knee, ankle, t, (0.061 - n * 0.001) * g, 0.022 * g)) : []),
    tube(leather, seat(0.42), seat(1.05), [0.057 * g, 0.056 * g, 0.049 * g, 0.05 * g]),
    ...around(20, (a, n) => {
      const mid = seat(0.44);
      return fluff(cuff, [mid[0] + sin(a) * 0.053 * g, mid[1] + (0.012 - (n % 2) * 0.014) * g, mid[2] + cos(a) * 0.053 * g], [sin(a), -0.9, cos(a)], 0.034 * g, n, 4);
    }).flat(),
    ...[0.68, 0.86].map((t) => hoop(p.strap, knee, ankle, t, 0.052 * g, 0.014 * g)),
    ...set(
      [
        bead(leather, [0, 0.014, -0.02], [0.1, 0.082, 0.094]),
        bead(leather, [0, 0.008, 0.036], [0.106, 0.066, 0.11]),
        bead(shade(leather, 1.12), [0, 0.002, 0.078], [0.1, 0.052, 0.074]),
        slab(p.strap, [0, -0.0195, 0.03], [0.108, 0.018, 0.178]),
        ...strand(p.strap, [[-0.052, 0.002, 0.024], [-0.034, 0.034, 0.028], [0.034, 0.034, 0.028], [0.052, 0.002, 0.024]], [0.0062, 0.0062]),
        ...metal(slab(p.pale, [0, 0.038, 0.032], [0.022, 0.012, 0.016])),
      ],
      [ankle[0], ankle[1] - 0.023 * s, ankle[2]],
      [0, toe, 0],
      g,
    ),
  ];
}

const handSpot = ({ mid, to }: Limb, s: number) => {
  const way = unit(sub(to, mid));
  return { wrist: add(to, way, -0.036 * s), way };
};

export function fist(color: string, limb: Limb, axis: Vec, s = 1): Piece[] {
  const { way } = handSpot(limb, s);
  const thumb = limb.side;
  return set(
    [
      bead(color, [0, 0, -0.012], [0.054, 0.068, 0.05]),
      ...[0, 1, 2, 3].flatMap((k) => [
        bead(shade(color, 1.06), [0, 0.0265 - k * 0.0176, 0.02], [0.048, 0.0185, 0.028]),
        bead(color, [-thumb * 0.024, 0.0265 - k * 0.0176, 0.008], [0.022, 0.0182, 0.034]),
        bead(shade(color, 0.92), [thumb * 0.022, 0.0265 - k * 0.0176, 0.012], [0.02, 0.0165, 0.022]),
      ]),
      bead(color, [thumb * 0.024, 0.026, -0.004], [0.026, 0.034, 0.036], [0.4, 0, 0]),
      bead(shade(color, 1.06), [thumb * 0.014, 0.034, 0.022], [0.034, 0.021, 0.024], [0, 0, thumb * 0.4]),
    ],
    limb.to,
    facing(axis, way),
    s,
  );
}

export function openHand(color: string, limb: Limb, palm: Vec, s = 1, curl = 0.5): Piece[] {
  const { way } = handSpot(limb, s);
  const finger = (k: number): Piece[] => {
    const x = (k - 1.5) * 0.0165;
    const long = [0.04, 0.047, 0.045, 0.035][k];
    return strand(color, [[x, 0.024, 0], [x * 1.12, 0.024 + long * 0.55, 0.008 * curl], [x * 1.16, 0.024 + long, 0.034 * curl]], [0.0092, 0.0088, 0.0065]);
  };
  return set(
    [bead(color, [0, 0.004, 0], [0.066, 0.062, 0.032]), ...[0, 1, 2, 3].flatMap(finger), ...strand(color, [[-limb.side * 0.028, -0.008, 0.006], [-limb.side * 0.046, 0.012, 0.016], [-limb.side * 0.045, 0.032, 0.024]], [0.012, 0.0095, 0.007])],
    limb.to,
    facing(way, palm),
    s,
  );
}

export function plateArm(p: Paint, rig: Rig, k: 0 | 1): Piece[] {
  const limb = rig.arms[k];
  const { from, mid } = limb;
  const { wrist, way } = handSpot(limb, 1);
  const cuff = facing(way, [0, 1, 0.3]);
  return [
    tube(p.mail, from, mid, [0.052, 0.054, 0.048, 0.044]),
    ...metal(
      tube(p.steel, along(from, mid, 0.3), along(from, mid, 0.88), [0.057, 0.06, 0.053]),
      hoop(p.pale, from, mid, 0.84, 0.052, 0.015),
      bead(p.steel, mid, [0.104, 0.104, 0.104]),
      hoop(p.pale, from, mid, 1.02, 0.05, 0.014),
      tube(p.steel, along(mid, wrist, 0.12), wrist, [0.05, 0.059, 0.057, 0.05, 0.046, 0.05]),
      tube(p.pale, along(mid, wrist, 0.78), add(wrist, way, 0.006), [0.05, 0.053, 0.057]),
    ),
    ...set(knotRing(p.iron, [0, 0, 0], [0.056, 0.056], 0.014, 9, 0.0036), along(mid, wrist, 0.9), cuff),
  ];
}

export function clothArm(color: string, cuff: string, skin: string, rig: Rig, k: 0 | 1, rolled = 0): Piece[] {
  const limb = rig.arms[k];
  const { from, mid } = limb;
  const g = rig.girth;
  const { wrist, way } = handSpot(limb, g);
  const end = along(mid, wrist, 1 - rolled);
  return [
    bead(color, from, [0.11 * g, 0.108 * g, 0.108 * g]),
    tube(color, from, mid, [0.056 * g, 0.061 * g, 0.056 * g, 0.05 * g]),
    ...[0.35, 0.6, 0.85].map((t) => hoop(shade(color, 0.8), from, mid, t, 0.054 * g, 0.014 * g)),
    bead(color, mid, [0.104 * g, 0.104 * g, 0.104 * g]),
    tube(skin, mid, add(wrist, way, 0.01 * g), [0.042 * g, 0.044 * g, 0.036 * g, 0.029 * g]),
    ...(rolled < 0.95
      ? [tube(color, mid, end, [0.05 * g, 0.054 * g, 0.049 * g]), tube(cuff, along(mid, end, 0.78), along(mid, end, 1.02), [0.053 * g, 0.058 * g, 0.056 * g]), ...[0.3, 0.55].map((t) => hoop(shade(color, 0.82), mid, end, t, 0.0515 * g, 0.012 * g))]
      : [hoop(cuff, from, mid, 0.96, 0.056 * g, 0.034 * g), hoop(shade(cuff, 0.8), from, mid, 0.86, 0.057 * g, 0.02 * g)]),
  ];
}

export type Dress = { tabard?: number; sign?: 'tower' | 'spiral'; tint?: string; tassets?: readonly number[]; skirt?: string };

export const plated = (p: Paint, rig: Rig, { tabard: long = 0.25, sign = 'tower', tint = p.cloth, tassets: angles, skirt: under = p.deep }: Dress = {}): Piece[] => [
  ...plateLeg(p, rig, 0),
  ...plateLeg(p, rig, 1),
  ...spread(rig, [...skirt(under, 0, -0.12, 0.11, 0.142, 16, 0.86), ...tassets(p, angles), ...(long ? tabard(p, long, 0.11, undefined, sign, tint) : [])]),
  ...rig.torso([...cuirass(p), ...belt(p, 0, 0.122, 0.86)]),
  ...plateArm(p, rig, 0),
  ...plateArm(p, rig, 1),
];

export const bracer = (p: Paint, rig: Rig, k: 0 | 1, color = p.leather): Piece[] => {
  const limb = rig.arms[k];
  const s = rig.scale;
  const { wrist } = handSpot(limb, s);
  const spot = (t: number) => along(limb.mid, wrist, t);
  return [
    tube(color, spot(0.38), spot(0.98), [0.049 * s, 0.046 * s, 0.038 * s]),
    ...[0.48, 0.68, 0.88].map((t, n) => hoop(p.strap, limb.mid, wrist, t, (0.048 - n * 0.003) * s, 0.012 * s)),
  ];
};

export function shoulderCap(p: Paint, rig: Rig, k: 0 | 1, guard: readonly Piece[] = [], lift = 0.5): Piece[] {
  const { from, side } = rig.arms[k];
  const cap = metal(
    flatTube(p.steel, [0, -0.052, 0], [0, 0.05, 0], [0.081, 0.088, 0.082, 0.063, 0.03], 1.08),
    flatTube(p.pale, [0, -0.064, 0], [0, -0.042, 0], [0.086, 0.091, 0.088], 1.08),
    flatTube(p.steel, [0, -0.096, 0], [0, -0.056, 0], [0.072, 0.08, 0.079], 1.08),
    flatTube(p.pale, [0, -0.104, 0], [0, -0.09, 0], [0.073, 0.077, 0.075], 1.08),
  );
  const turn: Vec = [rig.lean[0], rig.lean[1], rig.lean[2] - side * lift * 0.72];
  return [
    ...set([...cap, ...rivets(p.bronze, around(10, (a) => [sin(a) * 0.092, -0.053, cos(a) * 0.099] as Vec))], add(from, [side * 0.012, 0.022, 0]), turn),
    ...set(guard, spun([side * 0.079, 0.05, 0.012], from, rig.lean), facing(spun([-side * 0.42 * lift, 1, 0], [0, 0, 0], rig.lean), spun([side, 0.1, 0.95], [0, 0, 0], rig.lean))),
  ];
}

function cloakTrim(trim: string, [wide, long, deep]: Vec, sway: number, reach: number): Piece[] {
  const at = (u: number, v: number): Vec => {
    const side = u * 2 - 1;
    const fold = sin(u * PI * 7 + v * 1.6) * 0.09 * v ** 0.8 + sin(u * PI * 3 + 1) * 0.06 * v;
    return [(side * 0.25 * (1 + v) + sway * v * v) * wide, (0.5 - v + sin(u * PI * 7) * 0.018 * v) * long, ((side * side - 1) * 0.34 - fold - v * v * 0.3) * deep - 0.004];
  };
  const back: Vec = [0, 0.1, -1];
  const crest = at(0.5, 0.4);
  const slope = Math.atan2(at(0.5, 0.5)[2] - at(0.5, 0.3)[2], at(0.5, 0.3)[1] - at(0.5, 0.5)[1]);
  return [
    ...knot(trim, (t, lift) => at(0.03 + t * 0.94, reach * 0.87 + lift * 0.024), () => back, 20, 0.0058),
    ...[0.82, 0.92].flatMap((v) => Array.from({ length: 34 }, (_, k) => cord(shade(trim, 0.86), at(0.02 + (k / 34) * 0.96, reach * v), at(0.02 + ((k + 1) / 34) * 0.96, reach * v), 0.004, 0.004, back))),
    ...[0.05, 0.95].flatMap((u) => knot(trim, (t, lift) => at(u + lift * 0.026, 0.06 + t * reach * 0.74), () => back, 9, 0.0052)),
    ...tower(trim, [crest[0], crest[1], crest[2] - 0.012 - deep * 0.05], wide * 0.2, [-slope, PI, 0]),
  ];
}

export function cloak(color: string, lining: string, rig: Rig, long: number, wide: number, turn: Vec = [0.22, 0, 0], sway = 0, torn = 0.08, trim = '#cfc6a6'): Piece[] {
  const s = rig.scale;
  const pin = rig.spot([0, 0.295, -0.06]);
  const middle = spun([0, -long / 2, 0], pin, turn);
  return [
    { ...drape(color, middle, [wide, long, 0.26 * s], turn, 2, sway), shape: [[torn, 0]] },
    { ...drape(lining, add(middle, [0, 0.002, 0.012]), [wide * 0.98, long * 0.985, 0.25 * s], turn, 2, sway), shape: [[torn, 0]] },
    ...set(cloakTrim(trim, [wide, long, 0.26 * s], sway, 1 - torn), middle, turn),
  ];
}

export const mantle = (fur: string, rig: Rig, wide = 1): Piece[] =>
  rig.torso([
    flatTube(shade(fur, 0.6), [0, 0.246, -0.004], [0, 0.322, -0.006], [0.16 * wide, 0.146 * wide, 0.108, 0.082], 0.84),
    ...[0, 1, 2, 3].flatMap((row) =>
      around(24, (a, k) => {
        const r = 0.09 + row * 0.022;
        const angle = a + row * 0.13;
        return fluff(fur, [sin(angle) * r * wide * 1.1, 0.318 - row * 0.02, cos(angle) * r * 0.86 - 0.006], [sin(angle), -0.35 - row * 0.15, cos(angle)], 0.056, k + row, 4);
      }).flat(),
    ),
  ]);

export function reedCloak(rig: Rig, long: number, wide = 1): Piece[] {
  const straws = ['#a98f52', '#8d7a45', '#bfa564', '#73683a', '#94a05a'];
  return rig.torso(
    [0, 1, 2].flatMap((row) =>
      around(26 - row * 2, (a, k) => {
        const top: Vec = [sin(a) * 0.105 * wide, 0.29 - row * 0.05, cos(a) * 0.082 - 0.008];
        const drop = long * (0.36 + row * 0.27) * (0.9 + 0.18 * sin(k * 2.7 + row));
        const out = 0.05 + drop * 0.24;
        const end: Vec = [top[0] + sin(a) * out * wide * 1.3, top[1] - drop, top[2] + cos(a) * out - 0.02];
        const elbow: Vec = [top[0] + sin(a) * 0.062 * wide, top[1] - drop * 0.24, top[2] + cos(a) * 0.05];
        const color = shade(straws[(k + row) % straws.length], 0.86 + (k % 4) * 0.08);
        const piece = (from: Vec, to: Vec) => feather(color, along(from, to, 0.5), [0.026, span(sub(to, from)) * 1.08, 0.008], facing(sub(to, from), [sin(a), 0.4, cos(a)]));
        return [piece(add(top, [0, 0.01, 0]), elbow), piece(along(top, elbow, 0.7), end)];
      }, PI * 0.3, PI * 1.4).flat(),
    ),
  );
}

export function kit(p: Paint, items: readonly ('pouch' | 'bag' | 'horn' | 'knife' | 'net' | 'keys')[], wide = 0.13): Piece[] {
  const spots = [1.15, -1.2, 2.1, -2.2, 1.65, -1.7];
  return items.flatMap((item, k) => {
    const a = spots[k];
    const at: Vec = [sin(a) * wide, -0.032, cos(a) * wide * 0.86];
    const turn: Vec = [-0.1, a, 0];
    if (item === 'pouch') return pouch(p.leather, p.pale, at, turn);
    if (item === 'bag') return pouch(mix(p.leather, p.deep, 0.55), p.bronze, add(at, [0, -0.012, 0]), turn, 1.25);
    if (item === 'knife') return set([...metal(tube(p.pale, [0, 0.05, 0], [0, 0.06, 0], [0.011, 0.012]), slab(p.pale, [0, 0.0, 0], [0.034, 0.008, 0.014])), tube(p.strap, [0, 0, 0], [0, 0.05, 0], [0.008, 0.009, 0.008]), tube(p.leather, [0, -0.11, 0], [0, 0, 0], [0.004, 0.013, 0.014]), ...metal(tube(p.steel, [0, -0.118, 0], [0, -0.09, 0], [0.003, 0.011]))], add(at, [0, 0.02, 0]), [0.2, a, 0.25]);
    if (item === 'horn') return set([...strand('#d8c79c', flow([[-0.034, 0.012, 0.012], [-0.012, -0.024, 0.016], [0.024, -0.028, 0.016], [0.046, 0.002, 0.012]], 3), [0.018, 0.014, 0.009, 0.004]), ...metal(ring(p.steel, [-0.034, 0.012, 0.012], [0.042, 0.042, 0.012], [PI / 2, 0, -0.5]))], at, turn);
    if (item === 'keys') return set(metal(ring(p.steel, [0, -0.012, 0.01], [0.036, 0.036, 0.007]), ...[-0.3, 0, 0.3].flatMap((t) => [bar(p.pale, [sin(t) * 0.02, -0.028, 0.012], [sin(t) * 0.06, -0.078, 0.014], 0.006, 0.006), slab(p.pale, [sin(t) * 0.056 + 0.007, -0.074, 0.014], [0.014, 0.012, 0.005])])), at, turn);
    return set([0, 1, 2, 3, 4].map((n) => ring(n % 2 ? '#8b7a52' : '#a5946a', [0, -0.03 - abs(n - 2) * 0.003, n * 0.007 - 0.008], [0.07 + (n % 2) * 0.012, 0.086, 0.012], [0, n * 0.2 - 0.4, n * 0.3])), at, turn);
  });
}

export const spread = (rig: Rig, pieces: readonly Piece[]): Piece[] => set(pieces, rig.hips, [0, rig.lean[1] * 0.4, 0], rig.scale);
export const sideways = (v: Vec): Vec => unit([v[2], 0, -v[0]]);
