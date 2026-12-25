import { mix, shade } from '../../avatars/dye.ts';
import { bead, drum, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, feather, metal, set } from '../kit.ts';
import { grass, plate, rock, tube } from '../parts.ts';
import { lock } from './faces.ts';
import { facing } from './frame.ts';
import { flow, type Paint, sod, strand } from './parts.ts';

const { cos, sin, PI, abs } = Math;

export const LAND = 0.067;

export const island = (p: Paint, wide = 0.62): Piece[] => [
  drum('#17191b', [0, 0.024, 0], [wide, 0.05, wide], 0.94),
  drum(p.deep, [0, 0.05, 0], [wide * 0.94, 0.012, wide * 0.94]),
  drum('#4c412f', [0, 0.056, 0], [wide * 0.92, 0.022, wide * 0.92], 0.95),
];

export function cove(p: Paint, toward: number, half: number, wide = 0.62): Piece[] {
  const r = wide * 0.445;
  const lap = Array.from({ length: 13 }, (_, k) => {
    const a = -half + (k / 12) * half * 2;
    return [sin(a) * r, cos(a) * r] as const;
  });
  const chord = Array.from({ length: 8 }, (_, k) => {
    const t = 1 - (k + 1) / 9;
    const x = (-1 + t * 2) * sin(half) * r;
    return [x, cos(half) * r + sin(k * 2.2 + toward) * 0.012 + 0.012] as const;
  });
  const middle = (cos(half) * r + r) / 2;
  const outline = [...lap, ...chord].map(([x, z]) => [x, -(z - middle)] as const);
  const spot = (x: number, z: number, y = LAND): Vec => [x * cos(toward) + z * sin(toward), y, -x * sin(toward) + z * cos(toward)];
  const [cx, cy, cz] = spot(0, middle, LAND + 0.001);
  const shore = chord.map(([x, z]) => spot(x, z));
  return [
    ...metal(plate(p.water, outline, [cx, cy, cz], [1, 1, 0.012], [-PI / 2, 0, toward])),
    ...shore.flatMap((at, k) => [
      rock(shade(p.stone, 0.72 + (k % 3) * 0.14), [at[0], LAND + 0.006, at[2]], [0.05 + (k % 3) * 0.012, 0.026, 0.044 + (k % 2) * 0.014], k * 1.9, 7),
      ...(k % 2 ? [gem(shade(p.stone, 0.9), [at[0] + 0.024, LAND + 0.008, at[2] + 0.012], [0.026, 0.02, 0.022], [k, k, 0])] : []),
    ]),
  ];
}

export const pool = (p: Paint, wide = 0.62): Piece[] => [
  ...island(p, wide),
  ...metal(drum(p.water, [0, LAND - 0.002, 0], [wide * 0.92, 0.014, wide * 0.92], 0.99)),
];

export const ripple = (p: Paint, at: readonly [number, number], size: number): Piece[] =>
  metal(...[1, 0.64].map((t) => ring(mix(p.bright, '#d9f2ea', 0.4 * t), [at[0], LAND + 0.0075, at[1]], [size * t, size * t, 0.003], [PI / 2, 0, 0])));

export const step = (p: Paint, x: number, z: number, wide: number, high: number, seed: number, deep = wide * 0.86): Piece[] => [
  rock(shade(p.stone, 0.8), [x, LAND + high * 0.32, z], [wide * 1.14, high * 0.7, deep * 1.14], seed, 9),
  rock(shade(p.stone, 1.02), [x, LAND + high * 0.72, z], [wide, high * 0.56, deep], seed + 0.7, 8),
];

export const pebbles = (p: Paint, spots: readonly (readonly [number, number])[], size = 0.036): Piece[] =>
  spots.map(([x, z], k) => gem(shade(p.stone, 0.74 + (k % 4) * 0.12), [x, LAND + size * 0.24, z], [size * (0.8 + (k % 3) * 0.3), size * 0.8, size * (0.9 + (k % 2) * 0.24)], [k, k * 1.7, 0.4]));

export function reeds(at: readonly [number, number], count: number, tall: number, seed: number, spread = 0.045): Piece[] {
  return Array.from({ length: count }, (_, k) => {
    const a = k * 2.4 + seed;
    const r = spread * Math.sqrt((k + 0.3) / count);
    const foot: Vec = [at[0] + sin(a) * r, LAND - 0.004, at[1] + cos(a) * r];
    const long = tall * (0.72 + 0.32 * abs(sin(k * 1.9 + seed)));
    const top: Vec = [foot[0] + sin(a) * long * 0.13, LAND + long, foot[2] + cos(a) * long * 0.13];
    if (k % 3 === 1) {
      const near: Vec = [foot[0] + sin(a) * long * 0.09, LAND + long * 0.76, foot[2] + cos(a) * long * 0.09];
      const far: Vec = [foot[0] + sin(a) * long * 0.115, LAND + long * 0.92, foot[2] + cos(a) * long * 0.115];
      return [tube('#8a8a4c', foot, top, [0.0042, 0.0034, 0.0018]), tube('#5d3a24', near, far, [0.007, 0.0125, 0.0125, 0.008])];
    }
    const elbow: Vec = [foot[0] + sin(a) * long * 0.05, LAND + long * 0.6, foot[2] + cos(a) * long * 0.05];
    const color = ['#6f7f3a', '#8b9a4c', '#55672f'][k % 3];
    return strand(color, flow([foot, elbow, [top[0] + sin(a) * long * 0.12, top[1], top[2] + cos(a) * long * 0.12]], 2), [0.0062, 0.0052, 0.0008]).map((piece) => ({ ...piece, size: [piece.size[0] * 1.5, piece.size[1], piece.size[2] * 0.55] as Vec }));
  }).flat();
}

export function blossom(at: Vec, size: number, tilt: Vec = [0, 0, 0], tint = '#f2dfe2'): Piece[] {
  return set(
    [
      ...[0, 1, 2].flatMap((row) =>
        around(8 - row, (a) => {
          const lift = 0.35 + row * 0.42;
          return feather(row === 0 ? shade(tint, 0.86) : row === 1 ? tint : mix(tint, '#ffffff', 0.5), [sin(a) * cos(lift) * 0.3, 0.05 + sin(lift) * 0.32, cos(a) * cos(lift) * 0.3], [0.25, 0.62 - row * 0.08, 0.07], facing([sin(a) * cos(lift), sin(lift), cos(a) * cos(lift)], [-sin(a) * sin(lift), cos(lift), -cos(a) * sin(lift)]));
        }, row * 0.4),
      ),
      bead('#e6b63c', [0, 0.16, 0], [0.22, 0.22, 0.22]),
    ],
    at,
    tilt,
    size,
  );
}

export function lily(at: readonly [number, number], size: number, spin: number, flower = false, y = LAND + 0.009): Piece[] {
  const outline = around(15, (a): readonly [number, number] => [sin(a) * 0.5, cos(a) * 0.5], 0.22, PI * 2 - 0.44);
  const pad = [plate('#4f7a3c', [...outline, [0, 0.06]], [0, 0, 0], [size, size, 0.007], [-PI / 2, 0, 0], 0.2), ...around(7, (a) => slab('#7fa257', [sin(a) * size * 0.21, 0.0052, cos(a) * size * 0.21], [0.0028, 0.002, size * 0.36], [0, a, 0]), 0.5, PI * 2 - 1)];
  return [...set(pad, [at[0], y, at[1]], [0.02, spin, 0]), ...(flower ? blossom([at[0] + 0.004, y + 0.004, at[1]], size * 0.62) : [])];
}

export const heronFeathers = (at: Vec, long: number, turn: Vec): Piece[] =>
  set([0, 1, 2].map((k) => lock(['#e6ebe8', '#7f929f', '#4c5f6d'][k], [0, 0, k * 0.004], [(k - 1) * long * 0.2, long * (1 - k * 0.14), k * 0.006], 0.028, [0, 0, 1], 0.7)), at, turn);

export const turf = (spots: readonly (readonly [number, number])[], size = 0.05): Piece[] => spots.flatMap(([x, z], k) => sod([x, LAND + 0.004, z], size * (0.8 + (k % 3) * 0.2), k + 1, 15));
export const tufts = (spots: readonly (readonly [number, number])[], tall = 0.09): Piece[] => spots.flatMap(([x, z], k) => grass([x, LAND, z], tall * (0.8 + (k % 3) * 0.22), k));

export const root = (color: string, points: readonly Vec[], thick: number): Piece[] => {
  const path = flow(points, 3);
  return [...strand(color, path, [thick, thick * 0.86, thick * 0.6, thick * 0.2]), ...path.slice(0, -2).filter((_, k) => k % 3 === 1).map((at, k) => bead(shade(color, 0.8), [at[0], at[1] + thick * 0.3, at[2]], [thick * 1.9, thick * 1.7, thick * 1.6], [k, 0, 0]))];
};

export function trunk(color: string, at: Vec, wide: number, tall: number, seed: number): Piece[] {
  return set(
    [
      tube(shade(color, 0.8), [0, 0, 0], [0, tall, 0], [wide * 0.62, wide * 0.46, wide * 0.44]),
      ...around(13, (a, k) => tube(shade(color, 0.82 + (k % 3) * 0.16), [sin(a) * wide * 0.62, 0, cos(a) * wide * 0.62], [sin(a) * wide * 0.43, tall * (0.97 + 0.05 * sin(k * 2.2 + seed)), cos(a) * wide * 0.43], [wide * 0.16, wide * 0.105, wide * 0.1])),
      drum('#c9a877', [0, tall * 0.985, 0], [wide * 0.86, 0.012, wide * 0.86]),
      ...[0.62, 0.36].map((t) => ring('#8f6c44', [0, tall * 0.985 + 0.0065, 0], [wide * t, wide * t, 0.003], [PI / 2, 0, 0])),
      ...sod([wide * 0.4, tall * 0.5, wide * 0.24], wide * 0.3, seed, 8, [0.8, 0, -1.2]),
    ],
    at,
  );
}

export function log(color: string, from: Vec, to: Vec, r: number): Piece[] {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  return set(
    [
      tube(color, [0, 0, 0], [0, long, 0], [r * 0.94, r, r * 0.96]),
      ...around(9, (a, k) => tube(shade(color, 0.78 + (k % 3) * 0.16), [sin(a) * r * 0.92, 0.004, cos(a) * r * 0.92], [sin(a) * r * 0.92, long - 0.004, cos(a) * r * 0.92], [r * 0.2, r * 0.26, r * 0.2])),
      ...[0, long].flatMap((y) => [drum('#cda976', [0, y, 0], [r * 1.86, 0.008, r * 1.86]), ring('#94703f', [0, y, 0], [r * 1.2, r * 1.2, 0.012], [PI / 2, 0, 0]), ring('#94703f', [0, y, 0], [r * 0.6, r * 0.6, 0.012], [PI / 2, 0, 0])]),
    ],
    from,
    facing([to[0] - from[0], to[1] - from[1], to[2] - from[2]], [0, 1, 0.1]),
  );
}

export function planks(p: Paint, at: readonly [number, number], turn: number, count: number, long: number, y = LAND + 0.022): Piece[] {
  return set(
    [
      ...Array.from({ length: count }, (_, k) => slab(shade(p.wood, 0.72 + ((k * 5) % 4) * 0.11), [sin(k * 2.1) * 0.006, 0, (k - (count - 1) / 2) * 0.05], [long * (0.94 + 0.06 * sin(k * 3.1)), 0.018, 0.045], [0, sin(k * 1.7) * 0.03, 0])),
      ...[-1, 1].flatMap((s) => Array.from({ length: count }, (_, k) => gem(p.iron, [s * long * 0.4, 0.01, (k - (count - 1) / 2) * 0.05], [0.009, 0.006, 0.009]))),
      ...[-1, 1].map((s) => slab(shade(p.wood, 0.55), [s * long * 0.38, -0.016, 0], [0.03, 0.022, count * 0.05])),
    ],
    [at[0], y, at[1]],
    [0, turn, 0],
  );
}

export function ashlar(p: Paint, at: Vec, size: Vec, turn: Vec, seed: number): Piece[] {
  const [w, h, d] = size;
  return set(
    [
      slab(shade(p.stone, 0.92 + (seed % 3) * 0.06), [0, 0, 0], size),
      ...[-1, 1].flatMap((s) => [slab(shade(p.stone, 0.76), [s * w * 0.24, h * 0.02, d * 0.5], [0.004, h * 0.4, 0.004], [0, 0, s * 0.5]), slab(shade(p.stone, 1.14), [s * w * 0.12, -h * 0.12, d * 0.5], [w * 0.16, 0.004, 0.004], [0, 0, 0.4 * s])]),
    ],
    at,
    turn,
  );
}
