import { mix, shade } from '../../avatars/dye.ts';
import type { Emblem } from '../../avatars/livery.ts';
import { bead, dome, drum, emblemPieces, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { aim, along, around, blade, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { bend, coin, crown, GLOW, level, orb, type Paint, PARCHMENT, STEEL, shift, smooth, WOOD } from './parts.ts';

const { sin, cos, PI, hypot, max } = Math;
const DARKLINE = '#2a2321';
const DISC: Outline = around(20, (a): [number, number] => [sin(a) * 0.5, -cos(a) * 0.5]);

export function lens(color: string, points: readonly Vec[], radii: readonly number[], flat = 0.16, fine = 5): Piece[] {
  const path = smooth(points, fine);
  const last = path.length - 1;
  return metal(
    ...path.slice(1).map((b, k): Piece => {
      const a = path[k];
      const [r, s] = [level(radii, k / last), level(radii, (k + 1) / last)];
      const long = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 100;
      return { form: 'turned', color, at: along(a, b, 0.5), size: [1, long, flat], turn: aim(a, b), shape: [[max(0.0005, r * 0.98), -0.0062], [r, -0.005], [s, 0.005], [max(0.0005, s * 0.98), 0.0062]] };
    }),
  );
}

export const cog = (at: Vec, turn: Vec, size: number, color: string, teeth = 9): Piece[] =>
  set(metal(ring(color, [0, 0, 0], [0.84, 0.84, 0.2]), ring(shade(color, 1.2), [0, 0, 0], [0.3, 0.3, 0.26]), ...around(teeth, (a) => slab(color, [sin(a) * 0.43, cos(a) * 0.43, 0], [0.14, 0.16, 0.2], [0, 0, -a])), ...around(4, (a) => slab(shade(color, 0.85), [sin(a) * 0.23, cos(a) * 0.23, 0], [0.07, 0.3, 0.1], [0, 0, -a]))), at, turn, size);

export const buckler = (at: Vec, turn: Vec, size: number, [field, rim]: readonly [string, string], emblem: Emblem, mark: string): Piece[] =>
  set(
    [
      ...metal(plate(rim, DISC, [0, 0, 0], [1, 1, 0.07], undefined, 1.1)),
      plate(field, DISC, [0, 0, 0.035], [0.84, 0.84, 0.07], undefined, 1),
      ...metal(ring(shade(rim, 1.2), [0, 0, 0.035], [1.02, 1.02, 0.07]), ...around(10, (a) => bead(shade(rim, 1.3), [sin(a) * 0.46, cos(a) * 0.46, 0.07], [0.055, 0.055, 0.045])), ...emblemPieces(emblem, mark, [0, 0, 0.12], 0.5)),
      slab(DARKLINE, [0.24, 0.2, 0.095], [0.2, 0.018, 0.02], [0, 0.2, 0.7]),
    ],
    at,
    turn,
    size,
  );

export function chest(at: Vec, turn: Vec, size: number, trim: string, gold: string, open = 0.9): Piece[] {
  const lid: Piece[] = [
    ...[0, 1, 2, 3, 4].map((k) => {
      const a = -PI / 2 + 0.31 + (k / 4) * (PI - 0.62);
      return slab(shade(WOOD, 0.9 + (k % 2) * 0.2), [0, 0.02 + cos(a) * 0.22, 0.31 + sin(a) * 0.3], [1, 0.05, 0.19], [a * 0.92, 0, 0]);
    }),
    ...metal(...[-0.4, 0, 0.4].flatMap((x) => [0, 1, 2, 3, 4].map((k) => {
      const a = -PI / 2 + 0.31 + (k / 4) * (PI - 0.62);
      return slab(trim, [x, 0.02 + cos(a) * 0.24, 0.31 + sin(a) * 0.32], [0.1, 0.05, 0.2], [a * 0.92, 0, 0]);
    }))),
  ];
  return set(
    [
      slab(shade(WOOD, 0.75), [0, 0.22, 0], [0.98, 0.4, 0.58]),
      ...[0.1, 0.24, 0.38].map((y, k) => slab(shade(WOOD, 0.95 + (k % 2) * 0.16), [0, y, 0.285], [1, 0.13, 0.05])),
      ...metal(...pair(slab(trim, [0.44, 0.23, 0], [0.13, 0.48, 0.66])), slab(trim, [0, 0.42, 0.29], [1.04, 0.06, 0.07]), slab(gold, [0, 0.31, 0.33], [0.2, 0.22, 0.05]), ring(gold, [0, 0.24, 0.37], [0.12, 0.14, 0.03]), ...pair(...[0.08, 0.24, 0.38].map((y) => bead(shade(trim, 1.4), [0.44, y, 0.34], [0.05, 0.05, 0.04])))),
      ...set(lid, [0, 0.44, -0.31], [-open, 0, 0]),
      drum(gold, [0, 0.42, 0], [0.8, 0.06, 0.5]),
      ...Array.from({ length: 16 }, (_, k) => coin([sin(k * 2.4) * 0.34 * Math.sqrt(k / 16), 0.47 + 0.05 * cos(k * 1.7), cos(k * 2.4) * 0.2 * Math.sqrt(k / 16)], [sin(k) * 0.6, 0, cos(k * 1.3) * 0.6], gold, 0.15)).flat(),
      ...[0, 1, 2].map((k) => gem(['#9c2430', '#2a6f9c', '#38884a'][k], [-0.2 + k * 0.2, 0.53, 0.06 - (k % 2) * 0.1], [0.12, 0.14, 0.12], [0.3, k, 0.2])),
    ],
    at,
    turn,
    size,
  );
}

export const sword = (at: Vec, turn: Vec, size: number, gold: string, grip = '#4a2323'): Piece[] =>
  set([...metal(blade(STEEL, [0, 0.62, 0], [0.12, 1.1, 0.035], undefined, 0.85), blade(shade(STEEL, 1.2), [0, 0.5, 0], [0.04, 0.8, 0.05], undefined, 0.8), tube(gold, [-0.2, 0.05, 0], [0.2, 0.05, 0], [0.045, 0.028, 0.036, 0.028, 0.045]), orb(gold, [0, -0.28, 0], [0.1, 0.1, 0.1])), tube(grip, [0, -0.24, 0], [0, 0.04, 0], [0.032, 0.038, 0.032])], at, turn, size);

export const toad = (at: Vec, turn: Vec, size: number, gold?: string, skin = '#6d7a3a'): Piece[] =>
  set(
    [
      orb(skin, [0, 0.3, -0.05], [0.8, 0.56, 0.86], [-0.3, 0, 0]),
      orb(shade(skin, 1.08), [0, 0.42, 0.26], [0.72, 0.42, 0.52]),
      orb('#c2b98a', [0, 0.24, 0.26], [0.6, 0.34, 0.42]),
      ...pair(orb(shade(skin, 1.15), [0.22, 0.62, 0.26], [0.24, 0.24, 0.24]), orb('#d9a21a', [0.26, 0.64, 0.33], [0.17, 0.17, 0.14]), orb('#17120f', [0.275, 0.64, 0.39], [0.11, 0.04, 0.05], [0, 0.4, 0]), orb(shade(skin, 0.9), [0.4, 0.18, -0.16], [0.36, 0.34, 0.54], [0, 0.4, 0]), ...bend(skin, [[0.28, 0.26, 0.2], [0.42, 0.14, 0.3], [0.4, 0.03, 0.42]], [0.08, 0.065, 0.05], 3), ...[-0.3, 0, 0.3].map((a) => tube(shade(skin, 1.1), [0.4, 0.03, 0.4], [0.4 + sin(a) * 0.17, 0.02, 0.4 + cos(a) * 0.17], [0.03, 0.035]))),
      ...bend('#38301c', [[-0.31, 0.38, 0.38], [-0.16, 0.34, 0.49], [0, 0.35, 0.53], [0.16, 0.34, 0.49], [0.31, 0.38, 0.38]], [0.012, 0.016, 0.012], 3),
      ...Array.from({ length: 12 }, (_, k) => orb(shade(skin, k % 2 ? 0.75 : 1.25), [sin(k * 2.4) * 0.3, 0.52 + 0.04 * cos(k), -0.14 + cos(k * 2.4) * 0.26], [0.09, 0.07, 0.09])),
      ...(gold ? crown([0, 0.74, 0.14], [0.1, 0, 0.12], 0.36, gold) : []),
    ],
    at,
    turn,
    size,
  );

const MOUND = { wide: 0.86, tall: 0.17 };
const high = (x: number, z: number): number => 0.055 + MOUND.tall * max(0, 1 - ((hypot(x, z) * 2) / MOUND.wide) ** 2.35) ** 0.475;

export const perch = (x: number, z: number, lift = 0.02): Vec => [x, high(x, z) + lift, z];

export function heap(paint: Paint): Piece[] {
  const gold = Array.from({ length: 170 }, (_, k): Piece => {
    const a = k * 2.399;
    const r = 0.415 * Math.sqrt((k + 1) / 171);
    const [x, z] = [sin(a) * r, cos(a) * r];
    const steep = r > 0.36 ? 1.0 : r * 1.3;
    const color = k % 5 ? shade(paint.shine, 0.86 + (k % 4) * 0.09) : mix(paint.shine, '#d6d2c4', 0.7);
    return { ...drum(color, [x, high(x, z) + 0.004 + (k % 3) * 0.004, z], [0.052, 0.009, 0.052], 1, [cos(a) * steep + 0.24 * sin(k * 3), 0, -sin(a) * steep + 0.24 * cos(k * 2)]), metal: true };
  });
  return [dome('#6b5424', [0, 0.055 + MOUND.tall / 2, 0], [MOUND.wide, MOUND.tall, MOUND.wide]), ...gold];
}

export function panelSpot(u: number, v: number, flare: number, sway: number): Vec {
  const side = u * 2 - 1;
  const fold = sin(u * PI * 7 + v * 1.6) * 0.09 * v ** 0.8 + sin(u * PI * 3 + 1) * 0.06 * v;
  return [side * 0.5 * (1 / flare + (1 - 1 / flare) * v) + sway * v * v, 0.5 - v + sin(u * PI * 7) * 0.018 * v, (side * side - 1) * 0.34 - fold - v * v * 0.3];
}

export type Banner = { field: string; trim: string; emblem?: Emblem; mark?: string; at: Vec; size: Vec; turn: Vec; flare?: number; sway?: number; torn?: number };

export function banner({ field, trim, emblem, mark = PARCHMENT, at, size, turn, flare = 1.6, sway = 0, torn = 0.14 }: Banner): Piece[] {
  const spot = (u: number, v: number, lift = 0): Vec => {
    const [x, y, z] = panelSpot(u, v, flare, sway);
    return [x * size[0], y * size[1], z * size[2] - lift];
  };
  const seam = (u: number, count: number) => Array.from({ length: count }, (_, k): Piece => {
    const v = 0.03 + (k / count) * 0.8;
    const [a, b] = [spot(u, v, 0.004), spot(u, v + 0.02, 0.004)];
    return slab(k % 2 ? PARCHMENT : shade(PARCHMENT, 0.8), a, [0.03, 0.0045, 0.009], [aim(a, b)[0], 0, k % 2 ? 0.3 : -0.2]);
  });
  const band = (v: number, wide: number, color: string) => Array.from({ length: 16 }, (_, k): Piece => {
    const [a, b] = [spot(k / 16, v, 0.002), spot((k + 1) / 16, v, 0.002)];
    return slab(color, along(a, b, 0.5), [hypot(b[0] - a[0], b[2] - a[2]) * 1.2, wide, 0.008], [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0]);
  });
  const middle = spot(0.5, 0.45, 0.02);
  const [high0, low0, left0, right0] = [spot(0.5, 0.35), spot(0.5, 0.55), spot(0.36, 0.45), spot(0.64, 0.45)];
  const face: Vec = [Math.atan2(low0[2] - high0[2], high0[1] - low0[1]) * -1, -Math.atan2(right0[2] - left0[2], right0[0] - left0[0]), 0];
  return set(
    [
      { form: 'drape', color: field, at: [0, 0, 0], size, taper: flare, sway, shape: [[torn, 0]] },
      { form: 'drape', color: shade(field, 0.5), at: [0, 0, size[2] * 0.055], size: [size[0] * 0.99, size[1] * 0.985, size[2]], taper: flare, sway, shape: [[torn * 1.1, 0]] },
      ...seam(0.015, 20),
      ...seam(0.985, 20),
      ...band(0.7, 0.03, trim),
      ...band(0.755, 0.011, trim),
      ...band(0.12, 0.02, trim),
      ...(emblem ? emblemPieces(emblem, mark, [0, 0, 0], size[0] * 0.34, true).map((p) => ({ ...p, size: [p.size[0], p.size[1], p.size[2] * 1.3] as Vec })).flatMap((p) => set([p], middle, face)) : []),
    ],
    at,
    turn,
  );
}

export function wisps(from: Vec, tall: number, lit = GLOW): Piece[] {
  const trail = (k: number): Vec[] => [0, 0.25, 0.5, 0.75, 1].map((t): Vec => [from[0] + sin(k * 2.1 + t * 4.4) * 0.075 * (0.4 + t), from[1] + t * tall * (0.75 + 0.25 * sin(k * 3)), from[2] + cos(k * 2.1 + t * 4.4) * 0.06 * (0.4 + t)]);
  return [0, 1, 2].flatMap((k) => {
    const path = trail(k);
    const top = path[path.length - 1];
    return [
      ...glow(...bend(shade(lit, 0.7), path, [0.002, 0.005, 0.0075, 0.01, 0.017], 4)),
      ...glow(orb(lit, shift(top, [0, 0.012, 0]), [0.05, 0.058, 0.046])),
      ...pair(orb('#10240a', [0.011, 0.018, 0.02], [0.014, 0.018, 0.01])).map((p) => ({ ...p, at: shift(top, p.at) })),
      orb('#10240a', shift(top, [0, -0.004, 0.02]), [0.014, 0.014, 0.01]),
    ];
  });
}

export const wrench = (at: Vec, turn: Vec, size: number, color = STEEL): Piece[] =>
  set(metal(tube(color, [0, -0.5, 0], [0, 0.4, 0], [0.06, 0.045, 0.05]), ring(color, [0, -0.56, 0], [0.2, 0.2, 0.09]), ...pair(...bend(color, [[0.02, 0.4, 0], [0.12, 0.46, 0], [0.15, 0.58, 0], [0.09, 0.68, 0]], [0.065, 0.06, 0.055, 0.035], 3)), slab(shade(color, 0.7), [0, 0.1, 0.04], [0.05, 0.5, 0.03])), at, turn, size);

export const mallet = (at: Vec, turn: Vec, size: number, band: string): Piece[] =>
  set([tube(WOOD, [0, -0.6, 0], [0, 0.42, 0], [0.045, 0.05, 0.045]), { form: 'turned', color: '#8a6440', at: [0, 0.42, 0], size: [1, 0.66, 1], turn: [0, 0, PI / 2], shape: [[0.18, -0.5], [0.21, -0.42], [0.2, 0], [0.21, 0.42], [0.18, 0.5]] }, ...metal(...[-0.24, 0.24].map((x) => ring(band, [x, 0.42, 0], [0.45, 0.45, 0.08], [0, PI / 2, 0]))), ...pair(ring('#5a3f28', [0.332, 0.42, 0], [0.24, 0.24, 0.01], [0, PI / 2, 0])), ...[0, 1, 2, 3, 4].map((k) => ring('#7a5a34', [0, -0.5 + k * 0.04, 0], [0.125, 0.125, 0.045], [PI / 2, 0, 0]))], at, turn, size);

export const handsaw = (at: Vec, turn: Vec, size: number): Piece[] =>
  set([...metal(plate(STEEL, [[-0.16, -0.5], [0.16, -0.5], [0.08, 0.5], [-0.16, 0.5]], [0, 0.4, 0], [1, 1, 0.03]), ...Array.from({ length: 15 }, (_, k) => blade(STEEL, [0.165 - k * 0.0052, -0.06 + k * 0.066, 0], [0.05, 0.06, 0.025], [0, 0, -PI / 2], 0.2))), ring(WOOD, [0, -0.2, 0], [0.34, 0.3, 0.09]), slab(WOOD, [0, -0.08, 0], [0.34, 0.08, 0.08])], at, turn, size);

export function hatchet(at: Vec, turn: Vec, size: number, color = STEEL): Piece[] {
  return set([...bend(WOOD, [[0.02, -0.5, 0], [0, -0.2, 0], [0, 0.2, 0], [0.01, 0.5, 0]], [0.036, 0.03, 0.03, 0.034], 3), ...metal(slab(shade(color, 0.72), [0, 0.42, 0], [0.13, 0.17, 0.09]), plate(color, [[-0.5, 0.2], [-0.1, 0.24], [0.36, 0.5], [0.5, 0.1], [0.5, -0.16], [0.34, -0.5], [-0.1, -0.2], [-0.5, -0.16]], [0.17, 0.42, 0], [0.34, 0.36, 0.055]), blade(shade(color, 0.8), [-0.11, 0.42, 0], [0.09, 0.13, 0.06], [0, 0, PI / 2], 0.2)), ...[0, 1, 2].map((k) => ring('#ab915c', [0, 0.27 - k * 0.035, 0], [0.1, 0.1, 0.04], [PI / 2 + 0.1, 0, 0]))], at, turn, size);
}

export const pickaxe = (at: Vec, turn: Vec, size: number, color = STEEL): Piece[] =>
  set([tube(WOOD, [0, -0.6, 0], [0, 0.44, 0], [0.034, 0.036, 0.032, 0.04]), ...lens(color, [[-0.44, 0.24, 0], [-0.24, 0.38, 0], [0, 0.44, 0], [0.24, 0.38, 0], [0.44, 0.24, 0]], [0.004, 0.036, 0.055, 0.036, 0.004], 0.8, 4), ...metal(slab(shade(color, 0.7), [0, 0.44, 0], [0.12, 0.14, 0.12]), bead(shade(color, 1.3), [0, 0.52, 0], [0.05, 0.05, 0.05])), ...[0, 1, 2, 3].map((k) => ring('#ab915c', [0, 0.32 - k * 0.032, 0], [0.095, 0.095, 0.036], [PI / 2 + 0.1, 0, 0]))], at, turn, size);

export const shovel = (at: Vec, turn: Vec, size: number, color = STEEL): Piece[] =>
  set([tube(WOOD, [0, -0.62, 0], [0, 0.3, 0], [0.026, 0.028, 0.027]), tube(WOOD, [-0.09, -0.63, 0], [0.09, -0.63, 0], [0.024, 0.028, 0.024]), ...metal(tube(shade(color, 0.7), [0, 0.2, 0], [0, 0.36, 0], [0.036, 0.034]), plate(color, [[-0.5, 0.5], [0.5, 0.5], [0.48, -0.1], [0.3, -0.38], [0, -0.5], [-0.3, -0.38], [-0.48, -0.1]].map(([x, y]): [number, number] => [x, -y]), [0, 0.5, 0], [0.28, 0.4, 0.045], undefined, -0.8, 0.5), slab(shade(color, 1.2), [0, 0.42, 0.012], [0.03, 0.2, 0.03]))], at, turn, size);

export const coffer = (at: Vec, turn: Vec, size: number, trim: string, gold: string): Piece[] =>
  set(
    [
      slab(shade(WOOD, 0.7), [0, 0.16, 0], [0.98, 0.3, 0.6]),
      ...[0.06, 0.17, 0.27].map((y, k) => slab(shade(WOOD, 0.95 + (k % 2) * 0.18), [0, y, 0.3], [1, 0.1, 0.04])),
      ...around(7, (a, k) => slab(shade(WOOD, 0.9 + (k % 2) * 0.22), [0, 0.32 + cos(a) * 0.17, sin(a) * 0.28], [1, 0.05, 0.17], [a * 0.9, 0, 0]), -1.45, 2.9),
      ...metal(
        ...[-0.42, 0, 0.42].flatMap((x) => around(7, (a) => slab(trim, [x, 0.32 + cos(a) * 0.19, sin(a) * 0.3], [0.12, 0.05, 0.18], [a * 0.9, 0, 0]), -1.45, 2.9)),
        ...[-0.44, 0.44].map((x) => slab(trim, [x, 0.16, 0], [0.12, 0.34, 0.69])),
        slab(trim, [0, 0.33, 0.3], [1.04, 0.05, 0.06]),
        slab(gold, [0, 0.24, 0.335], [0.18, 0.2, 0.04]),
        ring(gold, [0, 0.17, 0.37], [0.12, 0.14, 0.03]),
        ...[-0.44, 0.44].flatMap((x) => [0.07, 0.25].map((y) => bead(shade(trim, 1.4), [x, y, 0.355], [0.05, 0.05, 0.04]))),
      ),
    ],
    at,
    turn,
    size,
  );

export function crystals(at: Vec, turn: Vec, size: number, color: string): Piece[] {
  return set(
    [[0, 0, 0, 1], [0.24, -0.4, 0.1, 0.66], [-0.22, 0.42, 0.06, 0.74], [0.1, -0.16, -0.36, 0.55], [-0.08, 0.1, 0.42, 0.5], [0.36, -0.75, 0.0, 0.4]].flatMap(([x, z, lean, tall], k) => glow({ form: 'blade', color: shade(color, 0.6 + (k % 3) * 0.2), at: [x, tall / 2, z * 0.4], size: [0.24 * tall + 0.05, tall, 0.22 * tall + 0.05], turn: [lean, k, -x * 1.1], taper: 0.72 })),
    at,
    turn,
    size,
  );
}

export function snail(at: Vec, turn: Vec, size: number, brass: string): Piece[] {
  const flesh = '#a59a62';
  const coil = Array.from({ length: 22 }, (_, k): Vec => {
    const a = k * 0.56 + 2.6;
    const r = 0.36 * 0.92 ** k;
    return [0.03 + k * 0.0065, 0.5 + sin(a) * r * 0.98, -0.12 + cos(a) * r];
  });
  const fat = coil.map((_, k) => 0.21 * 0.905 ** k);
  const both = (side: number) => coil.map(([x, y, z]): Vec => [side * x, y, z]);
  return set(
    [
      ...bend(flesh, [[0, 0.05, -0.75], [0, 0.07, -0.45], [0, 0.1, 0], [0, 0.12, 0.34], [0, 0.2, 0.52], [0, 0.36, 0.62]], [0.02, 0.11, 0.2, 0.18, 0.15, 0.13], 4),
      ...bend(shade(flesh, 0.8), [[0.12, 0.02, -0.55], [0.2, 0.02, 0], [0.16, 0.02, 0.36], [0, 0.03, 0.5], [-0.16, 0.02, 0.36], [-0.2, 0.02, 0], [-0.12, 0.02, -0.55]], [0.04, 0.05, 0.04], 3),
      orb(shade(flesh, 1.1), [0, 0.42, 0.66], [0.3, 0.26, 0.28]),
      ...pair(...bend(flesh, [[0.07, 0.5, 0.68], [0.11, 0.64, 0.72], [0.13, 0.76, 0.76]], [0.034, 0.026, 0.024], 3), orb('#e3cf7a', [0.132, 0.79, 0.765], [0.1, 0.1, 0.1]), orb('#17120f', [0.14, 0.79, 0.81], [0.04, 0.06, 0.03]), ...bend(flesh, [[0.05, 0.38, 0.78], [0.08, 0.34, 0.86]], [0.024, 0.016], 2)),
      ...bend('#4a3a20', [[-0.08, 0.38, 0.775], [0, 0.35, 0.8], [0.08, 0.38, 0.775]], [0.006, 0.01, 0.006], 2),
      orb('#6b4c1c', coil[0], [0.44, 0.42, 0.42]),
      ...bend('#7c5a22', both(1), fat, 1),
      ...bend('#7c5a22', both(-1).slice(5), fat.slice(5), 1),
      ...[1, -1].flatMap((side) => bend('#b98f45', both(side).map(([x, y, z], k): Vec => [x + side * fat[k] * 0.8, y + 0.0, z]).slice(1, 18), fat.map((f) => f * 0.24).slice(1, 18), 1)),
      ...metal(ring(brass, [0, 0.27, 0.53], [0.34, 0.34, 0.05], [0.9, 0, 0]), tube(brass, [0, 0.16, 0.66], [0, 0.08, 0.7], [0.03, 0.045, 0.05])),
    ],
    at,
    turn,
    size,
  );
}
