import { shade } from '../../avatars/dye.ts';
import { ball, bead, pair, type Piece, ring } from '../../avatars/piece.ts';
import { around, drape, feather, metal, set } from '../kit.ts';
import { star, tube } from '../parts.ts';
import { cord, lathe, token } from './cloth.ts';
import { lock } from './face.ts';
import { candle } from './ground.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI } = Math;

export function cap(paint: Paint, color: string): Piece[] {
  return [
    ...set(
      [
        lathe(shade(color, 0.7), [[0.058, -0.5], [0.0625, -0.2], [0.062, 0.5]], [0, 0.0, 0], [1, 0.022, 1.1]),
        ...around(12, (a, k) => bead(k % 2 ? color : shade(color, 0.9), [sin(a) * 0.046, 0.021 + (k % 3) * 0.002, cos(a) * 0.05], [0.054, 0.034, 0.05], [0, a, 0])),
        ball(color, [0, 0.026, 0], [0.12, 0.05, 0.126]),
        bead(shade(color, 0.7), [0, 0.053, 0], [0.018, 0.012, 0.018]),
      ],
      [0.004, 0.052, -0.012],
      [-0.16, 0, -0.14],
    ),
    ...set(token(paint, [0, 0, 0], 0.028), [0.034, 0.06, 0.052], [-0.1, 0.6, 0]),
  ];
}

export function kerchief(color: string, trim: string): Piece[] {
  return [
    lathe(color, [[0.0595, -0.5], [0.0625, -0.35], [0.061, 0], [0.047, 0.34], [0.016, 0.5]], [0, 0.064, -0.016], [1, 0.07, 1.12], [-0.28, 0, 0]),
    ball(color, [0, 0.03, -0.034], [0.112, 0.1, 0.088]),
    ring(trim, [0, 0.037, -0.006], [0.1355, 0.15, 0.014], [PI / 2 - 0.28, 0, 0]),
    ...around(7, (a) => tube(shade(color, 0.86), [sin(a) * 0.022, 0.094, -0.02], [sin(a) * 0.058, 0.055, -0.02 + cos(a) * 0.05], [0.002, 0.0055, 0.003]), -1.6, 3.2),
    bead(shade(color, 0.85), [0, -0.006, -0.077], [0.034, 0.03, 0.028]),
    ...[-1, 1].map((s) => lock(color, [s * 0.006, -0.012, -0.08], [s * 0.4, -1, -0.3], [0, 0.2, -1], 0.085, 0.034)),
  ];
}

export function strawhat(paint: Paint, band = paint.cloth): Piece[] {
  const straw = '#c9a251';
  return [
    lathe(straw, [[0.05, -0.02], [0.1, -0.2], [0.148, -0.5], [0.15, -0.42], [0.1, 0.02], [0.062, 0.18], [0.058, 0.3]], [0, 0.048, -0.01], [1, 0.05, 1.04]),
    lathe(straw, [[0.06, -0.5], [0.0575, 0], [0.05, 0.4], [0.03, 0.5]], [0, 0.082, -0.012], [1, 0.062, 1.08]),
    ...[0.084, 0.104, 0.124, 0.143].map((r, k) => ring(k % 2 ? shade(straw, 0.8) : shade(straw, 1.12), [0, 0.0475 - k * 0.0058 - k * k * 0.0004, -0.01], [r * 2.1, r * 2.18, 0.01], [PI / 2, 0, 0])),
    ...[0.094, 0.106].map((y, k) => ring(shade(straw, 0.84), [0, y, -0.012], [0.12 - k * 0.012, 0.13 - k * 0.012, 0.007], [PI / 2, 0, 0])),
    lathe(band, [[0.0605, -0.5], [0.0625, 0], [0.0605, 0.5]], [0, 0.066, -0.012], [1, 0.02, 1.08]),
    ...around(14, (a, k) => feather(k % 2 ? straw : shade(straw, 0.82), [sin(a) * 0.153, 0.0245, -0.01 + cos(a) * 0.159], [0.006, 0.026, 0.004], [cos(a) * 1.8, 0, -sin(a) * 1.8])),
  ];
}

export function minercap(paint: Paint): Piece[] {
  return [
    lathe(paint.hide, [[0.0595, -0.5], [0.064, -0.42], [0.0625, 0], [0.05, 0.36], [0.02, 0.5]], [0, 0.072, -0.012], [1, 0.082, 1.1]),
    ...metal(lathe(paint.gold, [[0.062, -0.5], [0.074, -0.3], [0.074, 0.3], [0.062, 0.5]], [0, 0.036, -0.012], [1, 0.012, 1.1]), ...[-0.8, 0, 0.8].map((a) => tube(paint.gold, [sin(a) * 0.063, 0.04, -0.012 + cos(a) * 0.069], [sin(a) * 0.012, 0.112, -0.012 + cos(a) * 0.012], [0.004, 0.006, 0.004])), lathe(paint.gold, [[0.01, -0.5], [0.024, 0.1], [0.026, 0.5]], [0, 0.066, 0.068], [1, 0.022, 1])),
    ...candle(paint, [0, 0.074, 0.068], 0.04, 0.0115),
    ...pair(...candle(paint, [0.066, 0.05, 0.01], 0.026, 0.009)),
    ...star(paint.pale, [0, 0.044, 0.069], 0.032),
  ];
}

export function wimple(paint: Paint, color = paint.cream, trim = paint.gold, long = 0.2): Piece[] {
  const veil = (tone: string, tall: number, out: number): Piece => drape(tone, [0, 0.074 - tall / 2, 0.022 + out], [0.196, tall, 0.27], [0.06, 0, 0], 1.55, 0);
  return [
    ball(color, [0, 0.036, -0.016], [0.124, 0.11, 0.128]),
    veil(color, long * 0.965, -0.003),
    veil(trim, long, 0.0015),
    veil(shade(color, 0.82), long * 0.96, 0.008),
    ...cord(shade(color, 1.05), [[-0.054, -0.02, 0.012], [-0.04, -0.062, 0.028], [0, -0.076, 0.04], [0.04, -0.062, 0.028], [0.054, -0.02, 0.012]], 0.016, 0.016, 4),
    ...metal(ring(paint.gold, [0, 0.05, -0.012], [0.139, 0.149, 0.015], [PI / 2 - 0.16, 0, 0])),
  ];
}

export function headband(paint: Paint, color = paint.crimson): Piece[] {
  return [
    lathe(color, [[0.0605, -0.5], [0.0635, -0.2], [0.0635, 0.2], [0.0605, 0.5]], [0, 0.042, -0.011], [1, 0.022, 1.09], [-0.1, 0, 0]),
    ...set(token(paint, [0, 0, 0], 0.026), [0, 0.05, 0.061], [-0.1, 0, 0]),
    bead(color, [0.02, 0.034, -0.082], [0.028, 0.024, 0.02]),
    ...[-0.3, 0.25].map((s) => lock(color, [0.02, 0.03, -0.084], [s, -1, -0.45], [0, 0.2, -1], 0.1, 0.026)),
  ];
}
