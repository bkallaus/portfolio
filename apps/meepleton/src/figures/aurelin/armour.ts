import { mix, shade } from '../../avatars/dye.ts';
import { bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, blade, drape, feather, metal, set } from '../kit.ts';
import { glow, lion, type Outline, quill, rimmed, star, tube } from '../parts.ts';
import { tread } from './cloth.ts';
import { type Both, type Frame, held, type Limb, minus, plus, scaled, span, unit } from './frame.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI } = Math;

export const TASSET: Outline = [[-0.42, 0.5], [0.42, 0.5], [0.5, 0.1], [0.4, -0.32], [0, -0.5], [-0.4, -0.32], [-0.5, 0.1]];
export const KITE: Outline = [[0, 0.5], [0.24, 0.47], [0.42, 0.39], [0.5, 0.26], [0.49, 0.08], [0.42, -0.12], [0.28, -0.32], [0.12, -0.46], [0, -0.5], [-0.12, -0.46], [-0.28, -0.32], [-0.42, -0.12], [-0.49, 0.08], [-0.5, 0.26], [-0.42, 0.39], [-0.24, 0.47]];

const oval = (piece: Piece, deep: number): Piece => ({ ...piece, size: [piece.size[0], piece.size[1], piece.size[2] * deep] });

export function lioness(paint: Paint, rows = 4): Piece[] {
  const tones = [paint.gold, shade(paint.gold, 0.74), mix(paint.gold, '#ffe9b0', 0.35)];
  const mane = Array.from({ length: rows }, (_, row) => row).flatMap((row) =>
    around(13 + row * 3, (a, k) => {
      const low = 1 + 0.5 * Math.max(0, -cos(a));
      const r = 0.032 + row * 0.011;
      const long = (0.05 + row * 0.01) * low;
      const root: Vec = [sin(a) * r, 0.012 + cos(a) * r, 0.034 - row * 0.02];
      return held([{ ...feather(tones[(k + row) % 3], [0, long / 2, 0], [0.027 + row * 0.003, long, 0.017]), taper: 0.5, metal: true }], root, [sin(a + 0.24 * sin(k * 2.4)), cos(a + 0.24 * sin(k * 2.4)), -0.35 - row * 0.3], [0, 0, 1])[0];
    }, row * 0.2),
  );
  return [...mane, ...lion(paint.gold, paint.rune).filter((p) => p.form !== 'quill')];
}

export function sun(paint: Paint, radius: number, rays: number, from = 0, sweep = PI * 2, long = 0.06): Piece[] {
  return metal(
    ring(paint.gold, [0, 0, 0], [radius * 2.1, radius * 2.1, 0.022]),
    ring(paint.pale, [0, 0, 0.006], [radius * 1.84, radius * 1.84, 0.012]),
    ...around(rays, (a, k) => {
      const reach = k % 2 ? long * 0.6 : long;
      const at = radius * 1.02 + reach / 2;
      return blade(k % 2 ? paint.gold : paint.pale, [sin(a) * at, cos(a) * at, 0], [k % 2 ? 0.012 : 0.017, reach, 0.011], [0, 0, -a], 0.14);
    }, from, sweep),
  );
}

export function rivets(paint: Paint, at: (a: number) => Vec, count: number, from = 0, sweep = PI * 2, size = 0.0095): Piece[] {
  return metal(...around(count, (a) => bead(paint.pale, at(a), [size, size, size]), from, sweep));
}

export type Chest = { crest?: 'star' | 'lion' | 'rays'; steel?: string; trim?: string; slim?: number };

export function cuirass(paint: Paint, { crest = 'star', steel = paint.steel, trim = paint.gold, slim = 1 }: Chest = {}): Piece[] {
  const w = slim;
  const lame = (k: number): Piece => oval({ ...tube(k % 2 ? shade(steel, 0.88) : steel, [0, 0.012 + k * 0.032, 0], [0, 0.052 + k * 0.032, 0], [0.104 - k * 0.005, 0.1 - k * 0.005, 0.09 - k * 0.004].map((r) => r * w)) }, 0.82);
  return [
    ...metal(
      ...[0, 1, 2].map(lame),
      ...[0, 1, 2].map((k) => oval(tube(trim, [0, 0.011 + k * 0.032, 0], [0, 0.018 + k * 0.032, 0], [0.1055 - k * 0.005, 0.1055 - k * 0.005].map((r) => r * w)), 0.82)),
      oval(tube(steel, [0, 0.098, 0.002], [0, 0.315, -0.002], [0.09, 0.104, 0.115, 0.121, 0.122, 0.112, 0.086, 0.052].map((r) => r * w)), 0.8),
      oval(tube(trim, [0, 0.094, 0.002], [0, 0.11, 0.002], [0.097, 0.1, 0.0975].map((r) => r * w)), 0.82),
      oval(tube(trim, [0, 0.29, -0.002], [0, 0.335, -0.008], [0.077, 0.066, 0.056, 0.063]), 0.95),
      oval(tube(shade(trim, 0.8), [0, 0.282, -0.002], [0, 0.293, -0.002], [0.084, 0.08]), 0.9),
      ...pair(tube(trim, [0.045, 0.288, 0.062], [0.1, 0.226, 0.058], [0.0065, 0.0085, 0.0065])),
      ...pair(tube(trim, [0.1 * w, 0.226, 0.058], [0.108 * w, 0.15, 0.03], [0.0065, 0.0075, 0.005])),
    ),
    ...rivets(paint, (a) => [sin(a) * 0.066, 0.313, -0.005 + cos(a) * 0.063], 9, -1.5, 3),
    ...chestCrest(paint, crest, w),
  ];
}

function chestCrest(paint: Paint, crest: 'star' | 'lion' | 'rays', w: number): Piece[] {
  if (crest === 'lion') return set(lioness(paint), [0, 0.215, 0.112], [-0.06, 0, 0], 0.8);
  const rays = metal(
    ...around(crest === 'rays' ? 11 : 0, (a) => {
      const out: Vec = [sin(a) * 0.066 * w, 0.196 + cos(a) * 0.058, 0.0965 - sin(a) ** 2 * 0.018 - Math.max(0, cos(a)) * 0.012];
      return tube(paint.gold, [sin(a) * 0.024, 0.196 + cos(a) * 0.024, 0.101], out, [0.0035, 0.0058, 0.0025]);
    }),
  );
  return [...rays, ...star(paint.pale, [0, 0.196, 0.103], crest === 'rays' ? 0.066 : 0.088, [-0.06, 0, 0]), ...glow(bead(paint.rune, [0, 0.196, 0.1125], [0.015, 0.015, 0.008]))];
}

export function mailskirt(paint: Paint, long = 0.13, wide = 0.128): Piece[] {
  const rows = Array.from({ length: 6 }, (_, r) => r);
  return [
    oval(tube(paint.mail, [0, 0.03, 0], [0, -long, 0], [0.094, 0.108, wide * 0.96, wide]), 0.84),
    ...rows.flatMap((r) => {
      const t = (r + 0.6) / 6;
      const w = 0.098 + (wide - 0.092) * t;
      return metal(...around(26, (a) => gem(r % 2 ? '#5a5a66' : '#6d6d79', [sin(a) * w, 0.03 - t * (long + 0.03), cos(a) * w * 0.84], [0.026, 0.026, 0.009], [0, a, 0]), (r % 2) * 0.12));
    }),
  ];
}

export function tassets(paint: Paint, spots: readonly number[], size = 1, badge = true): Piece[] {
  return spots.flatMap((a) => {
    const at: Vec = [sin(a) * 0.123, -0.052, cos(a) * 0.104];
    return [
      ...rimmed(paint.gold, paint.steel, TASSET, at, [0.105 * size, 0.142 * size, 0.014], [-0.2, a, a > 0 ? 0.08 : -0.08], 0.9, 0.9),
      ...(badge ? star(paint.pale, [sin(a) * 0.142, -0.054, cos(a) * 0.123], 0.056 * size, [-0.2, a, 0]) : []),
      ...metal(slab(paint.gold, [sin(a) * 0.117, 0.022, cos(a) * 0.098], [0.022, 0.032, 0.01], [0, a, 0])),
    ];
  });
}

export type Cloth = { from: Vec; to: Vec; wide: Both<number>; color?: string; badge?: number; front?: Vec; sway?: number; deep?: number; hem?: string };

export function tabard(paint: Paint, { from, to, wide, color = paint.cloth, badge = 0.52, hem, front = [0, 0, 1], sway = 0, deep = 0.1 }: Cloth): Piece[] {
  const long = span(from, to);
  const sheet = (tone: string, w: number, tall: number, out: number): Piece => ({ ...drape(tone, [0, -tall / 2, out], [w, tall, deep], [0, PI, 0], wide[1] / wide[0], -sway * (wide[1] / w)) });
  const at: Vec = [sway * wide[1] * badge * badge, -long * badge, 0.34 * deep + badge * badge * 0.3 * deep + 0.006];
  return held(
    [...(hem ? [sheet(hem, wide[1], long, 0)] : metal(sheet(paint.gold, wide[1], long, 0))), sheet(color, wide[1] * (hem ? 0.93 : 0.84), long * 0.955, 0.003), ...(badge ? [...star(paint.pale, at, wide[0] * 0.66), ...metal(ring(paint.pale, [at[0], at[1], at[2] - 0.003], [wide[0] * 0.5, wide[0] * 0.5, 0.007]))] : [])],
    from,
    minus(from, to),
    front,
  );
}

export type Greave = { steel?: string; trim?: string; thigh?: string; knee?: 'star' | 'plain' | 'lion'; thin?: number };

export function greave(paint: Paint, frame: Frame, k: 0 | 1, { steel = paint.steel, trim = paint.gold, thigh = steel, knee = 'plain', thin = 1 }: Greave = {}): Piece[] {
  const { top, mid, end } = frame.legs[k];
  const toe = frame.toes[k];
  const fore: Vec = [sin(toe), 0.12, cos(toe)];
  const out = frame.knees[k];
  const shin = span(mid, end);
  const long = span(top, mid);
  const r = (sizes: readonly number[]) => sizes.map((s) => s * thin);
  return [
    ...held([tube(paint.mail, [0, 0, 0], [0, long * 1.05, 0], r([0.046, 0.055, 0.063, 0.066])), ...metal(tube(thigh, [0, long * 0.1, 0.002], [0, long * 0.82, 0.004], r([0.054, 0.062, 0.069, 0.07, 0.066])), tube(trim, [0, long * 0.08, 0.002], [0, long * 0.15, 0.002], r([0.0575, 0.06, 0.0605])), tube(trim, [0, long * 0.16, 0.058 * thin], [0, long * 0.76, 0.066 * thin], [0.003, 0.0075, 0.003]))], mid, minus(top, mid), out),
    ...held(
      [
        ...metal(
          tube(steel, [0, 0, 0.002], [0, shin * 0.92, -0.002], r([0.043, 0.04, 0.0465, 0.0565, 0.0605, 0.055, 0.049])),
          tube(trim, [0, -0.004, 0.002], [0, 0.022, 0.002], r([0.0475, 0.05, 0.0455])),
          tube(trim, [0, shin * 0.76, 0], [0, shin * 0.88, 0], r([0.0585, 0.061, 0.0565])),
          tube(steel, [0, 0.02, 0.036 * thin], [0, shin * 0.78, 0.053 * thin], [0.004, 0.015, 0.018, 0.006]),
          ...pair(tube(trim, [0.026, 0.03, 0.034 * thin], [0.036, shin * 0.72, 0.041 * thin], [0.003, 0.0055, 0.003])),
        ),
        ...star(paint.pale, [0, shin * 0.5, 0.0665 * thin], 0.056, [0.04, 0, 0]),
      ],
      end,
      minus(mid, end),
      fore,
    ),
    ...held(kneecap(paint, knee, trim, steel, thin), plus(mid, scaled(unit(out), 0.012)), plus(minus(top, mid), unit(minus(mid, end))), out),
    ...sabaton(paint, end, toe, frame.pitch[k], steel, trim),
  ];
}

function kneecap(paint: Paint, kind: 'star' | 'plain' | 'lion', trim: string, steel: string, thin: number): Piece[] {
  if (kind === 'lion') return set(lioness(paint), [0, 0, 0.022], [0, 0, 0], 0.56);
  const cop = metal(bead(kind === 'star' ? trim : steel, [0, 0, 0.012], [0.11 * thin, 0.1, 0.092]), ring(trim, [0, 0, 0.006], [0.124 * thin, 0.118, 0.022]), ...pair(drum(trim, [0.054 * thin, 0, -0.004], [0.042, 0.014, 0.042], 0.8, [0, 0, -PI / 2]), bead(paint.pale, [0.063 * thin, 0, -0.004], [0.012, 0.018, 0.018])));
  if (kind === 'plain') return [...cop, ...metal(tube(trim, [0, -0.044, 0.044], [0, 0.044, 0.044], [0.003, 0.0085, 0.003]))];
  return [...cop, ...star(paint.pale, [0, 0, 0.058], 0.062), ...metal(...around(5, (a) => blade(paint.pale, [sin(a) * 0.066, cos(a) * 0.066, 0.008], [0.015, 0.036, 0.01], [0, 0, -a], 0.2), -0.9, 1.8))];
}

function sabaton(paint: Paint, ankle: Vec, toe: number, pitch: number, steel: string, trim: string): Piece[] {
  return tread(
    metal(
      tube(steel, [0, 0.03, -0.006], [0, -0.016, 0.002], [0.041, 0.045, 0.047]),
      bead(steel, [0, -0.02, -0.018], [0.078, 0.06, 0.072]),
      ...[0, 1, 2, 3].map((n) => bead(n % 2 ? trim : steel, [0, -0.012 - n * 0.005, 0.022 + n * 0.02], [0.08 - n * 0.003, 0.054 - n * 0.006, 0.044])),
      bead(trim, [0, -0.031, 0.096], [0.062, 0.036, 0.044]),
      slab(paint.dark, [0, -0.05, 0.026], [0.072, 0.013, 0.156]),
    ),
    ankle,
    toe,
    pitch,
  );
}

export type Vambrace = { steel?: string; trim?: string; under?: string; bare?: string };

export function vambrace(paint: Paint, { top, mid, end }: Limb, { steel = paint.steel, trim = paint.gold, under = paint.mail }: Vambrace = {}): Piece[] {
  const wrist = along(mid, end, 0.82);
  const upper = minus(mid, top);
  const fore = minus(wrist, mid);
  const long = span(mid, wrist);
  return [
    tube(under, top, mid, [0.046, 0.05, 0.045, 0.039]),
    tube(under, mid, end, [0.036, 0.036, 0.03, 0.026]),
    ...metal(tube(steel, along(top, mid, 0.34), along(top, mid, 0.86), [0.05, 0.053, 0.0465]), held([tube(trim, [0, -0.008, 0], [0, 0.008, 0], [0.0485, 0.051, 0.0485])], along(top, mid, 0.84), upper)[0]),
    ...held(metal(bead(trim, [0, 0, -0.006], [0.086, 0.086, 0.09]), blade(paint.pale, [0, 0, -0.058], [0.03, 0.044, 0.026], [-PI / 2, 0, 0], 0.2), ...pair(drum(trim, [0.042, 0, 0], [0.044, 0.012, 0.044], 0.8, [0, 0, -PI / 2]))), mid, minus(top, wrist), minus(minus(mid, top), minus(wrist, mid))),
    ...held(
      metal(
        tube(steel, [0, 0.012, 0], [0, long, 0], [0.041, 0.047, 0.045, 0.039, 0.036, 0.042]),
        tube(trim, [0, 0.01, 0], [0, 0.032, 0], [0.043, 0.047, 0.045]),
        tube(trim, [0, long - 0.016, 0], [0, long + 0.004, 0], [0.0395, 0.0455, 0.0465]),
        ...[0.42, 0.66].map((t) => ring(shade(trim, 0.82), [0, long * t, 0], [0.1 - t * 0.016, 0.1 - t * 0.016, 0.009], [PI / 2, 0, 0])),
      ),
      mid,
      fore,
    ),
  ];
}

export type Pauldron = { steel?: string; trim?: string; badge?: 'star' | 'lion' | 'wing' | 'none'; size?: number };

export function pauldron(paint: Paint, frame: Frame, k: 0 | 1, { steel = paint.steel, trim = paint.gold, badge = 'star', size = 1 }: Pauldron = {}): Piece[] {
  const { top, mid } = frame.arms[k];
  const side = k ? 1 : -1;
  const up = unit(plus(scaled(unit(minus(top, mid)), 0.75), unit(minus(frame.spot([side * 0.02, 0.4, 0]), frame.spot([0, 0, 0])))));
  const outward = minus(frame.spot([side * 0.4, 0.28, 0.12]), frame.spot([0, 0.28, 0]));
  const shell = metal(
    { ...tube(steel, [0, -0.044, 0], [0, 0.05, -0.012], [0.081, 0.0865, 0.082, 0.068, 0.046, 0.018]) },
    tube(trim, [0, -0.053, 0], [0, -0.036, 0], [0.084, 0.0895, 0.0865]),
    ...[0, 1].map((n) => tube(n ? trim : steel, [0, -0.088 - n * 0.026, 0.004], [0, -0.05 - n * 0.026, 0.002], [0.068 - n * 0.006, 0.0755 - n * 0.006, 0.0745 - n * 0.006])),
    ...[-0.9, 0.9].map((a) => tube(trim, [sin(a) * 0.012, 0.047, 0.004], [sin(a) * 0.08, -0.036, cos(a) * 0.078], [0.003, 0.0085, 0.006])),
  );
  const mark: Record<'star' | 'lion' | 'wing' | 'none', Piece[]> = {
    none: [],
    star: star(paint.pale, [0, 0.0, 0.088], 0.074, [-0.28, 0, 0]),
    lion: set(lioness(paint), [0, 0.0, 0.058], [-0.12, 0, 0], 0.78),
    wing: [...metal(...[-3, -2, -1, 0, 1, 2, 3].map((n) => quill(n % 2 ? paint.gold : paint.pale, [n * 0.005, -0.034, 0.09 - Math.abs(n) * 0.004], 0.1 - Math.abs(n) * 0.008, 0.028, [-0.5, 0, -n * 0.36]))), ...star(paint.pale, [0, -0.03, 0.098], 0.046)],
  };
  return held([...shell, ...rivets(paint, (a) => [sin(a) * 0.089, -0.0445, cos(a) * 0.089], 12), ...mark[badge]], plus(top, scaled(up, 0.01)), up, outward, size);
}

export function crestFan(colors: readonly string[], center: Vec, radius: number, from: number, to: number, count: number, tall: number): Piece[] {
  return Array.from({ length: count }, (_, k) => {
    const a = from + ((to - from) * k) / (count - 1);
    return [-1, 0, 1].map((s) => {
      const out: Vec = [s * 0.13, cos(a), sin(a)];
      const reach = tall * (0.86 + 0.14 * sin(k * 2.4 + s));
      const root: Vec = [center[0] + s * 0.004, center[1] + cos(a) * radius, center[2] + sin(a) * radius];
      return held([{ ...quill(colors[(k + s + 3) % colors.length], [0, 0, 0], reach, 0.026, [0, 0, 0], 0), at: [0, reach / 2, 0] }], root, out, [1, 0, 0])[0];
    });
  }).flat();
}

