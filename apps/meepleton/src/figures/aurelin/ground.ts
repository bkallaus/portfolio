import { shade } from '../../avatars/dye.ts';
import { bead, drum, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, metal, set } from '../kit.ts';
import { column, glow, grass, rock, star, tube } from '../parts.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI, sqrt } = Math;

export const STONE = '#7a7872';
export const SOLE = 0.09;
const EARTH = '#4a3b2c';

export type Spot = readonly [number, number];
export type Slate = readonly [number, number, number, number];
export type Site = {
  seed?: number;
  stones: readonly Slate[];
  steps?: readonly (readonly [number, number, number, number])[];
  moss?: readonly Spot[];
  grass?: readonly Spot[];
  rubble?: readonly Spot[];
  rune?: number;
  earth?: string;
};

export const turf = (at: Vec, size: number, seed: number): Piece[] =>
  Array.from({ length: 15 }, (_, k) => {
    const a = k * 2.4 + seed;
    const r = sqrt(k / 15) * size;
    return bead(['#46531f', '#5d6b28', '#38431c', '#737d33'][(k + seed) % 4], [at[0] + sin(a) * r, at[1] + 0.003 * (k % 3), at[2] + cos(a) * r], [0.026, 0.015 + (k % 4) * 0.005, 0.024], [0, a, 0]);
  });

export function flower(color: string, at: Vec, size = 1): Piece[] {
  const top: Vec = [at[0] + 0.004, at[1] + 0.05 * size, at[2]];
  return [tube('#5b6a2a', at, top, [0.002, 0.002]), ...around(5, (a) => bead(color, [top[0] + sin(a) * 0.008 * size, top[1], top[2] + cos(a) * 0.008 * size], [0.011 * size, 0.006 * size, 0.011 * size])), bead('#e0b34f', [top[0], top[1] + 0.003, top[2]], [0.007 * size, 0.007 * size, 0.007 * size])];
}

export function candle(paint: Paint, at: Vec, tall = 0.05, wide = 0.011): Piece[] {
  const [x, y, z] = at;
  return [
    tube(paint.wax, at, [x, y + tall, z], [wide * 1.15, wide, wide * 0.94]),
    ...around(4, (a, k) => bead(shade(paint.wax, 1.04), [x + sin(a) * wide * 0.92, y + tall * (0.78 - k * 0.1), z + cos(a) * wide * 0.92], [wide * 0.62, tall * (0.3 + k * 0.06), wide * 0.62]), tall * 20),
    bead(shade(paint.wax, 0.86), [x, y + wide * 0.25, z], [wide * 3.2, wide * 0.7, wide * 3]),
    ...glow({ form: 'gem', color: '#ef8a20', at: [x, y + tall + wide * 1.15, z], size: [wide * 1.1, wide * 2.6, wide * 1.1] }, bead('#ffd980', [x, y + tall + wide * 0.75, z], [wide * 0.8, wide * 1.2, wide * 0.8])),
  ];
}

export function sigil(paint: Paint, at: Vec, size: number, kind: number): Piece[] {
  const [x, y, z] = at;
  const thin = 0.0045;
  const spokes = [4, 3, 8, 2][kind % 4];
  return glow(
    ring(paint.rune, at, [size, size, 0.004], [PI / 2, 0, 0]),
    ...around(spokes, (a) => slab(paint.rune, [x + sin(a + kind) * size * 0.28, y, z + cos(a + kind) * size * 0.28], [thin, 0.004, size * 0.42], [0, a + kind, 0])),
  );
}

export function plaque(paint: Paint, at: Vec, spin: number, size = 1): Piece[] {
  return set([...metal(ring(paint.gold, [0, 0, 0], [0.12, 0.12, 0.01], [PI / 2, 0, 0])), ...star(paint.pale, [0, 0.002, 0], 0.1, [-PI / 2, 0, 0])], at, [0, spin, 0], size);
}

export function site(paint: Paint, { seed = 0, stones, steps = [], moss = [], grass: blades = [], rubble = [], rune, earth = EARTH }: Site): Piece[] {
  return [
    drum('#17161a', [0, 0.024, 0], [0.66, 0.05, 0.66], 0.94),
    ...metal(drum(shade(paint.gold, 0.8), [0, 0.0475, 0], [0.632, 0.009, 0.632])),
    drum(earth, [0, 0.056, 0], [0.61, 0.022, 0.61], 0.95),
    ...stones.map(([x, z, size, spin], k) => rock(shade(STONE, 0.86 + ((k * 7 + seed) % 5) * 0.07), [x, 0.069 + (k % 3) * 0.002, z], [size, 0.032, size * (0.78 + ((k + seed) % 3) * 0.09)], spin, 5 + ((k + seed) % 3))),
    ...steps.map(([x, z, size, top], k) => rock(shade(STONE, 1.04 - (k % 2) * 0.08), [x, 0.05 + (top - 0.05) / 2 - 0.001, z], [size, top - 0.052, size * 0.9], k * 1.3 + seed, 7)),
    ...rubble.map(([x, z], k) => gem(shade(STONE, 0.8 + (k % 3) * 0.14), [x, 0.076, z], [0.052 + (k % 2) * 0.016, 0.044, 0.048], [k, k * 1.7 + seed, 0.4])),
    ...moss.flatMap(([x, z], k) => turf([x, 0.071, z], 0.042, k + seed)),
    ...blades.flatMap(([x, z], k) => grass([x, 0.064, z], 0.07 + (k % 3) * 0.018, k + seed)),
    ...(rune === undefined ? [] : sigil(paint, [stones[rune][0], 0.0905 + (rune % 3) * 0.002, stones[rune][1]], stones[rune][2] * 0.5, rune + seed)),
  ];
}

export const ruin = (at: Vec, tall: number, wide: number, turn: Vec = [0, 0, 0], tone = 1): Piece[] => column(shade(STONE, tone), at, turn, tall, wide);

export function block(at: Vec, size: Vec, turn: Vec, tone = 1): Piece[] {
  const stone = shade(STONE, tone);
  const [w, h, d] = size;
  return set([slab(stone, [0, 0, 0], size), ...[-1, 1].map((s) => slab(shade(stone, 0.72), [0, s * h * 0.33, 0], [w * 1.006, h * 0.05, d * 1.006]))], at, turn);
}
