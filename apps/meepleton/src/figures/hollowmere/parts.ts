import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, drum, emblemPieces, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, blade, feather, limb, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { add, cross, facing, span, sub, unit } from './frame.ts';

const { cos, sin, PI, sqrt, floor, min, max, abs } = Math;

export type Paint = {
  steel: string;
  pale: string;
  iron: string;
  mail: string;
  cloth: string;
  deep: string;
  bright: string;
  cream: string;
  leather: string;
  strap: string;
  wood: string;
  bark: string;
  stone: string;
  bronze: string;
  rune: string;
  water: string;
};

export function paintOf({ primary, secondary, metal: silver }: Livery): Paint {
  const steel = mix(silver, '#5d6b78', 0.68);
  return {
    steel,
    pale: mix(steel, '#e8ece6', 0.52),
    iron: shade(steel, 0.52),
    mail: '#2b2d31',
    cloth: shade(primary, 0.84),
    deep: shade(primary, 0.54),
    bright: shade(mix(primary, '#6fb39f', 0.42), 0.86),
    cream: mix(secondary, '#c9b98e', 0.3),
    leather: '#6a4630',
    strap: '#3f2a20',
    wood: '#8a6442',
    bark: '#5b4634',
    stone: mix(silver, '#6d6c64', 0.62),
    bronze: '#a9793f',
    rune: mix(primary, '#35e0c0', 0.72),
    water: mix(primary, '#235c6c', 0.45),
  };
}

export function flow(points: readonly Vec[], fine = 4): Vec[] {
  return Array.from({ length: (points.length - 1) * fine + 1 }, (_, n) => {
    const k = min(points.length - 2, floor(n / fine));
    const t = n / fine - k;
    const [a, b, c, d] = [points[max(0, k - 1)], points[k], points[k + 1], points[min(points.length - 1, k + 2)]];
    const blend = (i: 0 | 1 | 2) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3);
    return [blend(0), blend(1), blend(2)];
  });
}

export const strand = (color: string, points: readonly Vec[], radii: readonly number[]): Piece[] => {
  const at = (t: number) => {
    const x = t * (radii.length - 1);
    const k = min(radii.length - 2, floor(x));
    return radii[k] + (radii[k + 1] - radii[k]) * (x - k);
  };
  const last = points.length - 1;
  return points.slice(1).map((p, k) => limb(color, along(points[k], p, -0.12), along(points[k], p, 1.12), 2 * at(k / last), 2 * at((k + 1) / last)));
};

export const bar = (color: string, a: Vec, b: Vec, wide: number, thick: number, front: Vec = [0, 0, 1]): Piece =>
  slab(color, along(a, b, 0.5), [wide, span(sub(b, a)) + wide * 0.45, thick], facing(sub(b, a), front));

export const cord = (color: string, a: Vec, b: Vec, wide: number, thick: number, front: Vec = [0, 0, 1]): Piece => ({ ...blade(color, along(a, b, 0.5), [wide * 1.3, span(sub(b, a)) + wide * 0.5, thick * 1.7], facing(sub(b, a), front), 0.97), metal: false });

export function plait(color: string, path: readonly Vec[], thick: number, silver: string, rings: readonly number[] = [0.9], front: Vec = [0, 0, 1]): Piece[] {
  const points = flow(path, 8);
  const long = points.slice(1).reduce((sum, p, k) => sum + span(sub(p, points[k])), 0);
  const count = max(4, Math.round(long / (thick * 0.5)));
  const at = (t: number): Vec => {
    const x = min(points.length - 1.001, t * (points.length - 1));
    return along(points[floor(x)], points[floor(x) + 1], x - floor(x));
  };
  const heading = (t: number) => facing(sub(at(min(1, t + 0.06)), at(max(0, t - 0.06))), front);
  const links = Array.from({ length: count }, (_, k) => {
    const t = k / count;
    const size = thick * (1 - t * 0.35);
    const side = k % 2 ? 1 : -1;
    return set([bead(k % 3 ? color : shade(color, 0.82), [side * size * 0.25, 0, 0], [size * 0.86, size * 1.42, size * 1.02], [0, 0, side * 0.66])], at(t), heading(t))[0];
  });
  const bands = rings.flatMap((t) => metal(...set([drum(silver, [0, 0, 0], [thick * 1.3, thick * 0.8, thick * 1.3]), drum(shade(silver, 0.7), [0, 0, 0], [thick * 1.36, thick * 0.22, thick * 1.36])], at(t), heading(t))));
  const end = at(1);
  const down = unit(sub(end, at(0.9)));
  return [...links, ...bands, tube(shade(color, 0.9), add(end, down, -thick * 0.2), add(end, down, thick * 1.5), [thick * 0.36, thick * 0.5, thick * 0.08])];
}

export function knot(color: string, spot: (t: number, lift: number) => Vec, front: (t: number) => Vec, waves: number, thick: number, fine = 5): Piece[] {
  const steps = waves * fine;
  return [0, 1].flatMap((phase) => {
    const at = (k: number) => spot(k / steps, sin((k / fine + phase) * PI));
    return Array.from({ length: steps }, (_, k) => cord(color, at(k), at(k + 1), thick, thick * 0.8, front((k + 0.5) / steps)));
  });
}

export const knotRing = (color: string, at: Vec, wide: readonly [number, number], tall: number, waves: number, thick = 0.005, from = 0, sweep = PI * 2): Piece[] =>
  knot(color, (t, lift) => [at[0] + sin(from + sweep * t) * wide[0], at[1] + (lift * tall) / 2, at[2] + cos(from + sweep * t) * wide[1]], (t) => [sin(from + sweep * t), 0, cos(from + sweep * t)], waves, thick);

export const knotLine = (color: string, a: Vec, b: Vec, tall: number, waves: number, thick = 0.005, front: Vec = [0, 0, 1]): Piece[] => {
  const across = unit(cross(front, sub(b, a)));
  return knot(color, (t, lift) => add(along(a, b, t), across, (lift * tall) / 2), () => front, waves, thick);
};

export function spiral(color: string, at: Vec, size: number, turn: Vec = [0, 0, 0], hand = 1, thick = 0.1): Piece[] {
  const spots = Array.from({ length: 17 }, (_, k): Vec => {
    const r = 0.5 - 0.42 * (k / 16);
    const a = (k / 16) * PI * 4.2;
    return [sin(a) * r * hand, cos(a) * r, 0];
  });
  return set(spots.slice(1).map((p, k) => cord(color, spots[k], p, thick, 0.06)), at, turn, size);
}

export const triskele = (color: string, at: Vec, size: number, turn: Vec = [0, 0, 0]): Piece[] =>
  set(around(3, (a) => spiral(color, [sin(a) * 0.27, cos(a) * 0.27, 0], 0.5, [0, 0, -a], 1, 0.13)).flat(), at, turn, size);

const GLYPHS: readonly (readonly (readonly [number, number, number, number])[])[] = [
  [[0, -0.5, 0, 0.5], [0, 0.4, 0.3, 0.1], [0, 0.1, 0.3, -0.2]],
  [[-0.25, -0.5, -0.25, 0.5], [0.25, -0.5, 0.25, 0.5], [-0.25, 0.2, 0.25, -0.2]],
  [[0, -0.5, 0, 0.5], [0, 0.1, 0.28, 0.45], [0, 0.1, -0.28, 0.45]],
  [[-0.25, 0.5, 0.2, 0], [0.2, 0, -0.25, -0.5], [0.2, 0, 0.2, 0.5]],
  [[0, 0.5, 0.3, 0], [0.3, 0, 0, -0.5], [0, -0.5, -0.3, 0], [-0.3, 0, 0, 0.5]],
  [[-0.2, -0.5, -0.2, 0.5], [-0.2, 0.5, 0.25, 0.2], [0.25, 0.2, -0.2, -0.05]],
];

export const glyph = (k: number, color: string, at: Vec, size: number, turn: Vec = [0, 0, 0]): Piece[] =>
  glow(...set(GLYPHS[k % GLYPHS.length].map(([x, y, u, v]) => cord(color, [x, y, 0], [u, v, 0], 0.13, 0.08)), at, turn, size));

export const tower = (color: string, at: Vec, size: number, turn: Vec = [0, 0, 0]): Piece[] =>
  set([...emblemPieces('tower', color, [0, 0, 0], 1), slab(shade(color, 0.35), [0, -0.3, 0.09], [0.16, 0.3, 0.06]), slab(shade(color, 0.35), [0, 0.03, 0.09], [0.08, 0.16, 0.06])], at, turn, size);

export const rivets = (color: string, spots: readonly Vec[], size = 0.011): Piece[] => metal(...spots.map((at) => gem(color, at, [size, size, size])));

export const fluff = (color: string, at: Vec, out: Vec, size: number, seed: number, count = 6): Piece[] =>
  Array.from({ length: count }, (_, k) => {
    const a = k * 2.4 + seed;
    const way = unit(add(unit(out), [sin(a) * 0.55, cos(a * 1.3) * 0.45, cos(a) * 0.55]));
    const long = size * (0.8 + 0.4 * abs(sin(k * 1.9 + seed)));
    return feather(shade(color, 0.72 + ((k + seed) % 4) * 0.13), add(at, way, long * 0.34), [size * 0.34, long, size * 0.16], facing(way, [sin(a), 0.6, cos(a)]));
  });

export const MENHIR: Outline = [[-0.44, -0.5], [0.45, -0.5], [0.5, -0.2], [0.44, 0.12], [0.36, 0.36], [0.17, 0.5], [-0.08, 0.47], [-0.34, 0.38], [-0.45, 0.1], [-0.49, -0.24]];

export function sod(at: Vec, size: number, seed: number, count = 14, tilt: Vec = [0, 0, 0]): Piece[] {
  return set(
    Array.from({ length: count * 4 }, (_, k) => {
      const a = k * 2.4 + seed;
      const t = (k + 0.4) / (count * 4);
      const r = sqrt(t) * size;
      return gem(['#48551f', '#5a6a28', '#37431a', '#6f7d38'][(k + seed) % 4], [sin(a) * r, size * 0.16 * (1 - t) + 0.001 * (k % 3), cos(a) * r], [size * 0.36, size * (0.3 + (k % 3) * 0.1), size * 0.34], [0.4 * sin(k), a, 0.4 * cos(k)]);
    }),
    at,
    tilt,
  );
}

export function fern(at: Vec, long: number, seed: number, fronds = 5, tilt: Vec = [0, 0, 0]): Piece[] {
  const one = (k: number): Piece[] => {
    const a = (k / fronds) * PI * 2 + seed;
    const reach = long * (0.8 + 0.25 * sin(k * 2.3 + seed));
    const curve = (t: number): Vec => [sin(a) * reach * t * 0.8, reach * (1.15 * t - 0.75 * t * t), cos(a) * reach * t * 0.8];
    const out: Vec = [cos(a), 0, -sin(a)];
    const leaves = Array.from({ length: 7 }, (_, n) => (n + 1.4) / 8.4).flatMap((t, n) =>
      [-1, 1].map((s) => {
        const from = curve(t);
        const wide = reach * 0.34 * sin(PI * (0.25 + t * 0.72));
        const to = add(add(from, out, s * wide), sub(curve(t + 0.05), curve(t)), 1.6);
        return feather(n % 2 ? '#64803a' : '#4e6a30', along(from, to, 0.5), [reach * 0.095, span(sub(to, from)), reach * 0.03], facing(sub(to, from), [0, 1, 0.2]));
      }),
    );
    return [...strand('#5d6b32', [0, 0.35, 0.7, 1].map(curve), [reach * 0.026, reach * 0.01]), ...leaves];
  };
  return set(Array.from({ length: fronds }, (_, k) => one(k)).flat(), at, tilt);
}

export const leafy = (at: Vec, size: number, count: number, seed: number, greens: readonly string[] = ['#5f7d38', '#7b9a46', '#48652f', '#93aa58']): Piece[] =>
  Array.from({ length: count }, (_, k) => {
    const y = 1 - (2 * (k + 0.5)) / count;
    const a = k * 2.4 + seed;
    const r = sqrt(1 - y * y);
    const out: Vec = [sin(a) * r, y, cos(a) * r];
    const deep = size * (0.62 + 0.38 * abs(sin(k * 1.7 + seed)));
    return feather(greens[(k + seed) % greens.length], add(at, [out[0], out[1] * 0.72, out[2]], deep), [size * 0.36, size * 0.62, size * 0.1], facing(add(out, [sin(k) * 0.5, 0.35, cos(k * 1.3) * 0.5]), [out[2], 0.6, -out[0]]));
  });

export function stoneGuard(p: Paint, seed: number, runed = true): Piece[] {
  return [
    plate(shade(p.stone, 0.74), MENHIR, [0, 0, -0.012], [0.168, 0.196, 0.046], undefined, 0.45, 0.75),
    plate(shade(p.stone, 1.04), MENHIR, [0, 0.002, 0.01], [0.146, 0.172, 0.04], undefined, 0.45, 0.6),
    ...(runed ? glow(...spiral(p.rune, [0, 0.008, 0.049], 0.074, [0, 0, seed], seed % 2 ? 1 : -1, 0.085)) : tower(shade(p.stone, 0.66), [0, 0, 0.045], 0.08)),
    ...[-1, 0, 1].flatMap((k) => glyph(seed + k + 1, p.rune, [k * 0.036, -0.06, 0.04 - abs(k) * 0.004], 0.022, [0.1, k * 0.35, 0])),
    ...sod([0.004, 0.09, 0.006], 0.036, seed, 12),
    ...sod([-0.05, 0.07, 0.006], 0.026, seed + 1, 8, [0, 0, 0.5]),
    ...sod([0.052, 0.07, 0.012], 0.022, seed + 2, 7, [0, 0, -0.5]),
    ...sod([-0.05, -0.062, 0.02], 0.016, seed + 2, 5, [1.2, 0, 0]),
    ...fern([0.012, 0.094, 0], 0.062, seed, 5),
  ];
}

export function menhir(p: Paint, at: Vec, tall: number, wide: number, spin: number, seed: number, lean = 0.05): Piece[] {
  return set(
    [
      plate(shade(p.stone, 0.86), MENHIR, [0, tall / 2, 0], [wide, tall, wide * 0.52], undefined, 0.16, 0.3),
      plate(shade(p.stone, 0.8), MENHIR, [0, tall / 2, -wide * 0.1], [wide * 0.96, tall * 0.97, wide * 0.46], [0, PI, 0], 0.16, 0.3),
      ...[0.66, 0.47, 0.28].flatMap((t, k) => glyph(seed + k, p.rune, [0.004 * (k - 1), tall * t, wide * 0.345], wide * 0.26)),
      ...glow(ring(p.rune, [0, tall * 0.83, wide * 0.31], [wide * 0.3, wide * 0.3, 0.008])),
      ...triskele(shade(p.stone, 0.5), [0, tall * 0.66, -wide * 0.415], wide * 0.52, [0, PI, 0]),
      ...knotLine(shade(p.stone, 0.5), [-wide * 0.34, tall * 0.3, -wide * 0.405], [wide * 0.34, tall * 0.3, -wide * 0.405], wide * 0.13, 7, wide * 0.028, [0, 0, -1]),
      ...sod([wide * 0.2, tall * 0.42, -wide * 0.4], wide * 0.12, seed + 3, 6, [-1.4, 0, 0]),
      ...sod([0, tall * 0.985, 0], wide * 0.24, seed, 12),
      ...sod([wide * 0.34, tall * 0.8, 0.01], wide * 0.15, seed + 1, 6, [0, 0, -0.8]),
      ...sod([-wide * 0.3, 0.02, wide * 0.24], wide * 0.2, seed + 2, 9),
    ],
    at,
    [lean, spin, lean * 0.8],
  );
}

export function pouch(color: string, silver: string, at: Vec, turn: Vec, size = 1): Piece[] {
  return set(
    [
      bead(color, [0, 0, 0], [0.056, 0.058, 0.036]),
      plate(shade(color, 0.8), [[-0.5, 0.5], [0.5, 0.5], [0.46, 0], [0.2, -0.45], [-0.2, -0.45], [-0.46, 0]], [0, 0.012, 0.016], [0.056, 0.04, 0.008], [-0.14, 0, 0], 0.5, 0.2),
      ...metal(ring(silver, [0, -0.004, 0.0215], [0.015, 0.015, 0.006]), bead(silver, [0, 0.027, 0.004], [0.05, 0.007, 0.03])),
    ],
    at,
    turn,
    size,
  );
}

export const wrapped = (color: string, from: number, to: number, r: number, count: number): Piece[] =>
  Array.from({ length: count }, (_, k) => ring(k % 2 ? color : shade(color, 0.76), [0, from + ((to - from) * (k + 0.5)) / count, 0], [r * 2.36, r * 2.36, ((to - from) / count) * 1.15], [PI / 2 + (k % 2 ? 0.3 : -0.3), 0, 0]));

export function heron(p: Paint, at: Vec, turn: number, size = 1, eel = false): Piece[] {
  const grey = mix(p.steel, '#a9b8c4', 0.55);
  const neck = flow([[0, 0.21, 0.05], [0, 0.25, 0.085], [0, 0.295, 0.055], [0, 0.345, 0.05], [0, 0.375, 0.08]], 3);
  const lay = (s: number) =>
    Array.from({ length: 12 }, (_, k) => {
      const row = floor(k / 4);
      const from: Vec = [s * (0.032 + (k % 4) * 0.004), 0.222 - (k % 4) * 0.014, 0.045 - row * 0.032];
      const to: Vec = [s * 0.018, 0.15 - (k % 4) * 0.012, -0.045 - row * 0.03];
      return feather([grey, shade(grey, 0.8), shade(grey, 0.62)][row], along(from, to, 0.5), [0.022, span(sub(to, from)), 0.006], facing(sub(to, from), [s, 0.3, 0]));
    });
  return set(
    [
      tube(grey, [0, 0.16, -0.075], [0, 0.222, 0.06], [0.01, 0.034, 0.045, 0.04, 0.02]),
      ...lay(1),
      ...lay(-1),
      ...strand('#dfe3de', neck, [0.02, 0.013, 0.012, 0.014]),
      bead('#e8ebe6', [0, 0.382, 0.092], [0.034, 0.034, 0.05]),
      ...pair(bead('#23303c', [0.011, 0.392, 0.086], [0.014, 0.013, 0.052])),
      ...[0, 1, 2].map((k) => feather('#23303c', [0, 0.386 - k * 0.007, 0.035 - k * 0.006], [0.006, 0.062, 0.005], [-1.35 - k * 0.14, 0, 0])),
      tube('#d79a3a', [0, 0.38, 0.112], [0, 0.372, 0.196], [0.01, 0.008, 0.002]),
      ...pair(bead('#f0c84a', [0.0155, 0.387, 0.1], [0.006, 0.009, 0.009]), bead('#15161a', [0.0178, 0.387, 0.1015], [0.004, 0.005, 0.005])),
      ...[0, 1, 2, 3].map((k) => feather('#cfd6d3', [(k - 1.5) * 0.009, 0.185, 0.062], [0.007, 0.06, 0.005], [PI - 0.25, 0, (k - 1.5) * 0.12])),
      ...pair(tube('#8a7a45', [0.015, 0.17, 0], [0.017, 0.085, 0.012], [0.007, 0.0045]), tube('#8a7a45', [0.017, 0.085, 0.012], [0.017, 0, -0.004], [0.0055, 0.004]), ...[-0.5, 0, 0.5].map((a) => tube('#8a7a45', [0.017, 0.003, -0.004], [0.017 + sin(a) * 0.034, 0.002, -0.004 + cos(a) * 0.034], [0.004, 0.002]))),
      ...(eel ? strand('#39483a', flow([[-0.055, 0.35, 0.19], [-0.025, 0.375, 0.182], [0.005, 0.37, 0.18], [0.035, 0.345, 0.185], [0.03, 0.31, 0.19]], 3), [0.003, 0.008, 0.008, 0.007]) : []),
    ],
    at,
    [0, turn, 0],
    size,
  );
}

export function lantern(p: Paint, at: Vec, size = 1, turn: Vec = [0, 0, 0]): Piece[] {
  return set(
    [
      ...metal(
        ring(p.pale, [0, 0.012, 0], [0.03, 0.03, 0.007]),
        drum(p.steel, [0, -0.012, 0], [0.066, 0.03, 0.066], 0.35),
        drum(p.iron, [0, -0.03, 0], [0.072, 0.01, 0.072]),
        ...around(6, (a) => slab(p.steel, [sin(a) * 0.03, -0.062, cos(a) * 0.03], [0.006, 0.062, 0.006], [0, a, 0])),
        ring(p.pale, [0, -0.062, 0], [0.068, 0.068, 0.008], [PI / 2, 0, 0]),
        drum(p.steel, [0, -0.096, 0], [0.07, 0.014, 0.07], 1.1),
        gem(p.pale, [0, -0.11, 0], [0.02, 0.026, 0.02]),
      ),
      ...glow(bead(p.rune, [0, -0.062, 0], [0.042, 0.052, 0.042])),
    ],
    at,
    turn,
    size,
  );
}

export function net(color: string, patch: (u: number, v: number) => Vec, across: number, down: number, thick = 0.0045): Piece[] {
  const at = (i: number, j: number) => patch(i / across, j / down);
  const cords: Piece[] = [];
  for (let i = 0; i <= across; i++)
    for (let j = 0; j <= down; j++) {
      if (i < across && j < down) cords.push(cord(color, at(i, j), at(i + 1, j + 1), thick, thick), cord(shade(color, 0.8), at(i + 1, j), at(i, j + 1), thick, thick));
      if ((i + j) % 2 === 0) cords.push(gem(shade(color, 1.1), at(i, j), [thick * 2.4, thick * 2.4, thick * 2.4]));
    }
  return cords;
}
