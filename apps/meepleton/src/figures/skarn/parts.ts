import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { ball, bead, drum, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { aim, along, around, blade, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';

const { sin, cos, hypot, PI, max, min, floor } = Math;

export const BONE = '#c8b88a';
export const OLD_BONE = '#a59266';
export const IRON = '#6a6f70';
export const STEEL = '#8d9494';
export const RUST = '#8f5230';
export const ROPE = '#ab915c';
export const WOOD = '#76543a';
export const DARK = '#2b241f';
export const GLOW = '#38a512';
export const LEATHER = '#6b4529';
export const PARCHMENT = '#cdb988';

export type Paint = { olive: string; moss: string; deep: string; pale: string; brass: string; shine: string };

export const paintOf = ({ primary, secondary, metal: tin }: Livery): Paint => ({
  olive: mix(primary, '#66792c', 0.4),
  moss: shade(primary, 0.76),
  deep: mix(shade(primary, 0.5), '#2a3328', 0.35),
  pale: secondary,
  brass: mix(tin, '#b98a2e', 0.55),
  shine: mix(tin, '#e8c768', 0.65),
});

export const locate = (point: Vec, at: Vec, turn: Vec = [0, 0, 0], scale = 1): Vec => set([bead('#000000', point, [1, 1, 1])], at, turn, scale)[0].at;
export const shift = ([x, y, z]: Vec, [a, b, c]: Vec): Vec => [x + a, y + b, z + c];

export const smooth = (points: readonly Vec[], fine = 4): Vec[] =>
  Array.from({ length: (points.length - 1) * fine + 1 }, (_, n) => {
    const k = min(points.length - 2, floor(n / fine));
    const t = n / fine - k;
    const [a, b, c, d] = [points[max(0, k - 1)], points[k], points[k + 1], points[min(points.length - 1, k + 2)]];
    const axis = (i: number) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3);
    return [axis(0), axis(1), axis(2)];
  });

export const level = (values: readonly number[], t: number): number => {
  const at = min(values.length - 1.0001, max(0, t * (values.length - 1)));
  const k = floor(at);
  return values[k] + (values[k + 1] - values[k]) * (at - k);
};

const EVEN = 100;
const THIN = 0.0158;
const link = (color: string, a: Vec, b: Vec, from: number, to: number): Piece => ({
  form: 'turned',
  color,
  at: along(a, b, 0.5),
  size: [1, hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * EVEN, 1],
  turn: aim(a, b),
  shape: max(from, to) < THIN ? [[from, -0.7 / EVEN], [to, 0.7 / EVEN]] : [[from * 0.97, -0.76 / EVEN], [from, -0.5 / EVEN], [to, 0.5 / EVEN], [to * 0.97, 0.76 / EVEN]],
});

export const hoop = (color: string, at: Vec, size: Vec, turn?: Vec): Piece => ({ form: 'turned', color, at, size, turn, shape: [[0.42, -0.5], [0.5, 0], [0.42, 0.5]] });

export const orb = (color: string, at: Vec, size: Vec, turn?: Vec): Piece => (max(...size) < 0.0585 ? bead : ball)(color, at, size, turn);

export function folds(color: string, a: Vec, b: Vec, radius: number, count: number, seed = 0): Piece[] {
  const turn = aim(a, b);
  return Array.from({ length: count }, (_, k) => {
    const t = (k + 0.6) / count;
    const from = k * 2.2 + seed;
    const arc = [0, 1, 2, 3, 4].map((n): Vec => {
      const w = from + n * 0.6;
      return [sin(w) * radius, (n - 2) * radius * 0.2 * (k % 2 ? 1 : -1), cos(w) * radius];
    });
    return set(bend(shade(color, k % 2 ? 1.16 : 1.04), arc, [0.002, radius * 0.17, 0.002], 1), along(a, b, t), turn);
  }).flat();
}

export function bend(color: string, points: readonly Vec[], radii: readonly number[], fine = 3): Piece[] {
  const path = smooth(points, max(...radii) < 0.007 ? min(2, fine) : fine);
  const last = path.length - 1;
  return path.slice(1).map((point, k) => link(color, path[k], point, level(radii, k / last), level(radii, (k + 1) / last)));
}

export function wire(color: string, points: readonly Vec[], thick: number, fine = 3): Piece[] {
  const path = smooth(points, fine);
  return path.slice(1).map((point, k) => drum(color, along(path[k], point, 0.5), [thick, hypot(point[0] - path[k][0], point[1] - path[k][1], point[2] - path[k][2]) * 1.25, thick], 1, aim(path[k], point)));
}

export function strung<T>(points: readonly Vec[], gap: number, make: (at: Vec, turn: Vec, k: number) => T): T[] {
  const path = smooth(points, 10);
  const made: T[] = [];
  let left = 0;
  path.slice(1).forEach((point, k) => {
    const from = path[k];
    const long = hypot(point[0] - from[0], point[1] - from[1], point[2] - from[2]);
    for (; left < long; left += gap) made.push(make(along(from, point, left / long), aim(from, point), made.length));
    left -= long;
  });
  return made;
}

export const rope = (points: readonly Vec[], thick = 0.012, color = ROPE): Piece[] =>
  strung(points, thick * 0.78, (at, turn, k) => set([bead(shade(color, 0.82 + (k % 3) * 0.14), [0, 0, 0], [thick * 1.08, thick * 1.14, thick * 1.08], [0.5, 0, 0.5])], at, turn)[0]);

export const lashing = (at: Vec, turn: Vec, wide: number, turns = 4, thick = 0.009, color = ROPE): Piece[] =>
  set(Array.from({ length: turns }, (_, k) => hoop(shade(color, 0.85 + (k % 2) * 0.2), [0, (k - (turns - 1) / 2) * thick * 1.02, 0], [wide, thick * 1.25, wide], [(k % 2 ? 0.09 : -0.09), 0, 0])), at, turn);

export const chain = (points: readonly Vec[], size = 0.022, color = IRON): Piece[] =>
  metal(...strung(points, size * 0.74, (at, turn, k) => set([ring(shade(color, 0.9 + (k % 2) * 0.25), [0, 0, 0], [size * 0.72, size, size * 0.24], [0, (k % 2) * (PI / 2), 0])], at, turn)[0]));

const CRESCENT: Outline = (() => {
  const outer = Array.from({ length: 27 }, (_, k): [number, number] => {
    const a = -0.84 * PI + (k / 26) * 1.68 * PI;
    return [-cos(a) * 0.46, sin(a) * 0.46];
  });
  return outer;
})();

export function crescent(color: string, at: Vec, size: number, turn: Vec = [0, 0, 0], shiny = true): Piece[] {
  const horns = CRESCENT;
  const pieces = horns.slice(1).map(([x, y], k) => {
    const [px, py] = horns[k];
    const t = (k + 0.5) / 26;
    const fat = 0.02 + 0.2 * sin(t * PI) ** 1.5;
    return slab(color, [((x + px) / 2) * size * (1 - fat * 0.7), ((y + py) / 2) * size * (1 - fat * 0.7), 0], [hypot(x - px, y - py) * size * 1.3, fat * size, size * 0.09], [0, 0, Math.atan2(y - py, x - px)]);
  });
  return set(shiny ? metal(...pieces) : pieces, at, turn);
}

export const SCRAP: Outline = [[-0.48, 0.42], [-0.1, 0.5], [0.44, 0.45], [0.5, 0.05], [0.42, -0.44], [0.02, -0.5], [-0.46, -0.41], [-0.5, 0.02]];
export const LEAF: Outline = [[0, 0.5], [0.3, 0.42], [0.46, 0.16], [0.36, -0.2], [0, -0.5], [-0.36, -0.2], [-0.46, 0.16], [-0.3, 0.42]];
export const TONGUE: Outline = [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.05], [0.36, -0.36], [0, -0.5], [-0.36, -0.36], [-0.5, -0.05]];
export const DAGS: readonly Outline[] = [
  [[-0.5, 0.5], [0.5, 0.5], [0.47, -0.1], [0.3, 0.02], [0.08, -0.5], [-0.12, -0.12], [-0.3, -0.34], [-0.46, 0.05]],
  [[-0.5, 0.5], [0.5, 0.5], [0.42, -0.34], [0.2, -0.1], [0, -0.28], [-0.24, -0.5], [-0.44, -0.12]],
  [[-0.5, 0.5], [0.5, 0.5], [0.46, 0.05], [0.24, -0.5], [0.06, -0.16], [-0.18, -0.38], [-0.34, -0.06], [-0.47, -0.22]],
];

export const stitches = (a: Vec, b: Vec, count: number, facing: Vec, color = '#d9c690', long = 0.012): Piece[] =>
  Array.from({ length: count }, (_, k) => {
    const tilt = (k % 2 ? 0.25 : -0.2) + Math.atan2(b[1] - a[1], b[0] - a[0]);
    return set([slab(color, [0, 0, 0.002], [0.0035, long, 0.004], [0, 0, tilt])], along(a, b, (k + 0.5) / count), facing)[0];
  });

export function patch(color: string, at: Vec, turn: Vec, [wide, high]: readonly [number, number], thread = '#d9c690', sag = 0, unit = 1): Piece[] {
  const [w, h, curve] = [wide / unit, high / unit, sag / unit];
  const side = (ax: number, ay: number, bx: number, by: number, count: number) =>
    Array.from({ length: count }, (_, k): Piece => {
      const t = (k + 0.5) / count;
      const [x, y] = [ax + (bx - ax) * t, ay + (by - ay) * t];
      const across = ax === bx;
      return slab(shade(thread, 0.9 + (k % 2) * 0.15), [x * w, y * h, 0.006 - curve * x * x], across ? [0.0095, 0.0035, 0.004] : [0.0035, 0.0105, 0.004], [0, 0, k % 2 ? 0.22 : -0.18]);
    });
  const many = (long: number) => max(2, Math.round(long / 0.016));
  return set([plate(color, SCRAP, [0, 0, 0], [w, h, 0.008], undefined, 0.3, curve / 0.008), ...side(-0.44, 0.45, 0.44, 0.45, many(w)), ...side(-0.44, -0.45, 0.44, -0.45, many(w)), ...side(-0.47, -0.4, -0.47, 0.4, many(h)), ...side(0.47, -0.4, 0.47, 0.4, many(h))], at, turn, unit);
}

export const sagOf = (wide: number, radius: number, thick: number): number => (wide * wide) / (2 * radius * thick);

export type Wrap = { colors: readonly string[]; outlines: readonly Outline[]; count: number; size: readonly [number, number]; thick?: number; radius: number; flat?: number; tilt?: number; from?: number; sweep?: number; shine?: boolean; jitter?: number };

export function skirt(y: number, { colors, outlines, count, size: [w, h], thick = 0.009, radius, flat = 0.8, tilt = 0.12, from = 0, sweep = PI * 2, shine = false, jitter = 0.12 }: Wrap): Piece[] {
  return around(
    count,
    (a, k) => {
      const long = h * (1 + jitter * sin(k * 2.7 + from * 9));
      const lean = tilt + jitter * 0.3 * sin(k * 1.9);
      const hung = plate(colors[(k * 5 + floor(k / 3)) % colors.length], outlines[k % outlines.length], [0, -long / 2, 0], [w, long, thick], undefined, 0.5, sagOf(w, radius, thick) * 0.9);
      const tilted = set([hung], [0, 0, radius], [-lean, 0, 0])[0];
      const [spot] = set([tilted], [0, y, 0], [0, a, 0]);
      const at: Vec = [spot.at[0], spot.at[1], spot.at[2] * flat];
      return { ...spot, at, metal: shine };
    },
    from,
    sweep,
  );
}

export const key = (at: Vec, turn: Vec, size: number, color: string): Piece[] =>
  set(metal(ring(color, [0, 0.34, 0], [0.34, 0.34, 0.1]), drum(color, [0, -0.1, 0], [0.09, 0.62, 0.09]), slab(color, [0.1, -0.34, 0], [0.18, 0.07, 0.06]), slab(color, [0.08, -0.22, 0], [0.14, 0.07, 0.06]), hoop(color, [0, 0.18, 0], [0.16, 0.09, 0.16])), at, turn, size);

export const keyring = (at: Vec, turn: Vec, size: number, color: string): Piece[] => [
  ...set([...metal(ring('#7d7a6c', [0, 0, 0], [0.7, 0.7, 0.08])), ...[-0.5, 0, 0.5].flatMap((a, k) => key([sin(a) * 0.62, -0.26 - cos(a) * 0.36, k * 0.05 - 0.07], [0.1, 0, a], 0.72 + (k % 2) * 0.16, k % 2 ? color : '#8a8f8a'))], at, turn, size),
];

export const bell = (at: Vec, turn: Vec, size: number, color: string): Piece[] =>
  set(
    metal(
      { form: 'turned', color, at: [0, 0, 0], size: [1, 1, 1], shape: [[0.5, -0.5], [0.52, -0.42], [0.42, -0.3], [0.34, 0], [0.29, 0.25], [0.2, 0.4], [0.06, 0.45]] },
      hoop(shade(color, 1.2), [0, -0.24, 0], [0.84, 0.05, 0.84]),
      hoop(shade(color, 1.2), [0, 0.14, 0], [0.68, 0.05, 0.68]),
      ring(color, [0, 0.52, 0], [0.26, 0.26, 0.09]),
      bead(shade(color, 0.7), [0, -0.52, 0], [0.24, 0.24, 0.24]),
    ),
    at,
    turn,
    size,
  );

export const coin = (at: Vec, turn: Vec, color: string, size = 0.034): Piece[] =>
  metal(...set([drum(color, [0, 0, 0], [size, size * 0.18, size]), slab(shade(color, 0.72), [0, 0, 0], [size * 0.42, size * 0.24, size * 0.42])], at, turn));

export const coins = (at: Vec, reach: number, count: number, color: string, seed = 0, heap = 0.03): Piece[] =>
  Array.from({ length: count }, (_, k) => {
    const a = k * 2.4 + seed;
    const r = Math.sqrt((k + 0.4) / count);
    return coin([at[0] + sin(a) * r * reach, at[1] + (1 - r) * heap + (k % 3) * 0.003, at[2] + cos(a) * r * reach], [0.5 * sin(k * 1.7 + seed), 0, 0.5 * cos(k * 2.3)], k % 4 ? color : mix(color, '#d8d2bd', 0.55));
  }).flat();

export const goblet = (at: Vec, turn: Vec, size: number, color: string, stone = '#a83232'): Piece[] =>
  set([...metal({ form: 'turned', color, at: [0, 0, 0], size: [1, 1, 1], shape: [[0.27, -0.5], [0.25, -0.45], [0.07, -0.36], [0.06, -0.18], [0.11, -0.12], [0.06, -0.06], [0.24, 0.06], [0.31, 0.24], [0.33, 0.5], [0.28, 0.5], [0.24, 0.3]] }), ...around(6, (a) => gem(stone, [sin(a) * 0.31, 0.25, cos(a) * 0.31], [0.1, 0.13, 0.1], [0, a, 0]))], at, turn, size);

export const crown = (at: Vec, turn: Vec, size: number, color: string, stone = '#a83232', tines = 7): Piece[] =>
  set(
    [
      ...metal(
        ring(color, [0, -0.1, 0], [1, 1, 0.1], [PI / 2, 0, 0]),
        ring(shade(color, 1.2), [0, 0.06, 0], [1, 1, 0.06], [PI / 2, 0, 0]),
        ...around(tines * 2, (a) => slab(color, [sin(a) * 0.45, -0.02, cos(a) * 0.45], [0.23, 0.16, 0.05], [0, a, 0])),
        ...around(tines, (a, k) => blade(k % 2 ? shade(color, 1.15) : color, [sin(a) * 0.47, 0.25, cos(a) * 0.47], [0.2, 0.42 + (k % 2) * 0.1, 0.07], [cos(a) * 0.14, a, -sin(a) * 0.14], 0.25)),
        ...around(tines, (a, k) => bead(shade(color, 1.2), [sin(a) * 0.5, 0.48 + (k % 2) * 0.05, cos(a) * 0.5], [0.09, 0.09, 0.09])),
      ),
      ...around(tines, (a, k) => gem(k % 2 ? stone : '#3a7fa0', [sin(a + 0.4) * 0.49, -0.02, cos(a + 0.4) * 0.49], [0.11, 0.13, 0.08], [0, a + 0.4, 0])),
    ],
    at,
    turn,
    size,
  );

export function bottle(at: Vec, turn: Vec, size: number, lit = GLOW): Piece[] {
  const glass = mix(lit, '#1d3a1a', 0.45);
  return set(
    [
      ...glow({ form: 'turned', color: lit, at: [0, -0.08, 0], size: [1, 0.72, 1], shape: [[0.22, -0.5], [0.29, -0.42], [0.3, 0], [0.24, 0.28], [0.1, 0.5]] }),
      ...metal(hoop(glass, [0, -0.4, 0], [0.62, 0.07, 0.62]), hoop(glass, [0, 0.02, 0], [0.64, 0.05, 0.64]), tube(glass, [0, 0.24, 0], [0, 0.44, 0], [0.13, 0.1, 0.1, 0.14])),
      tube('#a8845a', [0, 0.42, 0], [0, 0.56, 0], [0.09, 0.11]),
      ...around(6, (a) => slab(glass, [sin(a) * 0.285, -0.1, cos(a) * 0.285], [0.03, 0.56, 0.03], [0, a, 0])),
    ],
    at,
    turn,
    size,
  );
}

export function lantern(at: Vec, turn: Vec, size: number, frame: string, lit = GLOW): Piece[] {
  return set(
    [
      ...glow(bead(lit, [0, -0.06, 0], [0.36, 0.52, 0.36]), blade(lit, [0, 0.16, 0], [0.2, 0.34, 0.2], [0, 0, 0], 0.2)),
      ...metal(
        tube(frame, [0, -0.5, 0], [0, -0.36, 0], [0.3, 0.33, 0.27]),
        tube(frame, [0, 0.24, 0], [0, 0.52, 0], [0.34, 0.33, 0.16, 0.12, 0.06]),
        hoop(shade(frame, 1.25), [0, 0.25, 0], [0.7, 0.09, 0.7]),
        hoop(shade(frame, 1.25), [0, -0.38, 0], [0.68, 0.08, 0.68]),
        ...around(6, (a) => tube(frame, [sin(a) * 0.27, -0.4, cos(a) * 0.27], [sin(a) * 0.27, 0.26, cos(a) * 0.27], [0.034, 0.034])),
        ring(shade(frame, 1.1), [0, 0.63, 0], [0.28, 0.28, 0.06]),
      ),
    ],
    at,
    turn,
    size,
  );
}

export const candle = (at: Vec, tall: number, lit = '#ff9a2c', wide = 0.024): Piece[] => [
  tube('#d9cfae', at, shift(at, [0, tall, 0]), [wide * 0.62, wide * 0.52, wide * 0.5, wide * 0.44]),
  ...around(4, (a, k) => bead('#e4dcbf', [at[0] + sin(a) * wide * 0.52, at[1] + tall * (0.35 + k * 0.14), at[2] + cos(a) * wide * 0.52], [wide * 0.3, tall * (0.2 + (k % 2) * 0.2), wide * 0.3])),
  ...glow(blade(lit, shift(at, [0, tall + wide * 0.95, 0]), [wide * 0.6, wide * 1.7, wide * 0.6], [0, 0, 0.1], 0.3)),
];

export function antler(root: Vec, side: number, size: number, color = OLD_BONE, wild = 0): Piece[] {
  const at = ([x, y, z]: Vec): Vec => [root[0] + side * x * size, root[1] + y * size, root[2] + z * size];
  const beam = [[0, 0, 0], [0.22, 0.2, -0.06], [0.42, 0.5, -0.1], [0.4, 0.84, -0.04], [0.26 + wild, 1.12, 0.06]].map((p) => at(p as unknown as Vec));
  const tine = (from: Vec, over: Vec, to: Vec) => bend(shade(color, 1.05), [at(from), at(over), at(to)], [0.034 * size, 0.026 * size, 0.006 * size], 3);
  return [
    ...bend(color, beam, [0.058 * size, 0.05 * size, 0.044 * size, 0.034 * size, 0.008 * size], 4),
    ...tine([0.12, 0.12, -0.04], [0.2, 0.26, 0.16], [0.14, 0.46, 0.26]),
    ...tine([0.33, 0.34, -0.09], [0.54, 0.42, 0.0], [0.6, 0.62, 0.1]),
    ...tine([0.43, 0.58, -0.1], [0.62, 0.7, -0.1], [0.68, 0.94, -0.02]),
    ...tine([0.4, 0.82, -0.05], [0.54, 0.96, -0.12], [0.56, 1.16, -0.1]),
    ...metal(ring(shade(color, 0.7), at([0.02, 0.03, 0]), [0.14 * size, 0.14 * size, 0.05 * size], [PI / 2, 0, -side * 0.7])),
  ];
}

export function fork(at: Vec, turn: Vec, size: number, color = STEEL): Piece[] {
  return set(metal(tube(color, [0, -0.5, 0], [0, 0.1, 0], [0.05, 0.035, 0.03]), slab(color, [0, 0.14, 0], [0.24, 0.12, 0.04]), ...[-0.09, -0.03, 0.03, 0.09].map((x) => blade(color, [x, 0.34, 0], [0.035, 0.36, 0.035], [0, 0, 0], 0.6))), at, turn, size);
}

export const spoon = (at: Vec, turn: Vec, size: number, color = STEEL): Piece[] => set(metal(tube(color, [0, -0.5, 0], [0, 0.2, 0], [0.05, 0.03, 0.03]), plate(color, LEAF, [0, 0.36, 0], [0.22, 0.36, 0.05], undefined, -0.9)), at, turn, size);

export const cleaver = (at: Vec, turn: Vec, size: number): Piece[] =>
  set(
    [
      tube(LEATHER, [0, -0.36, 0], [0, 0.02, 0], [0.045, 0.05, 0.042]),
      ...lashing([0, -0.18, 0], [0, 0, 0], 0.115, 6, 0.028, '#8a6a42'),
      ...metal(
        ring(IRON, [0, -0.42, 0], [0.13, 0.13, 0.04]),
        slab(IRON, [0, 0.04, 0], [0.13, 0.05, 0.1]),
        plate(STEEL, [[-0.32, -0.5], [0.3, -0.5], [0.5, -0.34], [0.47, -0.1], [0.42, -0.02], [0.5, 0.08], [0.48, 0.4], [0.36, 0.5], [-0.42, 0.44], [-0.4, 0]], [0.06, 0.38, 0], [0.4, 0.66, 0.034]),
        slab(RUST, [-0.1, 0.36, 0], [0.05, 0.6, 0.052]),
        ring(DARK, [0.0, 0.6, 0], [0.1, 0.1, 0.044]),
        ...[0.12, 0.3, 0.48].map((y) => bead(shade(IRON, 1.2), [-0.1, y, 0], [0.036, 0.036, 0.075])),
      ),
    ],
    at,
    turn,
    size,
  );

export const dagger = (at: Vec, turn: Vec, size: number, color: string, hilt = LEATHER): Piece[] =>
  set([...metal(blade(STEEL, [0, 0.42, 0], [0.15, 0.7, 0.045], undefined, 0.6), slab(color, [0, 0.06, 0], [0.3, 0.05, 0.07]), bead(color, [0, -0.28, 0], [0.1, 0.1, 0.1])), tube(hilt, [0, -0.25, 0], [0, 0.05, 0], [0.04, 0.05, 0.04])], at, turn, size);

export function sack(at: Vec, turn: Vec, size: number, color: string, patches: readonly string[], loot: readonly Piece[] = []): Piece[] {
  return set(
    [
      { form: 'turned', color, at: [0, 0, 0], size: [1, 1, 0.92], shape: [[0.2, -0.5], [0.4, -0.45], [0.5, -0.24], [0.49, 0.02], [0.38, 0.26], [0.22, 0.4], [0.13, 0.47]] },
      ...around(7, (a, k) => bend(shade(color, 0.86), [[sin(a) * 0.13, 0.46, cos(a) * 0.12], [sin(a) * 0.32, 0.29, cos(a) * 0.29], [sin(a) * (0.42 + (k % 2) * 0.03), 0.08, cos(a) * 0.39]], [0.03, 0.04, 0.01], 3)).flat(),
      ring(ROPE, [0, -0.1, 0], [1.05, 0.98, 0.05], [PI / 2, 0, 0]),
      ...around(5, (a) => wire(ROPE, [[0.42, -0.45], [0.53, -0.22], [0.515, 0.03], [0.4, 0.27], [0.24, 0.42]].map(([r, y]): Vec => [sin(a + 0.6) * r, y, cos(a + 0.6) * r * 0.92]), 0.034, 2)).flat(),
      ...lashing([0, 0.46, 0], [0, 0, 0], 0.3, 3, 0.05),
      ...skirt(0.47, { colors: [color, shade(color, 1.12)], outlines: DAGS, count: 8, size: [0.16, 0.2], thick: 0.03, radius: 0.12, flat: 1, tilt: 2.5 }),
      bead(shade(color, 0.93), [0.26, -0.22, 0.26], [0.36, 0.4, 0.34]),
      bead(shade(color, 1.04), [-0.24, -0.1, 0.3], [0.38, 0.42, 0.3]),
      ...patches.flatMap((dye, k) => {
        const a = k * 2.1 + 2.4;
        return patch(dye, [sin(a) * 0.5, -0.12 + (k % 2) * 0.16, cos(a) * 0.46], [0, a, 0.2 - k * 0.2], [0.3, 0.27], PARCHMENT, 0.3, 5);
      }),
      ...loot,
    ],
    at,
    turn,
    size,
  );
}

export const knife = (at: Vec, turn: Vec, long: number, color = STEEL): Piece[] => metal(...set([blade(color, [0, long * 0.5, 0], [long * 0.2, long, long * 0.05], undefined, 0.62), slab(shade(color, 0.7), [0, 0, 0], [long * 0.24, long * 0.06, long * 0.1])], at, turn));

export const girdle = (at: Vec, turn: Vec, wide: number, deep: number, thick = 0.014, color = ROPE): Piece[] =>
  set([0, 1].flatMap((k) => bend(shade(color, 1 - k * 0.16), [[-1, -1], [0, -1.14], [1, -1], [1.14, 0], [1, 1], [0, 1.14], [-1, 1], [-1.14, 0], [-1, -1]].map(([x, z]): Vec => [(x * wide) / 2, k * thick * 1.7, (z * deep) / 2]), [thick, thick], 2)), at, turn);

export const plank = (at: Vec, turn: Vec, [w, h, d]: Vec, color = WOOD, seed = 0): Piece[] =>
  set(
    [
      slab(color, [0, 0, 0], [w, h, d]),
      ...[-0.28, 0.02, 0.3].map((x, k) => slab(shade(color, 0.62), [x * w + sin(seed + k) * w * 0.08, sin(seed * 2 + k * 3) * h * 0.12, d * 0.5], [w * 0.035, h * (0.5 + 0.2 * sin(seed + k * 2)), d * 0.06])),
      bead(shade(color, 0.55), [w * 0.2 * sin(seed * 5 + 1), h * 0.25 * cos(seed * 3), d * 0.47], [w * 0.26, w * 0.36, d * 0.14]),
    ],
    at,
    turn,
  );
