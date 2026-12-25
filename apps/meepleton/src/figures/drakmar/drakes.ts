import { mix, shade } from '../../avatars/dye.ts';
import { bead, type Piece, type Vec } from '../../avatars/piece.ts';
import { along, around, set } from '../kit.ts';
import { glow, plate, tube } from '../parts.ts';
import { both, cord, fang, horn, minus, orient, type Paint, panel, plus, SCALE, spike, stand, trail, unit } from './parts.ts';

const { sin, cos } = Math;

export type Hide = { hide: string; belly: string; horn: string; tip: string; eye: string; maw: string; shiny?: boolean };

export const ironDrake = (p: Paint): Hide => ({ hide: p.iron, belly: p.soot, horn: p.bronze, tip: p.brass, eye: p.ember, maw: '#4a1210', shiny: true });
export const bronzeDrake = (p: Paint): Hide => ({ hide: p.bronze, belly: shade(p.bronze, 0.7), horn: p.brass, tip: '#f0cf8c', eye: p.ember, maw: '#4a1210', shiny: true });
export const boneDrake = (p: Paint): Hide => ({ hide: p.bone, belly: shade(p.bone, 0.76), horn: shade(p.bone, 0.62), tip: '#4a3b34', eye: p.ember, maw: '#2b1a18' });
export const redDrake = (p: Paint): Hide => ({ hide: p.red, belly: mix(p.cream, '#c4853e', 0.5), horn: '#4a3a38', tip: '#c9b18a', eye: '#ffc021', maw: '#6e1c1a' });

const HORNS: readonly (readonly Vec[])[] = [
  [[0.026, 0.05, 0.0], [0.046, 0.082, -0.045], [0.068, 0.1, -0.105], [0.066, 0.138, -0.16]],
  [[0.042, 0.03, -0.012], [0.07, 0.036, -0.045], [0.092, 0.05, -0.085]],
  [[0.044, 0.006, -0.01], [0.068, -0.002, -0.036], [0.084, 0.004, -0.066]],
];

export type Maw = { jaw?: boolean; open?: number; horns?: number; hollow?: boolean };
export function drake(skin: Hide, { jaw: jawed = true, open = 0.42, horns = 1, hollow = false }: Maw = {}): Piece[] {
  const { hide, belly, eye, maw } = skin;
  const pale = shade(hide, 1.24);
  const dim = shade(hide, 0.76);
  const ivory = '#efe3c6';
  const jaw = [
    tube(hide, [0, 0, -0.012], [0, -0.004, 0.094], [0.034, 0.035, 0.029, 0.023, 0.013], 0.46),
    tube(belly, [0, -0.011, 0], [0, -0.012, 0.078], [0.022, 0.024, 0.019, 0.012], 0.46),
    bead(maw, [0, 0.008, 0.036], [0.044, 0.014, 0.084]),
    tube('#a8443a', [0, 0.012, 0.018], [0, 0.021, 0.082], [0.013, 0.013, 0.006], 0.4),
    ...both([0, 1, 2, 3, 4].map((k) => fang(ivory, [0.0265 - k * 0.0035, 0.006, 0.03 + k * 0.0135], [0.027 - k * 0.0035, 0.026 + (k === 4 ? 0.012 : 0), 0.031 + k * 0.0135], 0.008))),
    ...both([spike(skin.horn, [0.02, -0.014, 0.01], [0.034, -0.044, -0.014], 0.0065), spike(skin.horn, [0.012, -0.015, 0.05], [0.017, -0.038, 0.036], 0.005)]),
  ];
  const skull: Piece[] = [
    bead(hide, [0, 0.022, -0.002], [0.092, 0.078, 0.096]),
    tube(hide, [0, 0.018, 0.012], [0, 0.007, 0.108], [0.041, 0.039, 0.032, 0.027, 0.0245], 0.72),
    bead(hide, [0, 0.013, 0.107], [0.05, 0.032, 0.03]),
    bead(maw, [0, -0.008, 0.045], [0.056, 0.024, 0.1]),
    ...both([
      bead(pale, [0.013, 0.025, 0.106], [0.02, 0.016, 0.024]),
      tube(pale, [0.013, 0.035, 0.072], [0.047, 0.05, 0.006], [0.0055, 0.0125, 0.0085]),
      tube(dim, [0.031, 0.006, 0.066], [0.046, 0.013, -0.006], [0.008, 0.014, 0.012]),
      ...HORNS.slice(1).flatMap((path) => horn(skin.horn, skin.tip, path.map((p) => plus([0, 0, 0], p, 1)), 0.0088, 2)),
      ...(horns ? horn(skin.horn, skin.tip, HORNS[0].map((p, k) => plus(HORNS[0][0], minus(p, HORNS[0][0]), k ? horns : 1)), 0.0145, 3) : []),
    ]),
    ...[0, 1, 2, 3, 4].map((k) => plate(k % 2 ? hide : pale, SCALE, [0, 0.0365 - k * 0.0038 + (k > 3 ? 0.004 : 0), 0.088 - k * 0.021], [0.024 + k * 0.004, 0.03, 0.006], [1.5, 0, 0], 0.8)),
    ...[0, 1, 2].map((k) => spike(skin.horn, [0, 0.058 - k * 0.006, 0.006 - k * 0.028], [0, 0.092 - k * 0.012, -0.022 - k * 0.03], 0.009 - k * 0.001)),
  ];
  const teeth = both([0, 1, 2, 3, 4, 5].map((k) => fang(ivory, [0.031 - k * 0.0026, -0.004, 0.036 + k * 0.0135], [0.031 - k * 0.0028, -0.022 - (k === 4 ? 0.016 : k % 2 ? 0.005 : 0), 0.037 + k * 0.0135], k === 4 ? 0.0115 : 0.0085)));
  const gaze = both([
    bead('#130b0c', [0.032, hollow ? 0.027 : 0.03, 0.042], hollow ? [0.028, 0.026, 0.034] : [0.02, 0.019, 0.032]),
    ...glow(bead(eye, [hollow ? 0.0415 : 0.0385, 0.0295, 0.047], hollow ? [0.01, 0.01, 0.012] : [0.0105, 0.0105, 0.017])),
    bead('#0d0708', [0.0135, 0.027, 0.117], [0.0085, 0.006, 0.009]),
  ]);
  const shell = [...skull, ...set(jawed ? jaw : [], [0, -0.014, 0.004], [open, 0, 0])].map((p) => (skin.shiny ? { ...p, metal: true } : { ...p, metal: p.metal && !hollow }));
  return [...shell, ...teeth, ...gaze];
}

const FINGERS: readonly Vec[] = [[0.5, 0.62, -0.02], [0.66, 0.34, 0.03], [0.62, 0.02, 0.06], [0.42, -0.25, 0.05]];

export type Wing = { bone: string; skin: string; claw: string; torn?: boolean; fingers?: readonly Vec[]; wrist?: Vec; heel?: Vec; elbow?: Vec; glowing?: string; plain?: boolean };
export function drakeWing({ bone, skin, claw, torn = false, fingers = FINGERS, wrist = [0.24, 0.42, 0.0], heel = [0.05, -0.22, 0.0], elbow = [0.14, 0.14, 0.04], glowing, plain = false }: Wing): Piece[] {
  const ends = [...fingers, heel];
  const scallop = (a: Vec, b: Vec, k: number): Vec[] =>
    (torn ? [0.12, 0.26, 0.36, 0.44, 0.6, 0.7, 0.84] : [0.2, 0.4, 0.6, 0.8]).map((t, n) => {
      const pull = 0.24 * sin(t * Math.PI) ** 0.8 + (torn ? 0.075 * ((n + k) % 3 === 0 ? 1 : 0) : 0);
      return along(along(a, b, t), wrist, pull);
    });
  const knuckles = fingers.map((end, k) => plus(along(wrist, end, 0.48), [0.012 * (k - 1), 0.02, 0.008]));
  const webs = ends.slice(1).map((to, k) => panel(k % 2 ? skin : shade(skin, 0.92), [wrist, knuckles[k], ends[k], ...scallop(ends[k], to, k), to, ...(k === ends.length - 2 ? [[0, 0, 0] as Vec, elbow] : [knuckles[k + 1]])], 0.008, 1.6));
  const ribs = fingers.flatMap((end, k) => {
    const knuckle = plus(knuckles[k], [0, 0, 0.006]);
    return [
      ...cord((t) => mix(bone, shade(bone, 0.72), t), [plus(wrist, [0, 0, 0.004]), knuckle, plus(end, [0, 0, 0.004])], (t) => 0.013 * (1 - t * 0.72), 4),
      bead(bone, knuckle, [0.026, 0.026, 0.026]),
      spike(claw, along(wrist, end, 0.985), along(wrist, end, 1.075), 0.0062),
    ];
  });
  const veins = plain ? [] : ends.slice(1).flatMap((to, k) =>
    [0.32, 0.68].flatMap((t) => [0.007, -0.007].flatMap((z) => cord(shade(skin, 0.74), [plus(wrist, [0, 0, z]), plus(along(wrist, along(ends[k], to, t), 0.4), [0, 0.01, z]), plus(along(wrist, along(ends[k], to, t), 0.72), [0, 0, z])], (u) => 0.0058 * (1 - u * 0.8), 2))),
  );
  const embers = glowing ? glow(...fingers.flatMap((end) => [0.3, 0.62].map((t) => bead(glowing, plus(along(wrist, end, t), [0, 0.006, 0.017]), [0.01, 0.018, 0.008])))) : [];
  return [
    ...webs,
    ...veins,
    ...ribs,
    ...embers,
    ...cord(bone, [[0, 0, 0], elbow, wrist], (t) => 0.031 - t * 0.012, 6),
    bead(bone, elbow, [0.058, 0.058, 0.058]),
    bead(bone, wrist, [0.052, 0.052, 0.052]),
    ...horn(claw, '#efe0bb', [wrist, plus(wrist, [-0.01, 0.055, 0.02]), plus(wrist, [-0.05, 0.1, 0.045])], 0.014, 3),
  ];
}

export type Whelp = { spine: readonly Vec[]; thick: number; look: Vec; crown?: Vec; feet?: readonly Vec[]; wings?: { at: number; lift: number; size: number; spread: number }; open?: number; plain?: boolean; head?: number; hips?: readonly number[] };
export function whelp(skin: Hide, { spine, thick, look, crown = [0, 1, 0], feet = [], wings, open = 0.2, plain = false, head = 1, hips = [0.42, 0.42, 0.66, 0.66] }: Whelp): Piece[] {
  const fat = (t: number) => thick * (0.1 + 0.9 * sin(Math.min(1, t * 1.45) * Math.PI * 0.62) ** 1.6) * (t > 0.7 ? 1 - (t - 0.7) * 1.25 : 1);
  const path = trail(spine, 5);
  const last = path.length - 1;
  const at = (t: number) => path[Math.round(t * last)];
  const run = (k: number) => unit(minus(path[Math.min(last, k + 1)], path[Math.max(0, k - 1)]));
  const ridge = path.flatMap((p, k) => {
    if (k < 2 || k > last - 2) return [];
    const way = run(k);
    const r = fat(k / last);
    const up = unit(plus(crown, way, -(crown[0] * way[0] + crown[1] * way[1] + crown[2] * way[2])));
    const root = plus(p, up, r * 0.86);
    return [fang(skin.horn, root, plus(plus(root, up, r * 0.75 + 0.006), way, -r * 0.5), r * 0.55 + 0.002)];
  });
  const hide = path.flatMap((p, k) => {
    const r = fat(k / last);
    if (k < 3 || k > last - 1 || r < thick * 0.4) return [];
    return [-1, 1].flatMap((s) => {
      const way = run(k);
      const side = unit([way[2] * s, 0.55, -way[0] * s]);
      return stand([plate(shade(skin.hide, 1.16), SCALE, [0, 0, 0], [r * 0.95, r * 1.1, r * 0.16], undefined, 0.8)], plus(p, side, r * 0.97), way, side);
    });
  });
  const legs = feet.flatMap((foot, k) => {
    const root = at(hips[k] ?? 0.5);
    const knee = plus(along(root, foot, 0.5), [(foot[0] - root[0]) * 0.5, thick * 0.35, (foot[2] - root[2]) * 0.3]);
    return [
      ...cord(skin.hide, [root, knee, foot], (t) => thick * (0.62 - t * 0.38), 3),
      ...[-1, 0, 1].map((n) => spike(skin.horn, plus(foot, [n * thick * 0.18, 0, thick * 0.1]), plus(foot, [n * thick * 0.3, -thick * 0.06, thick * 0.55]), thick * 0.1)),
    ];
  });
  const plumage = wings
    ? stand(both(set(drakeWing({ bone: skin.hide, skin: skin.belly, claw: skin.horn, plain }), [thick * 0.5, thick * 0.55, 0], [0.1, wings.spread, wings.lift], wings.size)), at(wings.at), crown, run(Math.round(wings.at * last)))
    : [];
  return [
    ...cord((t) => mix(shade(skin.hide, 0.8), skin.hide, t), spine, fat, 5),
    ...hide,
    ...ridge,
    ...legs,
    ...plumage,
    ...set(drake(skin, { open, horns: 0.7 }), plus(at(1), unit(look), thick * 0.2), orient(plus(crown, unit(look), 0.02), look), head),
  ];
}

export const egg = (color: string, seam: string, at: Vec, tall: number, tilt = 0): Piece[] => {
  const girth = (y: number) => 0.385 * Math.sqrt(Math.max(0, 1 - ((y - 0.42) / (y < 0.42 ? 0.46 : 0.6)) ** 2));
  return set(
    [
      ...glow(tube(seam, [0, 0, 0], [0, 1, 0], [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1].map((y) => girth(y) * 0.93))),
      ...[0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9].flatMap((y, row) => {
        const count = Math.max(5, Math.round(girth(y) * 27));
        return around(count, (a, k) => {
          const r = girth(y);
          const slope = (girth(y + 0.03) - girth(y - 0.03)) / 0.06;
          return { ...stand([plate(shade(color, 0.84 + ((k * 3 + row) % 4) * 0.12), SCALE, [0, 0, 0], [(r * 5.7) / count, 0.18, 0.05], undefined, 0.9)], [sin(a) * r, y, cos(a) * r], [sin(a) * slope, 1, cos(a) * slope], [sin(a), -slope, cos(a)])[0], metal: true };
        }, row * 0.35);
      }),
      bead(color, [0, 0.98, 0], [0.16, 0.09, 0.16]),
    ],
    at,
    [tilt, tilt * 2, tilt * 0.7],
    tall,
  );
};
