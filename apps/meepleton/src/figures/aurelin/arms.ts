import { mix, shade } from '../../avatars/dye.ts';
import { ball, bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade, feather, metal, set } from '../kit.ts';
import { glow, type Outline, plate, quill, rimmed, star, tube } from '../parts.ts';
import { KITE, lioness, sun } from './armour.ts';
import { cord, lathe, rope } from './cloth.ts';
import { held } from './frame.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI } = Math;

export const TOWER: Outline = [[-0.5, 0.36], [-0.36, 0.42], [-0.2, 0.47], [0, 0.5], [0.2, 0.47], [0.36, 0.42], [0.5, 0.36], [0.5, 0.1], [0.5, -0.16], [0.46, -0.34], [0.26, -0.44], [0, -0.5], [-0.26, -0.44], [-0.46, -0.34], [-0.5, -0.16], [-0.5, 0.1]];
const ROUND: Outline = around(24, (a) => [sin(a) * 0.5, cos(a) * 0.5]);
const HALF: Outline = [[-0.5, 0.42], [-0.2, 0.5], [0.15, 0.32], [0.42, 0.05], [0.5, -0.18], [0.42, -0.42], [0.2, -0.3], [-0.05, -0.24], [-0.5, -0.2]];

export function haft(color: string, low: number, high: number, thick = 0.0115): Piece {
  return tube(color, [0, low, 0], [0, high, 0], [thick, thick * 1.06, thick, thick * 1.04, thick]);
}

export function binding(color: string, low: number, high: number, thick = 0.03): Piece[] {
  const turns = Math.round((high - low) / 0.013);
  return Array.from({ length: turns }, (_, k) => ring(k % 2 ? color : shade(color, 1.2), [0, low + ((k + 0.5) / turns) * (high - low), 0], [thick, thick, 0.012], [PI / 2 + (k % 2 ? 0.35 : -0.35), 0, 0]));
}

export function starmace(paint: Paint): Piece[] {
  const head: Vec = [0, 0.27, 0];
  const spikes: Vec[] = around(8, (a) => [0, 0, a]);
  return [
    haft(paint.wood, -0.14, 0.2),
    ...binding(paint.wine, -0.09, 0.07),
    ...metal(
      tube(paint.gold, [0, -0.18, 0], [0, -0.12, 0], [0.006, 0.018, 0.022, 0.014]),
      ball(paint.pale, [0, -0.185, 0], [0.022, 0.022, 0.022]),
      tube(paint.gold, [0, 0.17, 0], [0, 0.225, 0], [0.015, 0.02, 0.014, 0.026]),
      ball(paint.steel, head, [0.094, 0.094, 0.094]),
      ring(paint.gold, head, [0.108, 0.108, 0.02]),
      ring(paint.gold, head, [0.108, 0.108, 0.02], [0, PI / 2, 0]),
      ...spikes.map(([, , a], k) => blade(k % 2 ? paint.gold : paint.pale, [sin(a) * 0.076, 0.27 + cos(a) * 0.076, 0], [0.03, k % 2 ? 0.058 : 0.084, 0.024], [0, 0, -a], 0.16)),
      ...[-1, 1].map((s) => blade(paint.pale, [0, 0.27, s * 0.07], [0.028, 0.07, 0.026], [(s * PI) / 2, 0, 0], 0.16)),
    ),
    ...glow(...pair(bead(paint.rune, [0.026, 0.296, 0.036], [0.013, 0.013, 0.013]), bead(paint.rune, [0.026, 0.244, 0.036], [0.013, 0.013, 0.013]))),
  ];
}

export function dawnwall(paint: Paint): Piece[] {
  const field = mix(paint.deep, paint.dark, 0.25);
  return [
    ...rimmed(paint.gold, field, TOWER, [0, 0, 0], [0.35, 0.62, 0.02], [0, 0, 0], 0.7, 1.5, 0.86),
    ...metal(
      ...TOWER.map(([x, y]) => bead(paint.pale, [x * 0.326, y * 0.58, 0.015 - x * x * 0.026], [0.013, 0.013, 0.011])),
      ...around(17, (a, k) => {
        const long = k % 2 ? 0.075 : 0.115;
        return blade(k % 2 ? paint.gold : paint.pale, [sin(a) * (0.072 + long / 2), 0.05 + cos(a) * (0.072 + long / 2), 0.027 - Math.abs(sin(a)) ** 2 * long * 0.075], [0.017, long, 0.01], [0, sin(a) * 0.16, -a], 0.12);
      }, -1.62, 3.24),
      ring(paint.gold, [0, 0.05, 0.028], [0.16, 0.16, 0.016]),
      slab(paint.gold, [0, -0.03, 0.026], [0.29, 0.016, 0.01]),
      ...[-2, -1, 0, 1, 2].map((k) => blade(k % 2 ? paint.gold : paint.pale, [k * 0.045, -0.125 + Math.abs(k) * 0.016, 0.028 - k * k * 0.0018], [0.026, 0.16 - Math.abs(k) * 0.03, 0.011], [PI, 0, k * 0.1], 0.2)),
    ),
    ...star(paint.pale, [0, 0.05, 0.034], 0.13),
    ...glow(bead(paint.rune, [0, 0.05, 0.048], [0.024, 0.024, 0.012])),
    ...metal(slab(paint.dark, [0, 0, -0.03], [0.03, 0.18, 0.02])),
  ];
}

export function roundel(paint: Paint, size = 0.36): Piece[] {
  const r = size / 2;
  return [
    ...rimmed(paint.gold, paint.cloth, ROUND, [0, 0, 0], [size, size, 0.024], [0, 0, 0], 1.6, 0.4, 0.84),
    ...metal(
      ...around(16, (a) => bead(paint.pale, [sin(a) * r * 0.92, cos(a) * r * 0.92, 0.014], [0.013, 0.013, 0.012])),
      ...around(12, (a, k) => blade(k % 2 ? paint.gold : paint.pale, [sin(a) * r * 0.62, cos(a) * r * 0.62, 0.034], [0.022, r * 0.42, 0.012], [0, 0, -a], 0.15)),
    ),
    ...set(lioness(paint), [0, 0, 0.084], [0.02, 0, 0], 1.08),
  ];
}

export function kiteshield(paint: Paint, size = 1): Piece[] {
  return set([
    ...rimmed(paint.gold, paint.cloth, KITE, [0, 0, 0], [0.26, 0.4, 0.02], [0, 0, 0], 0.8, 1.1, 0.84),
    ...metal(...KITE.map(([x, y]) => bead(paint.pale, [x * 0.24, y * 0.37, 0.015 - x * x * 0.018], [0.01, 0.01, 0.009])), blade(paint.gold, [0, -0.07, 0.026], [0.02, 0.18, 0.01], [PI, 0, 0], 0.2), slab(paint.gold, [0, 0.05, 0.024], [0.19, 0.013, 0.009])),
    ...star(paint.pale, [0, 0.05, 0.032], 0.13),
  ], [0, 0, 0], [0, 0, 0], size);
}

export function sword(paint: Paint, long = 0.36): Piece[] {
  return [
    ...metal(
      blade('#aeb8c6', [0, 0.05 + long / 2, 0], [0.036, long, 0.013], undefined, 0.84),
      tube(paint.gold, [0, 0.06, 0.0045], [0, long * 0.66, 0.0045], [0.003, 0.0035, 0.002]),
      tube(paint.gold, [-0.066, 0.052, 0], [0, 0.046, 0], [0.008, 0.0075, 0.01]),
      tube(paint.gold, [0.066, 0.052, 0], [0, 0.046, 0], [0.008, 0.0075, 0.01]),
      ...pair(bead(paint.pale, [0.069, 0.053, 0], [0.02, 0.02, 0.02])),
      drum(paint.gold, [0, -0.06, 0], [0.036, 0.016, 0.036], 0.9, [PI / 2, 0, 0]),
    ),
    ...star(paint.pale, [0, -0.06, 0.01], 0.03),
    ...star(paint.pale, [0, 0.047, 0.012], 0.044),
    haft(paint.wine, -0.05, 0.045, 0.0105),
    ...binding(paint.crimson, -0.045, 0.04, 0.025),
    ...glow(...[0, 1, 2].map((k) => slab(paint.rune, [0, 0.13 + k * 0.05, 0.0072], [0.0035, 0.026, 0.002], [0, 0, k % 2 ? 0.4 : -0.4]))),
  ];
}

const cleaver = (paint: Paint, side: number, size: number): Piece[] =>
  metal(
    plate(paint.steel, HALF.map(([x, y]) => [x * side, y] as const), [side * 0.085 * size, 0, 0], [0.17 * size, 0.24 * size, 0.016], undefined, 0.8),
    ...[[0.42, 0.05, 0.5, -0.18], [0.5, -0.18, 0.42, -0.42], [0.15, 0.32, 0.42, 0.05]].map(([ax, ay, bx, by]) => tube('#c4ccd6', [side * (0.085 + ax * 0.17) * size, ay * 0.24 * size, 0], [side * (0.085 + bx * 0.17) * size, by * 0.24 * size, 0], [0.007, 0.007])),
    ...[0.26, 0.06, -0.14].map((y, k) => tube(paint.gold, [0, y * 0.16 * size, 0.011], [side * 0.115 * size, (y - 0.12) * 0.24 * size, 0.013], [0.006, 0.0045, 0.002 + k * 0.0004])),
  );

export function greataxe(paint: Paint, top = 0.4): Piece[] {
  const head: Vec = [0, top, 0];
  return [
    haft(paint.wood, -0.3, top + 0.05, 0.013),
    ...binding(paint.wine, -0.2, -0.06, 0.034),
    ...binding(paint.wine, 0.02, 0.14, 0.034),
    ...set([...cleaver(paint, 1, 1.22), ...cleaver(paint, -1, 1.22)], head),
    ...metal(
      tube(paint.gold, [0, top - 0.13, 0], [0, top - 0.08, 0], [0.016, 0.024, 0.02, 0.028]),
      tube(paint.gold, [0, top - 0.08, 0], [0, top + 0.08, 0], [0.026, 0.03, 0.028]),
      blade(paint.pale, [0, top + 0.13, 0], [0.034, 0.12, 0.026], undefined, 0.2),
      tube(paint.gold, [0, -0.35, 0], [0, -0.29, 0], [0.004, 0.02, 0.024, 0.016]),
    ),
    ...[-1, 1].flatMap((s) => [...star(paint.pale, [0, top, s * 0.034], 0.1), ...glow(bead(paint.rune, [0, top, s * 0.045], [0.022, 0.022, 0.012]))]),
  ];
}

export function bellmaul(paint: Paint, top = 0.34): Piece[] {
  const bell: Outline = [[0.05, 0.1], [0.07, -0.3], [0.096, -0.5], [0.108, -0.5], [0.092, -0.38], [0.075, -0.16], [0.068, 0.1], [0.064, 0.36], [0.05, 0.47], [0.012, 0.5]];
  const side = (s: number): Piece[] =>
    set(
      [
        ...metal(
          lathe(paint.gold, bell, [0, 0, 0], [0.86, 0.15, 0.86]),
          ...[0.42, 0.02, -0.3].map((t, k) => lathe(paint.pale, [[0.055 + k * 0.012, -0.5], [0.062 + k * 0.0115, 0], [0.055 + k * 0.011, 0.5]], [0, t * 0.15, 0], [0.92, 0.012, 0.92])),
          ball(paint.steel, [0, -0.07, 0], [0.062, 0.062, 0.062]),
          ...around(8, (a) => bead(paint.pale, [sin(a) * 0.066, -0.022, cos(a) * 0.066], [0.014, 0.022, 0.014])),
        ),
        ...glow(...around(8, (a) => slab(paint.rune, [sin(a) * 0.061, 0.03, cos(a) * 0.061], [0.005, 0.026, 0.005], [0, a, 0.3]))),
      ],
      [s * 0.125, top, 0],
      [0, 0, (s * PI) / 2],
    );
  return [
    haft(paint.wood, -0.34, top + 0.04, 0.013),
    ...binding(paint.wine, -0.26, -0.08, 0.034),
    ...side(1),
    ...side(-1),
    ...metal(slab(paint.steel, [0, top, 0], [0.12, 0.1, 0.1]), slab(paint.gold, [0, top, 0], [0.036, 0.115, 0.115]), blade(paint.pale, [0, top + 0.1, 0], [0.036, 0.1, 0.03], undefined, 0.2), tube(paint.gold, [0, top - 0.1, 0], [0, top - 0.05, 0], [0.016, 0.024, 0.03]), tube(paint.gold, [0, -0.39, 0], [0, -0.33, 0], [0.004, 0.021, 0.024, 0.016])),
    ...[-1, 1].flatMap((s) => star(paint.pale, [0, top, s * 0.062], 0.086)),
  ];
}

export function lance(paint: Paint, low = -0.5, high = 0.62): Piece[] {
  return [
    haft(paint.wood, low, high, 0.0115),
    ...binding(paint.wine, -0.08, 0.08),
    ...metal(
      tube(paint.gold, [0, low - 0.06, 0], [0, low + 0.02, 0], [0.003, 0.013, 0.018, 0.013]),
      tube(paint.gold, [0, high - 0.06, 0], [0, high + 0.02, 0], [0.013, 0.02, 0.014, 0.022, 0.012]),
      blade('#aeb8c6', [0, high + 0.12, 0], [0.058, 0.22, 0.02], undefined, 0.28),
      tube(paint.pale, [0, high + 0.02, 0.006], [0, high + 0.18, 0.006], [0.005, 0.005, 0.002]),
      ...pair(quill(paint.gold, [0.008, high + 0.01, 0], 0.08, 0.026, [0, 0, -0.95], 0.3), quill(paint.pale, [0.008, high + 0.0, 0.004], 0.06, 0.022, [0, 0, -1.4], 0.3)),
    ),
  ];
}

export function starhalberd(paint: Paint, low = -0.42, high = 0.46): Piece[] {
  return [
    haft(paint.wood, low, high, 0.0115),
    ...binding(paint.wine, -0.07, 0.05),
    ...binding(paint.wine, 0.16, 0.26),
    ...metal(
      tube(paint.gold, [0, low - 0.06, 0], [0, low + 0.02, 0], [0.003, 0.013, 0.018, 0.013]),
      tube(paint.gold, [0, high - 0.06, 0], [0, high + 0.03, 0], [0.013, 0.019, 0.015, 0.024, 0.014]),
      blade('#aeb8c6', [0, high + 0.16, 0], [0.042, 0.27, 0.018], undefined, 0.6),
      plate(paint.steel, HALF, [0.062, high + 0.035, 0], [0.12, 0.19, 0.014], undefined, 0.8),
      ...[[0.42, 0.05, 0.5, -0.18], [0.5, -0.18, 0.42, -0.42], [0.15, 0.32, 0.42, 0.05]].map(([ax, ay, bx, by]) => tube('#c4ccd6', [0.062 + ax * 0.12, high + 0.035 + ay * 0.19, 0], [0.062 + bx * 0.12, high + 0.035 + by * 0.19, 0], [0.0055, 0.0055])),
      blade(paint.pale, [-0.06, high + 0.03, 0], [0.036, 0.11, 0.018], [0, 0, PI / 2 + 0.25], 0.2),
    ),
    ...[-1, 1].flatMap((s) => star(paint.pale, [0, high + 0.03, s * 0.022], 0.066)),
    ...around(9, (a, k) => feather(k % 2 ? paint.crimson : paint.wine, [sin(a) * 0.022, high - 0.09, cos(a) * 0.022], [0.016, 0.09, 0.008], [PI - cos(a) * 0.3, 0, -sin(a) * 0.3])),
  ];
}

export function sunbow(paint: Paint, pull: number, tall = 0.62): Piece[] {
  const h = tall / 2;
  const limb: Vec[] = [[0, 0.04, 0], [0, h * 0.4, -0.012], [0, h * 0.74, -0.05], [0, h * 0.95, -0.115], [0, h * 1.06, -0.1]];
  const other = limb.map(([x, y, z]): Vec => [x, -y, z]);
  const nock: Vec = [0, 0, -pull];
  return [
    ...metal(...rope(paint.gold, limb, 0.0135, 0.0055, 7), ...rope(paint.gold, other, 0.0135, 0.0055, 7)),
    ...cord(paint.crimson, limb.slice(0, 2).map(([x, y, z]): Vec => [x, y, z - 0.004]), 0.0145, 0.012),
    ...cord(paint.crimson, other.slice(0, 2).map(([x, y, z]): Vec => [x, y, z - 0.004]), 0.0145, 0.012),
    haft(paint.wine, -0.045, 0.045, 0.0125),
    ...metal(
      ...[-1, 1].flatMap((s) => [
        ...[0.2, 0.42, 0.62, 0.8].map((t, k) => blade(k % 2 ? paint.gold : paint.pale, [0, s * h * t, [0.034, 0.024, 0.0, -0.04][k]], [0.013, [0.075, 0.068, 0.06, 0.05][k], 0.014], [s * (PI / 2 - 0.25 - t * 0.9), 0, 0], 0.18)),
        ball(paint.pale, [0, s * h * 1.07, -0.1], [0.018, 0.018, 0.018]),
        tube(paint.pale, [0, s * 0.05, 0], [0, s * 0.066, -0.001], [0.018, 0.02, 0.017]),
      ]),
    ),
    ...[-1, 1].map((s) => tube('#e9e2cd', [0, s * h * 1.04, -0.1], nock, [0.0022, 0.0022])),
  ];
}

export function arrow(paint: Paint, long = 0.4, bright = false): Piece[] {
  return [
    haft(paint.wood, 0, long, 0.0042),
    ...(bright ? glow(gem(paint.rune, [0, long + 0.02, 0], [0.026, 0.06, 0.014])) : metal(blade('#aeb8c6', [0, long + 0.02, 0], [0.026, 0.06, 0.01], undefined, 0.3))),
    ...metal(tube(paint.gold, [0, long - 0.03, 0], [0, long, 0], [0.005, 0.0075, 0.004])),
    ...around(3, (a, k) => feather(k ? '#d8cdb0' : paint.crimson, [sin(a) * 0.009, 0.036, cos(a) * 0.009], [0.018, 0.06, 0.003], [0, a + PI / 2, 0])),
  ];
}

export const planted = (paint: Paint, ground: Vec, lean: Vec, long = 0.22): Piece[] => {
  const size = Math.hypot(...lean);
  const top: Vec = [ground[0] + (lean[0] / size) * long, ground[1] + (lean[1] / size) * long, ground[2] + (lean[2] / size) * long];
  return held(arrow(paint, long), top, [-lean[0], -lean[1], -lean[2]]);
};

export function quiver(paint: Paint, shafts = 9): Piece[] {
  return [
    lathe(paint.hide, [[0.026, -0.5], [0.032, -0.44], [0.036, 0], [0.043, 0.46], [0.046, 0.5], [0.036, 0.5], [0.032, 0.3]], [0, 0, 0], [1, 0.27, 0.86]),
    ...metal(...[-0.125, 0.02, 0.122].map((y, k) => lathe(paint.gold, [[0.031 + k * 0.006, -0.5], [0.034 + k * 0.006, 0], [0.031 + k * 0.006, 0.5]], [0, y, 0], [1.08, 0.02, 0.94]))),
    ...star(paint.pale, [0, -0.045, 0.036], 0.062),
    ...Array.from({ length: shafts }, (_, k) => {
      const a = k * 2.4;
      const r = 0.008 + (k % 3) * 0.009;
      return set([haft(paint.wood, -0.05, 0.1, 0.0036), ...around(3, (b, n) => feather(n ? '#d8cdb0' : k % 2 ? paint.crimson : paint.cloth, [sin(b) * 0.009, 0.078, cos(b) * 0.009], [0.018, 0.06, 0.003], [0, b + PI / 2, 0]))], [sin(a) * r, 0.125 + (k % 4) * 0.009, cos(a) * r], [cos(a) * 0.08, 0, -sin(a) * 0.12]);
    }).flat(),
  ];
}

export function wingtip(paint: Paint, side: number, long = 0.2, count = 6): Piece[] {
  return metal(
    ...[0, 1].flatMap((row) =>
      Array.from({ length: count - row }, (_, k) => quill([paint.gold, paint.pale, shade(paint.gold, 0.8)][(k + row) % 3], [side * k * 0.007, -k * 0.013, row * 0.012 + k * 0.002], (long - k * 0.018) * (row ? 0.62 : 1), 0.034, [-0.08, 0, -side * (0.25 + k * 0.27)], side * 0.5)),
    ),
    bead(paint.gold, [0, -0.01, 0.014], [0.036, 0.05, 0.026]),
  );
}

export const halo = (paint: Paint, radius: number, rays: number, long: number, from = -2.1, sweep = 4.2): Piece[] => sun(paint, radius, rays, from, sweep, long);
