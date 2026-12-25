import { shade } from '../../avatars/dye.ts';
import { ball, bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade as spike, feather, metal, set } from '../kit.ts';
import { glow, type Outline, plate, star, tube } from '../parts.ts';
import { binding, haft } from './arms.ts';
import { sun } from './armour.ts';
import { cord, lathe, rope } from './cloth.ts';
import { held } from './frame.ts';
import { candle } from './ground.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI } = Math;
const EDGE = '#b9c2cc';
const BIT: Outline = [[-0.5, 0.2], [0.1, 0.32], [0.42, 0.5], [0.5, 0], [0.42, -0.5], [0.1, -0.3], [-0.5, -0.2]];

export function mallet(paint: Paint): Piece[] {
  return [
    haft(paint.wood, -0.1, 0.14, 0.0105),
    ...binding(paint.leather, -0.07, 0.05, 0.027),
    lathe(shade(paint.wood, 1.25), [[0.036, -0.5], [0.046, -0.42], [0.052, 0.1], [0.05, 0.4], [0.042, 0.5]], [0, 0.18, 0], [1, 0.115, 1]),
    ...metal(...[-0.03, 0.038].map((y) => lathe(paint.gold, [[0.049, -0.5], [0.053, 0], [0.049, 0.5]], [0, 0.18 + y, 0], [1, 0.014, 1]))),
  ];
}

export function chisel(paint: Paint): Piece[] {
  return [...metal(tube(paint.steel, [0, -0.13, 0], [0, 0, 0], [0.008, 0.0065, 0.0075]), slab(EDGE, [0, -0.135, 0], [0.026, 0.026, 0.008]), ring(paint.gold, [0, 0.058, 0], [0.032, 0.032, 0.01], [PI / 2, 0, 0])), tube(shade(paint.wood, 1.2), [0, -0.01, 0], [0, 0.062, 0], [0.01, 0.013, 0.0145])];
}

export function trowel(paint: Paint): Piece[] {
  return [
    tube(shade(paint.wood, 1.2), [0, -0.05, 0], [0, 0.04, 0], [0.011, 0.013, 0.0095]),
    ...metal(tube(paint.steel, [0, 0.04, 0], [0.0, 0.075, 0.014], [0.006, 0.006]), plate(EDGE, [[-0.36, 0.36], [0, 0.5], [0.36, 0.36], [0.5, 0.1], [0, -0.5], [-0.5, 0.1]], [0, 0.13, 0.014], [0.075, 0.12, 0.006], [0, 0, PI], 0.6)),
    bead('#c9c2b2', [0.0, 0.135, 0.022], [0.05, 0.06, 0.018]),
  ];
}

export function hod(paint: Paint, top = 0.2): Piece[] {
  const brick = ['#8f7f70', '#a28f7c', '#7d7064'];
  const board = shade(paint.wood, 1.1);
  return [
    haft(paint.wood, -0.36, top, 0.0115),
    ...metal(tube(paint.gold, [0, top - 0.05, 0], [0, top - 0.01, 0], [0.014, 0.02, 0.03])),
    ...set(
      [
        ...pair(slab(board, [0.05, 0.03, 0], [0.012, 0.14, 0.24], [0, 0, -0.72]), ...metal(slab(paint.gold, [0.098, 0.074, 0], [0.018, 0.014, 0.244], [0, 0, -0.72]))),
        slab(shade(board, 0.85), [0, 0.028, -0.115], [0.12, 0.08, 0.012]),
        ...[-0.075, 0, 0.075].flatMap((z, k) => [slab(brick[k], [0, 0.036, z], [0.062, 0.042, 0.066], [0, 0.05 * k, 0]), slab(brick[(k + 1) % 3], [-0.032, 0.08, z], [0.062, 0.042, 0.066], [0, 0.06, 0.05]), slab(brick[(k + 2) % 3], [0.033, 0.082, z + 0.004], [0.062, 0.042, 0.066], [0, -0.08, -0.05])]),
        slab(brick[1], [0.0, 0.124, 0.02], [0.062, 0.042, 0.07], [0, 0.4, 0]),
        slab(brick[0], [-0.004, 0.124, -0.06], [0.062, 0.042, 0.066], [0, -0.3, 0]),
      ],
      [0, top, 0],
    ),
  ];
}

export function fellingaxe(paint: Paint, low = -0.16, top = 0.34, size = 1): Piece[] {
  return [
    haft(shade(paint.wood, 1.1), low, top + 0.04, 0.0115),
    ...binding(paint.leather, low + 0.02, low + 0.1, 0.029),
    ...metal(
      ...set([plate(paint.steel, BIT, [0.055, 0, 0], [0.12, 0.13, 0.022], undefined, 0.5), tube(EDGE, [0.105, 0.064, 0], [0.116, 0, 0], [0.007, 0.008]), tube(EDGE, [0.116, 0, 0], [0.105, -0.064, 0], [0.008, 0.007]), slab(paint.steel, [-0.018, 0, 0], [0.05, 0.05, 0.036])], [0, top, 0], [0, 0, 0], size),
      tube(paint.gold, [0, top - 0.05, 0], [0, top - 0.03, 0], [0.014, 0.017, 0.014]),
    ),
    ...[-1, 1].flatMap((s) => star(paint.pale, [0.034, top, s * 0.017], 0.036)),
  ];
}

export function pick(paint: Paint, low = -0.2, top = 0.3): Piece[] {
  const arc = (s: number): Vec[] => [[0, top, 0], [s * 0.07, top + 0.002, 0], [s * 0.13, top - 0.022, 0], [s * 0.18, top - 0.066, 0]];
  return [haft(shade(paint.wood, 1.1), low, top + 0.04, 0.012), ...binding(paint.leather, low + 0.02, low + 0.12, 0.03), ...metal(...rope(paint.steel, arc(1), 0.018, 0.004, 4), ...rope(paint.steel, arc(-1), 0.018, 0.004, 4), slab(paint.steel, [0, top, 0], [0.056, 0.042, 0.044]), ring(paint.gold, [0, top - 0.032, 0], [0.036, 0.036, 0.016], [PI / 2, 0, 0]))];
}

export function lantern(paint: Paint, flame = '#f09a2c'): Piece[] {
  return [
    ...metal(
      ring(paint.gold, [0, -0.03, 0], [0.05, 0.06, 0.01]),
      lathe(paint.gold, [[0.05, -0.5], [0.048, -0.2], [0.02, 0.35], [0.008, 0.5]], [0, -0.075, 0], [1, 0.05, 1]),
      lathe(paint.gold, [[0.03, -0.5], [0.05, -0.3], [0.05, 0.3], [0.042, 0.5]], [0, -0.19, 0], [1, 0.024, 1]),
      ...around(6, (a) => tube(paint.gold, [sin(a) * 0.044, -0.185, cos(a) * 0.044], [sin(a) * 0.044, -0.095, cos(a) * 0.044], [0.0042, 0.0042])),
      ...around(6, (a) => spike(paint.pale, [sin(a) * 0.052, -0.09, cos(a) * 0.052], [0.012, 0.026, 0.008], [cos(a) * 0.6, 0, -sin(a) * 0.6], 0.2)),
    ),
    ...glow(ball(flame, [0, -0.142, 0], [0.052, 0.07, 0.052]), ball('#ffd980', [0, -0.146, 0.004], [0.036, 0.05, 0.05])),
  ];
}

export function crystal(color: string, at: Vec, size: number, seed = 0): Piece[] {
  return [...glow(...around(5, (a, k) => ({ ...spike(shade(color, k % 2 ? 0.55 : 0.8), [at[0] + sin(a) * size * 0.14, at[1] + size * (k ? 0.3 : 0.5), at[2] + cos(a) * size * 0.14], [size * 0.24, size * (k ? 0.6 + (k % 3) * 0.12 : 1), size * 0.22], [cos(a) * (k ? 0.42 : 0.05), a, -sin(a) * (k ? 0.42 : 0.05)], 0.62) }), seed))];
}

export function scythe(paint: Paint): Piece[] {
  const blade: Piece = { form: 'quill', color: '#a4aeba', at: [0, 0.22, 0], size: [0.078, 0.44, 0.016], sway: 2.7 };
  return [
    ...rope(shade(paint.wood, 1.1), [[0.03, -0.62, 0], [-0.01, -0.3, 0], [0.0, 0, 0], [0.012, 0.3, 0], [0, 0.56, 0]], 0.0115, 0.0115, 4),
    ...metal(
      ...held([blade], [0, 0.56, 0], [1, 0.45, 0.04]),
      tube(paint.gold, [0, 0.52, 0], [0, 0.585, 0], [0.015, 0.02, 0.018]),
    ),
    ...star(paint.pale, [0, 0.555, 0.019], 0.04),
    haft(paint.leather, -0.05, 0.05, 0.0145),
  ];
}

export function sheaf(at: Vec, up: Vec, size = 1): Piece[] {
  const straw = ['#c9a04a', '#b78a38', '#dbb866'];
  const stalks = Array.from({ length: 46 }, (_, k) => {
    const a = k * 2.4;
    const r = Math.sqrt(k / 46);
    const low: Vec = [sin(a) * r * 0.05, -0.16, cos(a) * r * 0.05];
    const mid: Vec = [sin(a) * r * 0.028, 0, cos(a) * r * 0.028];
    const top: Vec = [sin(a) * r * 0.085, 0.16 + (k % 5) * 0.012, cos(a) * r * 0.085];
    const tint = straw[k % 3];
    const ear = [0, 1, 2].map((n) => gem(shade(tint, 1.06), [top[0] * (1 + n * 0.13), top[1] + n * 0.016, top[2] * (1 + n * 0.13)], [0.0155, 0.026, 0.0155], [cos(a) * 0.4 * r, a, -sin(a) * 0.4 * r]));
    return [rodOf(tint, low, mid), rodOf(tint, mid, top), ...ear];
  }).flat();
  return held([...stalks, ring('#7c5a2c', [0, 0, 0], [0.074, 0.074, 0.034], [PI / 2, 0, 0])], at, up, [0, 0, 1], size);
}

const rodOf = (color: string, a: Vec, b: Vec): Piece => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return held([slab(color, [0, 0, 0], [0.006, long, 0.006])], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])[0];
};

export function pitchfork(paint: Paint, low = -0.5, top = 0.46): Piece[] {
  const prong = (x: number): Vec[] => [[0, top, 0], [x * 0.8, top + 0.03, 0.004], [x, top + 0.09, 0.012], [x * 0.94, top + 0.2, 0.0]];
  return [haft(shade(paint.wood, 1.1), low, top, 0.0115), ...metal(tube(paint.gold, [0, top - 0.06, 0], [0, top + 0.01, 0], [0.013, 0.017, 0.013]), ...[-0.055, 0.0, 0.055].flatMap((x) => rope(paint.steel, prong(x), 0.0078, 0.003, 3)))];
}

export function basket(color: string, size: number): Piece[] {
  const rows = [0, 1, 2, 3, 4, 5, 6];
  return [
    lathe(shade(color, 0.7), [[0.4, -0.5], [0.46, 0], [0.5, 0.46], [0.46, 0.46], [0.42, 0.1]], [0, 0, 0], [size, size * 0.62, size]),
    ...rows.map((r) => ring(r % 2 ? color : shade(color, 1.16), [0, size * (-0.27 + r * 0.09), 0], [size * (0.94 + r * 0.03), size * (0.94 + r * 0.03), size * 0.12], [PI / 2, 0, 0])),
    ...around(14, (a) => slab(shade(color, 0.86), [sin(a) * size * 0.49, 0, cos(a) * size * 0.49], [size * 0.045, size * 0.58, size * 0.03], [cos(a) * 0.09, a, -sin(a) * 0.09])),
  ];
}

export function turnip(at: Vec, size: number, color = '#a4577c'): Piece[] {
  return [bead('#e6dcc6', [at[0], at[1] - size * 0.1, at[2]], [size, size * 0.9, size]), bead(color, [at[0], at[1] + size * 0.16, at[2]], [size * 0.95, size * 0.6, size * 0.95]), ...around(4, (a) => feather('#637a31', [at[0] + sin(a) * size * 0.2, at[1] + size * 0.85, at[2] + cos(a) * size * 0.2], [size * 0.3, size * 1.1, size * 0.1], [cos(a) * 0.4, a, -sin(a) * 0.4]))];
}

export function goose(at: Vec, spin: number, size = 1): Piece[] {
  const white = '#e9e4d8';
  return set(
    [
      ball(white, [0, 0.085, 0], [0.1, 0.09, 0.16], [-0.12, 0, 0]),
      ...pair(...[0, 1, 2, 3].map((k) => ({ ...feather(k % 2 ? '#d3ccbc' : '#f1ece0', [0.046 + k * 0.002, 0.095 - k * 0.008, -0.03 - k * 0.012], [0.036, 0.11, 0.012], [-1.62 - k * 0.06, 0, 0.14]) }))),
      ...[-1, 0, 1].map((s) => feather(white, [s * 0.016, 0.105, -0.092], [0.03, 0.06, 0.01], [-1.15, 0, -s * 0.25])),
      ...rope(white, [[0, 0.1, 0.055], [0, 0.145, 0.085], [0, 0.195, 0.078], [0, 0.222, 0.092]], 0.027, 0.018, 4),
      ball(white, [0, 0.23, 0.1], [0.04, 0.038, 0.05]),
      { ...tube('#d98b34', [0, 0.226, 0.12], [0, 0.22, 0.155], [0.012, 0.009, 0.005]) },
      ...pair(bead('#191516', [0.0165, 0.236, 0.108], [0.007, 0.008, 0.007])),
      ...pair(tube('#d98b34', [0.022, 0.05, 0.004], [0.022, 0.004, 0.008], [0.005, 0.005]), bead('#d98b34', [0.022, 0.004, 0.02], [0.028, 0.007, 0.036])),
    ],
    at,
    [0, spin, 0],
    size,
  );
}

export function logs(paint: Paint, count: readonly number[], long = 0.3, thick = 0.05): Piece[] {
  const bark = shade(paint.wood, 0.78);
  return count.flatMap((n, row) =>
    Array.from({ length: n }, (_, k) => {
      const at: Vec = [0, row * thick * 0.84, (k - (n - 1) / 2) * thick];
      const turn: Vec = [0, 0, PI / 2 + 0.03 * sin(k * 3 + row)];
      const size = thick * (0.92 + 0.12 * sin(k * 2.3 + row));
      return set([drum(k % 2 ? bark : shade(bark, 1.16), [0, 0, 0], [size, long, size], 0.97), ...[-1, 1].flatMap((s) => [drum('#c29a63', [0, s * long * 0.499, 0], [size * 0.82, 0.006, size * 0.82]), ring('#96703f', [0, s * long * 0.503, 0], [size * 0.5, size * 0.5, 0.004], [PI / 2, 0, 0])])], at, turn);
    }).flat(),
  );
}

export function stump(paint: Paint, at: Vec, wide: number, tall: number): Piece[] {
  const bark = shade(paint.wood, 0.72);
  return set(
    [
      lathe(bark, [[0.62, -0.5], [0.52, -0.3], [0.48, 0.1], [0.485, 0.5]], [0, tall / 2, 0], [wide, tall, wide]),
      ...around(13, (a, k) => tube(shade(bark, 0.86 + (k % 3) * 0.16), [sin(a) * wide * 0.6, 0.0, cos(a) * wide * 0.6], [sin(a) * wide * 0.47, tall * (0.94 + 0.05 * sin(k * 2)), cos(a) * wide * 0.47], [wide * 0.09, wide * 0.07, wide * 0.06])),
      drum('#c79f68', [0, tall * 1.0, 0], [wide * 0.92, 0.012, wide * 0.92]),
      ...[0.7, 0.46, 0.22].map((r) => ring('#a07a48', [0, tall + 0.0055, 0], [wide * r, wide * r, 0.004], [PI / 2, 0, 0])),
    ],
    at,
  );
}

export const chips = (spots: readonly (readonly [number, number])[]): Piece[] => spots.map(([x, z], k) => slab(k % 2 ? '#d1ab74' : '#b88d55', [x, 0.076, z], [0.034, 0.008, 0.02], [0.2 * sin(k), k * 1.7, 0.2]));

export function reliquary(paint: Paint): Piece[] {
  const wood = '#5b2f2a';
  return [
    slab(wood, [0, 0, 0], [0.17, 0.14, 0.09]),
    plate(wood, [[-0.5, -0.5], [0.5, -0.5], [0.5, -0.2], [0, 0.5], [-0.5, -0.2]], [0, 0.105, 0], [0.18, 0.08, 0.09]),
    ...metal(
      ...pair(slab(paint.gold, [0.083, 0, 0.042], [0.014, 0.146, 0.016]), slab(paint.gold, [0.083, 0, -0.042], [0.014, 0.146, 0.016]), slab(paint.gold, [0.046, 0.112, 0], [0.115, 0.012, 0.106], [0, 0, -0.56])),
      ...[-0.064, 0.064].map((y) => slab(paint.gold, [0, y, 0], [0.178, 0.013, 0.098])),
      ball(paint.pale, [0, 0.158, 0], [0.026, 0.026, 0.026]),
    ),
    ...set(sun(paint, 0.034, 12, 0, 2 * PI, 0.026), [0, 0.0, 0.05]),
    ...set(sun(paint, 0.034, 12, 0, 2 * PI, 0.026), [0, 0.0, -0.05]),
    ...glow(ball(paint.rune, [0, 0, 0.05], [0.036, 0.036, 0.016]), ball(paint.rune, [0, 0, -0.05], [0.036, 0.036, 0.016])),
  ];
}

export function tome(paint: Paint, size = 1): Piece[] {
  const page = '#e2d2a8';
  const half = (s: number): Piece[] => [
    slab(paint.wine, [s * 0.062, -0.008, 0], [0.13, 0.01, 0.17], [0, 0, s * 0.16]),
    ...[0, 1, 2].map((k) => slab(shade(page, 0.86 + k * 0.07), [s * (0.058 - k * 0.002), 0.002 + k * 0.007, 0], [0.116 - k * 0.004, 0.008, 0.156], [0, 0, s * (0.16 - k * 0.03)])),
    ...[0, 1, 2, 3, 4, 5].map((k) => slab('#54422e', [s * (0.058 + (k % 2) * 0.004), 0.0225 + s * 0, -0.052 + k * 0.02], [0.078 - (k % 3) * 0.012, 0.0018, 0.005], [0, 0, s * 0.1])),
    ...metal(...[-0.075, 0.075].map((z) => bead(paint.gold, [s * 0.12, 0.004, z], [0.022, 0.016, 0.022]))),
  ];
  return set([...half(1), ...half(-1), ...glow(ring(paint.rune, [-0.058, 0.0245, 0.066], [0.03, 0.03, 0.003], [PI / 2, 0, 0])), slab(paint.crimson, [0.004, 0.012, 0.1], [0.012, 0.003, 0.08], [0.5, 0, 0])], [0, 0, 0], [0, 0, 0], size);
}

export function halostaff(paint: Paint, low = -0.62, top = 0.42): Piece[] {
  return [
    haft(shade(paint.wood, 0.9), low, top, 0.0125),
    ...binding(paint.wine, -0.06, 0.06, 0.032),
    ...metal(tube(paint.gold, [0, low - 0.02, 0], [0, low + 0.04, 0], [0.012, 0.017, 0.013]), tube(paint.gold, [0, top - 0.06, 0], [0, top + 0.02, 0], [0.013, 0.023, 0.015, 0.026, 0.012])),
    ...set(sun(paint, 0.066, 14, 0, 2 * PI, 0.052), [0, top + 0.085, 0]),
    ...star(paint.pale, [0, top + 0.085, 0.004], 0.112),
    ...star(paint.pale, [0, top + 0.085, -0.004], 0.112, [0, PI, 0]),
    ...glow(ball(paint.rune, [0, top + 0.085, 0], [0.028, 0.028, 0.03])),
  ];
}

export function candlestaff(paint: Paint, low = -0.6, top = 0.36): Piece[] {
  const arms = around(6, (a): Vec => [sin(a) * 0.092, top + 0.055, cos(a) * 0.092]);
  return [
    haft(shade(paint.wood, 0.9), low, top, 0.0125),
    ...binding(paint.wine, -0.06, 0.06, 0.032),
    ...metal(
      tube(paint.gold, [0, low - 0.02, 0], [0, low + 0.04, 0], [0.012, 0.017, 0.013]),
      tube(paint.gold, [0, top - 0.06, 0], [0, top + 0.05, 0], [0.013, 0.026, 0.016, 0.03, 0.012]),
      ...arms.flatMap((arm) => cord(paint.gold, [[0, top - 0.02, 0], [arm[0] * 0.55, top - 0.03, arm[2] * 0.55], [arm[0], top + 0.0, arm[2]], arm], 0.0075, 0.0055, 3)),
      ...arms.map((arm) => lathe(paint.gold, [[0.008, -0.5], [0.022, 0.2], [0.024, 0.5]], arm, [1, 0.018, 1])),
      ring(paint.gold, [0, top + 0.02, 0], [0.2, 0.2, 0.014], [PI / 2, 0, 0]),
    ),
    ...arms.flatMap((arm, k) => candle(paint, [arm[0], arm[1] + 0.008, arm[2]], 0.045 + (k % 3) * 0.013, 0.0105)),
    ...candle(paint, [0, top + 0.05, 0], 0.095, 0.014),
  ];
}
