import { mix, shade } from '../../avatars/dye.ts';
import { ball, bead, pair, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { around } from '../kit.ts';
import { tube } from '../parts.ts';
import { facing, plus, scaled, unit } from './frame.ts';

const { cos, sin, PI } = Math;

export type Look = { skin: string; hair: string; iris?: string; mood?: 'stern' | 'warm' | 'calm' | 'glee' | 'shout'; age?: number; slim?: number; gaze?: number; soft?: boolean };

const BROWS = { stern: [0.42, -0.002], warm: [0.0, 0.003], calm: [0.07, 0], glee: [-0.04, 0.006], shout: [0.5, -0.003] } as const;

function eyes({ skin, iris = '#3f7fb0', gaze = 0, soft = false }: Look): Piece[] {
  const x = 0.0208;
  const y = 0.0065;
  return [
    ...pair(
      bead(shade(skin, 0.66), [x, y + 0.001, 0.049], [0.031, 0.02, 0.014], [0, 0.35, 0]),
      ball('#efe9dc', [x, y, 0.0515], [0.0225, 0.0135, 0.012], [0, 0.3, 0]),
      bead(shade(skin, 0.94), [x + 0.0005, y + 0.0068, 0.0535], [0.027, 0.0062, 0.0125], [0.2, 0.3, 0.03]),
      bead(shade(skin, 0.9), [x, y - 0.0078, 0.0522], [0.022, 0.0045, 0.009], [0, 0.3, 0.05]),
    ),
    ...[-1, 1].flatMap((s) => [
      ball(iris, [s * x + gaze, y, 0.0566], [0.0105, 0.0122, 0.0045]),
      ball('#14100f', [s * x + gaze, y, 0.0584], [0.0056, 0.0066, 0.003]),
      ball('#ffffff', [s * x + gaze + 0.002, y + 0.003, 0.0598], [0.0026, 0.0026, 0.002]),
      bead('#2b1c17', [s * x, y + 0.0044, 0.0578], [0.023, soft ? 0.0036 : 0.0023, 0.004], [0, s * 0.3, s * 0.03]),
      ...(soft ? [bead('#2b1c17', [s * (x + 0.0125), y + 0.0045, 0.0535], [0.011, 0.0034, 0.004], [0, s * 0.7, s * 0.5])] : []),
    ]),
  ];
}

function mouth({ skin, mood = 'calm', soft = false }: Look): Piece[] {
  const lip = mix(shade(skin, 0.8), '#a2443f', soft ? 0.7 : 0.45);
  const full = soft ? 1.35 : 1;
  const y = -0.0335;
  if (mood === 'shout') return [bead('#3a1214', [0, y - 0.003, 0.0505], [0.027, 0.021, 0.014]), slab('#efe6d2', [0, y + 0.0035, 0.0565], [0.017, 0.004, 0.003]), bead(lip, [0, y + 0.0075, 0.0535], [0.028, 0.005, 0.0085]), bead(lip, [0, y - 0.0135, 0.0505], [0.022, 0.0055, 0.009])];
  if (mood === 'glee')
    return [
      bead('#4a1a18', [0, y - 0.0005, 0.0492], [0.038, 0.0145, 0.0125]),
      bead('#f4eddc', [0, y + 0.0022, 0.0512], [0.0325, 0.006, 0.0115]),
      bead(lip, [0, y + 0.0062, 0.0505], [0.0375, 0.0042, 0.0125]),
      ...pair(bead(lip, [0.0098, y - 0.0055, 0.0498], [0.0225, 0.0046, 0.0115], [0, 0.25, 0.42]), bead(shade(skin, 0.8), [0.0205, y + 0.0045, 0.0462], [0.005, 0.007, 0.006])),
    ];
  const smile = { stern: -0.22, calm: 0.05, warm: 0.42 }[mood];
  return [
    ...pair(bead(lip, [0.0066, y + 0.0028 + smile * 0.002, 0.0528], [0.0165, 0.0046 * full, 0.0085 * full], [0, 0.25, smile * 0.7])),
    ...pair(bead('#4a201c', [0.0068, y + 0.0002 + smile * 0.002, 0.0545], [0.0165, 0.002, 0.0062], [0, 0.25, smile])),
    bead(lip, [0, y - 0.0042, 0.0518], [0.0215, 0.0062 * full, 0.0092 * full]),
    ...pair(bead(shade(skin, 0.78), [0.016, y + 0.001 + smile * 0.007, 0.0478], [0.0052, 0.0052, 0.006])),
  ];
}

export function visage(look: Look): Piece[] {
  const { skin, hair, mood = 'calm', age = 0, soft = false, slim = soft ? 0.88 : 1 } = look;
  const rose = mix(skin, '#b9503f', 0.13);
  const [tilt, rise] = BROWS[mood];
  const thick = age ? 0.0088 : soft ? 0.0044 : 0.0062;
  const drop = mood === 'shout' ? -0.004 : 0;
  return [
    ball(skin, [0, 0.02, -0.007], [0.1, 0.105, 0.116]),
    { ...tube(skin, [0, -0.062 + drop, 0.013], [0, 0.034, 0.008], [0.019 * slim, 0.033 * slim, 0.0405 * slim, 0.0445, 0.0465, 0.0475, 0.047]), size: [1, 0.096, 0.96] },
    bead(skin, [0, -0.049 + drop, 0.039], [0.034 * slim, 0.024, 0.026]),
    ...pair(bead(rose, [0.0265, -0.0115, 0.0352], [0.03, 0.027, 0.02], [0, 0.4, 0.3])),
    ...pair(bead(skin, [0.0205, 0.0195, 0.0475], [0.037, 0.012, 0.019], [0, 0.28, 0.05])),
    tube(skin, [0, 0.02, 0.0505], [0, -0.0125, 0.0625], [0.005, 0.0054, 0.0068]),
    bead(mix(skin, rose, 0.6), [0, -0.0128, 0.0625], [0.0155, 0.013, 0.0145]),
    ...pair(bead(rose, [0.0068, -0.0145, 0.0572], [0.0098, 0.0088, 0.012])),
    ...eyes(look),
    ...mouth({ ...look, mood }),
    ...pair(bead(hair, [0.0215, 0.0222 + rise, 0.0572], [0.029, thick, 0.009], [0, 0.32, tilt]), bead(hair, [0.0285, 0.0236 + rise + tilt * 0.006, 0.054], [0.0145, thick * 0.84, 0.008], [0, 0.5, tilt - 0.4])),
    ...pair(bead(skin, [0.0515, -0.001, -0.006], [0.012, 0.031, 0.021], [0.2, 0.3, 0]), bead(shade(skin, 0.75), [0.055, -0.001, -0.004], [0.007, 0.018, 0.011], [0.2, 0.3, 0])),
    ...(age ? pair(bead(shade(skin, 0.72), [0.0215, -0.0205, 0.0505], [0.003, 0.019, 0.004], [0, 0.4, 0.45]), bead(shade(skin, 0.8), [0.0225, -0.0045, 0.0515], [0.019, 0.0026, 0.004], [0, 0.35, 0.28]), bead(shade(skin, 0.8), [0.012, 0.0405, 0.0465], [0.024, 0.0022, 0.004], [0, 0.2, -0.08])) : []),
    { ...tube(shade(skin, 0.94), [0, -0.125, -0.016], [0, -0.03, -0.006], [0.04, 0.032, 0.031, 0.034]), size: [1, 0.096, 0.95] },
  ];
}

const LOCK = [[0.2, -0.5], [0.46, -0.34], [0.5, -0.1], [0.42, 0.16], [0.24, 0.38], [0.04, 0.5]] as const;

export function cherub({ skin, hair, iris = '#3f7fb0', gaze = 0 }: Look): Piece[] {
  const rose = mix(skin, '#c9574a', 0.15);
  const lip = mix(shade(skin, 0.82), '#b0463f', 0.55);
  const [x, y] = [0.0225, -0.001];
  const m = -0.0335;
  return [
    ball(skin, [0, 0.022, -0.006], [0.108, 0.108, 0.117]),
    ball(skin, [0, -0.015, 0.008], [0.101, 0.086, 0.098]),
    bead(skin, [0, -0.046, 0.032], [0.036, 0.024, 0.03]),
    ...pair(ball(rose, [0.031, -0.0195, 0.0315], [0.034, 0.028, 0.034])),
    bead(rose, [0, -0.0145, 0.0565], [0.0165, 0.013, 0.0165]),
    ...pair(
      ball(shade(skin, 0.8), [x, y, 0.0455], [0.032, 0.031, 0.014], [0, 0.32, 0]),
      ball('#f4eee2', [x, y, 0.0475], [0.0275, 0.0265, 0.013], [0, 0.3, 0]),
      bead('#2b1c17', [x + 0.0008, y + 0.0118, 0.0515], [0.029, 0.0036, 0.008], [0, 0.32, 0.04]),
      bead(hair, [x + 0.001, y + 0.0285, 0.0488], [0.026, 0.005, 0.008], [0, 0.34, -0.02]),
      bead(skin, [0.0545, -0.006, -0.004], [0.013, 0.03, 0.021], [0.2, 0.3, 0]),
    ),
    ...[-1, 1].flatMap((s) => [ball(iris, [s * x + gaze, y, 0.0532], [0.016, 0.0185, 0.0052]), ball('#14100f', [s * x + gaze, y, 0.0553], [0.0088, 0.0105, 0.0035]), ball('#ffffff', [s * x + gaze + 0.0028, y + 0.0042, 0.0571], [0.0044, 0.0044, 0.002])]),
    bead('#4a1a18', [0, m - 0.0012, 0.0492], [0.036, 0.016, 0.012]),
    bead('#f4eddc', [0, m + 0.0032, 0.0506], [0.031, 0.006, 0.0115]),
    bead(lip, [0, m + 0.0072, 0.05], [0.036, 0.0034, 0.0115]),
    ...pair(bead(lip, [0.0092, m - 0.0062, 0.0492], [0.0225, 0.004, 0.0108], [0, 0.25, 0.5])),
    { ...tube(shade(skin, 0.94), [0, -0.09, -0.012], [0, -0.03, -0.006], [0.03, 0.026, 0.027]) },
  ];
}

export function lock(color: string, root: Vec, flow: Vec, out: Vec, long: number, wide: number, curve = 0): Piece {
  const [x, y, z] = unit(flow);
  const way = unit([x + curve * 0.22 * out[2], y, z - curve * 0.22 * out[0]]);
  return { form: 'turned', color, size: [wide, long, wide * 0.5], at: plus(root, scaled(way, long / 2)), turn: facing(way, out), shape: LOCK };
}

const scalp = (a: number, high: number, puff = 0): Vec => [sin(a) * cos(high) * (0.05 + puff), 0.024 + sin(high) * (0.052 + puff), -0.009 + cos(a) * cos(high) * (0.057 + puff)];

export type Cut = { long?: number; wide?: number; count?: number; wave?: number; fringe?: number; layers?: number };

export function hair(color: string, { long = 0.05, wide = 0.026, count = 15, wave = 0.5, fringe = 0.95, layers = 4 }: Cut = {}): Piece[] {
  const tones = [color, shade(color, 0.8), mix(color, '#d8b48a', 0.16)];
  const rows = [0.12, 0.55, 1.0, 1.32].slice(0, layers);
  return [
    ball(shade(color, 0.72), [0, 0.031, -0.0155], [0.109, 0.1, 0.112]),
    ...rows.flatMap((high, row) =>
      around(count - row * 3, (a, k) => {
        const out = unit(scalp(a, high));
        const flow: Vec = [sin(a) * (0.25 + row * 0.3), -1 + row * 0.24, cos(a) * (0.2 + row * 0.26) - 0.1];
        return lock(tones[(k + row) % 3], scalp(a, high, 0.0015 + row * 0.001), flow, out, long * (row ? 0.85 : 1) + (k % 3) * 0.006 + row * 0.004, wide, wave * sin(k * 2.1 + row));
      }, fringe + (row > 1 ? -0.25 : 0), PI * 2 - 2 * (fringe + (row > 1 ? -0.25 : 0)) - 0.0001),
    ),
    ...around(layers > 3 ? 7 : 0, (a, k) => lock(tones[k % 3], [sin(a) * 0.016, 0.076, 0.02], [sin(a) * 1.1, -0.15 - Math.abs(a) * 0.45, 0.35 - Math.abs(a) * 0.5], [0, 0.8, 0.5], 0.05 + (k % 2) * 0.006, wide, sin(k * 2) * 0.35), -1.35, 2.7),
  ];
}

export function beard(color: string, long: number, full = 1, jut = 0.26): Piece[] {
  const tones = [color, shade(color, 0.82), mix(color, '#e8dcc4', 0.2)];
  return [
    ...[0, 1, 2].flatMap((row) =>
      around(13 - row * 2, (a, k) => {
        const root: Vec = [sin(a) * (0.043 - row * 0.008), -0.02 - row * 0.011 - cos(a) * 0.014, 0.008 + cos(a) * (0.036 + row * 0.0035)];
        const reach = long * (0.45 + 0.55 * cos(a * 0.9)) * (0.8 + row * 0.14 + (k % 3) * 0.05);
        return lock(tones[(k + row) % 3], root, [-sin(a) * 0.35, -1, jut * cos(a) - row * 0.05], [sin(a), 0.1, cos(a)], reach, 0.021 * full, 0.5 * sin(k * 1.7 + row));
      }, -1.42, 2.84),
    ),
    ...pair(lock(tones[2], [0.002, -0.0225, 0.0615], [1, -0.42, -0.15], [0.3, 0.3, 1], 0.032 + long * 0.1, 0.0125, -0.28), lock(tones[0], [0.003, -0.0255, 0.059], [0.8, -0.75, -0.1], [0.3, 0.2, 1], 0.028 + long * 0.12, 0.012, -0.2)),
  ];
}

export function braid(color: string, path: readonly Vec[], thick: number, tie: string): Piece[] {
  const knots = path.slice(1).flatMap((point, k) => {
    const from = path[k];
    const way: Vec = [point[0] - from[0], point[1] - from[1], point[2] - from[2]];
    const size = thick * (1 - (k / path.length) * 0.35);
    return [-1, 1].map((s) => {
      const turn = facing(way, [0, 0, 1]);
      return bead(s > 0 ? color : shade(color, 0.84), plus(plus(from, scaled(way, 0.5 + s * 0.22)), [s * size * 0.22, 0, 0]), [size, size * 1.35, size * 0.86], [turn[0], turn[1], turn[2] + s * 0.55]);
    });
  });
  const last = path[path.length - 1];
  const prior = path[path.length - 2];
  const way: Vec = [last[0] - prior[0], last[1] - prior[1], last[2] - prior[2]];
  return [...knots, bead(tie, last, [thick * 0.8, thick * 0.7, thick * 0.8]), ...[-1, 0, 1].map((s) => lock(color, last, [way[0] + s * 0.008, way[1], way[2]], [0, 0, 1], thick * 1.6, thick * 0.6, s * 0.3))];
}

export function bun(color: string, at: Vec, size: number): Piece[] {
  return [ball(shade(color, 0.8), at, [size, size, size]), ...around(9, (a, k) => lock(k % 2 ? color : shade(color, 0.88), [at[0] + sin(a) * size * 0.2, at[1] + cos(a) * size * 0.2, at[2] - size * 0.46], [cos(a), -sin(a), 0.7], [sin(a), cos(a), -0.6], size * 0.95, size * 0.42, 0.4))];
}
