import { mix, shade } from '../../avatars/dye.ts';
import { bead, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { aim, along, around, blade, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { bend, DAGS, folds, hoop, IRON, LEAF, locate, orb, patch, PARCHMENT, SCRAP, sagOf, shift, skirt, STEEL, stitches, TONGUE, wire } from './parts.ts';

const { sin, cos, hypot, sqrt, max, PI } = Math;

export type Foot = { at: Vec; toe: number; tilt?: number };
export type Grip = { at: Vec; turn?: Vec; open?: number };
export type Stance = { hips: Vec; spine: Vec; head: Vec; feet: readonly [Foot, Foot]; hands: readonly [Grip, Grip]; elbows?: readonly [Vec, Vec]; neck?: Vec; bulk?: number };
export type Rig = {
  stance: Stance;
  hip: readonly Vec[];
  knee: readonly Vec[];
  ankle: readonly Vec[];
  shoulder: readonly Vec[];
  elbow: readonly Vec[];
  wrist: readonly Vec[];
  neck: Vec;
  skull: Vec;
};

const THIGH = 0.168;
const SHIN = 0.166;
const UPPER = 0.165;
const FORE = 0.16;
const SIDES = [-1, 1];

function joint(root: Vec, end: Vec, upper: number, lower: number, pole: Vec): Vec {
  const [x, y, z] = [end[0] - root[0], end[1] - root[1], end[2] - root[2]];
  const d = hypot(x, y, z);
  const grown = max(1, d / ((upper + lower) * 0.995));
  const [u, l] = [upper * grown, lower * grown];
  const reach = (u * u - l * l + d * d) / (2 * d);
  const out = sqrt(max(0, u * u - reach * reach));
  const dir: Vec = [x / d, y / d, z / d];
  const dot = pole[0] * dir[0] + pole[1] * dir[1] + pole[2] * dir[2];
  const side: Vec = [pole[0] - dir[0] * dot, pole[1] - dir[1] * dot, pole[2] - dir[2] * dot];
  const long = hypot(side[0], side[1], side[2]) || 1;
  return [0, 1, 2].map((k) => root[k] + dir[k] * reach + (side[k] / long) * out) as unknown as Vec;
}

export function rigOf(stance: Stance): Rig {
  const { hips, spine, feet, hands, elbows, head } = stance;
  const upon = (at: Vec) => locate(at, hips, spine);
  const hip = SIDES.map((s): Vec => shift(hips, [s * 0.052, -0.012, 0.004]));
  const ankle = feet.map((foot) => locate([0, 0.05, 0], foot.at, [foot.tilt ?? 0, foot.toe, 0]));
  const shoulder = SIDES.map((s) => upon([s * 0.118, 0.212, 0.004]));
  const neck = upon([0, 0.262, 0.026]);
  const elbow = hands.map((hand, k) => joint(shoulder[k], hand.at, UPPER, FORE + 0.03, elbows?.[k] ?? [SIDES[k] * 0.7, -0.6, -0.5]));
  return {
    stance,
    hip,
    ankle,
    knee: feet.map((foot, k) => joint(hip[k], ankle[k], THIGH, SHIN, [sin(foot.toe) + SIDES[k] * 0.25, 0.15, cos(foot.toe)])),
    shoulder,
    elbow,
    wrist: hands.map((hand, k) => {
      const from = elbow[k];
      const far = hypot(hand.at[0] - from[0], hand.at[1] - from[1], hand.at[2] - from[2]);
      return along(from, hand.at, max(0.5, (far - 0.034) / far));
    }),
    neck,
    skull: shift(neck, locate(stance.neck ?? [0, 0.052, 0.04], [0, 0, 0], head)),
  };
}

export const onChest = (rig: Rig, pieces: readonly Piece[]): Piece[] => set(pieces, rig.stance.hips, rig.stance.spine);
export const onHead = (rig: Rig, pieces: readonly Piece[], size = 1.12): Piece[] => set(pieces, rig.skull, rig.stance.head, size);
export const heldAt = (at: Vec, turn: Vec, up: number): Vec => locate([0, up, 0], at, turn);

const claw = (at: Vec, turn: Vec, size: number): Piece => blade('#cfc09a', at, [size * 0.8, size * 2, size * 0.7], turn, 0.35);

export function fist(rig: Rig, k: number, skin: string, thick = 0.05): Piece[] {
  const { hands } = rig.stance;
  const { at, turn = [0, 0, 0] } = hands[k];
  const wrist = rig.wrist[k];
  const local = locate([0, 0, 0], at);
  const palm = along(wrist, at, 0.55);
  const knuckle = shade(skin, 1.12);
  const back = undo(turn, [wrist[0] - at[0], wrist[1] - at[1], wrist[2] - at[2]]);
  const facing = Math.atan2(back[0], back[2]);
  return [
    orb(skin, palm, [0.056, 0.06, 0.056], turn),
    ...set(
      [
        ...[0, 1, 2, 3].flatMap((f) => {
          const y = 0.0265 - f * 0.0172;
          const wide = thick * (1.08 - Math.abs(f - 1.3) * 0.05);
          return [
            hoop(f % 2 ? shade(skin, 0.94) : skin, [0, y, 0], [wide * 1.1, 0.0185, wide * 1.1]),
            ...[2.0, 3.2].map((a) => orb(knuckle, [sin(facing + a) * wide * 0.5, y, cos(facing + a) * wide * 0.5], [0.0225, 0.0185, 0.0225])),
            claw([sin(facing + 4.45) * wide * 0.6, y, cos(facing + 4.45) * wide * 0.6], [PI / 2, facing + 6, 0], 0.0095),
          ];
        }),
        ...bend(knuckle, [[sin(facing + 0.5) * thick * 0.5, 0.012, cos(facing + 0.5) * thick * 0.5], [sin(facing - 0.7) * thick * 0.66, 0.036, cos(facing - 0.7) * thick * 0.66], [sin(facing - 1.7) * thick * 0.6, 0.041, cos(facing - 1.7) * thick * 0.6]], [0.012, 0.0115, 0.008], 3),
      ],
      local,
      turn,
    ),
  ];
}

function undo(turn: Vec, v: Vec): Vec {
  const axes: Vec[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  return axes.map((axis) => {
    const [x, y, z] = locate(axis, [0, 0, 0], turn);
    return x * v[0] + y * v[1] + z * v[2];
  }) as unknown as Vec;
}

export function openHand(rig: Rig, k: number, skin: string): Piece[] {
  const { at, turn = [0, 0, 0], open = 0.5 } = rig.stance.hands[k];
  const side = SIDES[k];
  const finger = (x: number, spread: number, long: number): Piece[] => {
    const root: Vec = [x, 0.022, 0];
    const mid: Vec = [x + spread * long * 0.5, 0.022 + long * 0.52, 0.01 + open * 0.01];
    const end: Vec = [x + spread * long * 0.8, 0.022 + long * (1 - open * 0.45), 0.012 + open * long * 0.7];
    return [...bend(skin, [root, mid, end], [0.0095, 0.0098, 0.0065], 2), orb(shade(skin, 1.12), mid, [0.021, 0.02, 0.021]), claw(shift(end, [0, 0.004, 0.006 + open * 0.006]), [open * 1.6, 0, -spread * 0.8], 0.0095)];
  };
  return [
    tube(skin, rig.wrist[k], at, [0.021, 0.024, 0.022]),
    ...set([orb(skin, [0, 0.004, 0], [0.056, 0.062, 0.034]), ...finger(-0.021, -0.35, 0.056), ...finger(-0.007, -0.1, 0.066), ...finger(0.007, 0.12, 0.064), ...finger(0.021, 0.38, 0.053), ...bend(skin, [[-side * 0.018, -0.008, 0.006], [-side * 0.044, 0.004, 0.014], [-side * 0.05, 0.028, 0.026]], [0.011, 0.0115, 0.006], 3)], at, turn),
  ];
}

export type Sleeve = { skin: string; cloth?: string; short?: boolean; wraps?: string; bracer?: string; pad?: string };

export function arm(rig: Rig, k: number, { skin, cloth, short, wraps, bracer, pad }: Sleeve): Piece[] {
  const [shoulder, elbow, wrist] = [rig.shoulder[k], rig.elbow[k], rig.wrist[k]];
  const upTurn = aim(shoulder, elbow);
  const foreTurn = aim(elbow, wrist);
  const cuff = along(shoulder, elbow, short ? 0.62 : 0.98);
  return [
    orb(cloth ?? skin, shoulder, [0.09, 0.09, 0.09]),
    tube(skin, shoulder, elbow, [0.036, 0.0395, 0.034, 0.027, 0.028]),
    orb(skin, elbow, [0.056, 0.056, 0.056]),
    tube(skin, elbow, along(elbow, wrist, 1.08), [0.026, 0.0345, 0.03, 0.023, 0.021]),
    ...(cloth
      ? [
          tube(cloth, along(shoulder, elbow, -0.08), cuff, [0.041, 0.044, 0.041, 0.041, 0.044]),
          ...folds(cloth, shoulder, cuff, 0.0445, 5, k),
          ...set(skirt(0, { colors: [cloth, shade(cloth, 0.85)], outlines: DAGS, count: 7, size: [0.046, 0.044], radius: 0.043, flat: 1, tilt: 0.25 }), cuff, [upTurn[0] + PI, 0, -upTurn[2]]),
        ]
      : []),
    ...(cloth && !short ? [tube(shade(cloth, 0.92), elbow, along(elbow, wrist, 0.5), [0.041, 0.045, 0.043]), ...set(skirt(0, { colors: [shade(cloth, 1.08), cloth], outlines: DAGS, count: 7, size: [0.042, 0.04], radius: 0.041, flat: 1, tilt: 0.3 }), along(elbow, wrist, 0.46), [foreTurn[0] + PI, 0, -foreTurn[2]])] : []),
    ...(wraps ? [0.46, 0.56, 0.66, 0.76, 0.86, 0.95].map((t, n) => set([hoop(shade(wraps, n % 2 ? 0.84 : 1.08), [0, 0, 0], [0.079 - t * 0.024, 0.0165, 0.079 - t * 0.024], [(n % 2 ? 0.24 : -0.12), 0, 0])], along(elbow, wrist, t), foreTurn)[0]) : []),
    ...(bracer ? bracerOn(along(elbow, wrist, 0.14), along(elbow, wrist, 0.96), foreTurn, bracer) : []),
    ...(pad ? padOn(elbow, foreTurn, pad) : []),
  ];
}

const bracerOn = (a: Vec, b: Vec, turn: Vec, color: string): Piece[] => [
  tube(color, a, b, [0.04, 0.042, 0.036, 0.031, 0.031]),
  ...[0.04, 0.5, 0.96].map((t) => set([hoop(shade(color, 1.3), [0, 0, 0], [0.095 - t * 0.022, 0.01, 0.095 - t * 0.022])], along(a, b, t), turn)[0]),
  ...[0.27, 0.73].flatMap((t) => set(metal(...around(6, (r) => bead(STEEL, [sin(r) * (0.041 - t * 0.008), 0, cos(r) * (0.041 - t * 0.008)], [0.011, 0.011, 0.011]))), along(a, b, t), turn)),
];

const padOn = (at: Vec, turn: Vec, color: string): Piece[] => set([...metal(orb(color, [0, 0, -0.012], [0.072, 0.072, 0.062]), blade(shade(color, 1.2), [0, 0.01, -0.055], [0.024, 0.05, 0.02], [-PI / 2, 0, 0], 0.2))], at, turn);

export type Trouser = { skin: string; cloth: string; boots?: string; wraps?: string; patch?: string; plate?: string; loose?: number; buckle?: string };

export function leg(rig: Rig, k: number, { skin, cloth, boots, wraps, patch: dye, plate: guard, loose = 1, buckle = IRON }: Trouser): Piece[] {
  const [hip, knee, ankle] = [rig.hip[k], rig.knee[k], rig.ankle[k]];
  const foot = rig.stance.feet[k];
  const turn: Vec = [foot.tilt ?? 0, foot.toe, 0];
  const shin = aim(ankle, knee);
  const hem = along(knee, ankle, 0.5);
  const face: Vec = [shin[0] * 0.3 - 0.25, foot.toe, 0];
  const front = (t: number, out: number): Vec => shift(along(knee, ankle, t), [sin(foot.toe) * out, 0, cos(foot.toe) * out]);
  return [
    tube(cloth, hip, knee, [0.056 * loose, 0.0565 * loose, 0.05 * loose, 0.042 * loose, 0.039]),
    orb(cloth, knee, [0.082 * loose, 0.082, 0.082 * loose]),
    tube(shade(cloth, 0.95), knee, hem, [0.039 * loose, 0.044 * loose, 0.042 * loose]),
    ...folds(cloth, hip, knee, 0.053 * loose, 6, k),
    ...set(skirt(0, { colors: [cloth, shade(cloth, 0.84), shade(cloth, 1.12)], outlines: DAGS, count: 8, size: [0.042, 0.05], radius: 0.037 * loose, flat: 1, tilt: 0.24 }), hem, [0, 0, 0]),
    tube(skin, along(knee, ankle, 0.35), ankle, [0.034, 0.035, 0.028, 0.0235, 0.025]),
    ...(wraps ? [0.52, 0.62, 0.72, 0.82, 0.92].map((t, n) => set([hoop(shade(wraps, n % 2 ? 0.84 : 1.1), [0, 0, 0], [0.084 - t * 0.022, 0.018, 0.084 - t * 0.022], [(n % 2 ? 0.22 : -0.14), 0, 0])], along(knee, ankle, t), shin)[0]) : []),
    ...(boots ? boot(foot.at, turn, boots, ankle, along(ankle, knee, 0.52), buckle) : bareFoot(foot.at, turn, skin)),
    ...(dye ? patch(dye, front(-0.06, 0.044 * loose), [face[0] - 0.12, foot.toe, 0.12], [0.056, 0.052], PARCHMENT, 0.55) : []),
    ...(guard ? kneecap(front(0, 0.036), [face[0], foot.toe, 0], guard) : []),
  ];
}

const kneecap = (at: Vec, turn: Vec, color: string): Piece[] =>
  set([...metal(orb(color, [0, 0, 0], [0.092, 0.1, 0.062]), ring(shade(color, 1.25), [0, 0, 0.004], [0.106, 0.112, 0.02]), blade(shade(color, 1.2), [0, 0.004, 0.044], [0.028, 0.052, 0.026], [PI / 2 - 0.3, 0, 0], 0.2)), ...metal(...around(5, (a) => bead(STEEL, [sin(a) * 0.041, cos(a) * 0.043, 0.02], [0.01, 0.01, 0.01])))], at, turn);

const bareFoot = (at: Vec, turn: Vec, skin: string): Piece[] =>
  set(
    [
      orb(skin, [0, 0.024, -0.018], [0.058, 0.05, 0.062]),
      tube(skin, [0, 0.046, -0.004], [0, 0.017, 0.07], [0.027, 0.03, 0.029, 0.022]),
      ...[-0.027, 0, 0.027].flatMap((x, k) => [
        ...bend(shade(skin, k === 1 ? 1.08 : 1), [[x * 0.7, 0.02, 0.058], [x * 1.15, 0.026, 0.092], [x * 1.35, 0.011, 0.116]], [0.015, 0.0145, 0.011], 3),
        orb(shade(skin, 1.14), [x * 1.15, 0.031, 0.092], [0.025, 0.018, 0.022]),
        claw([x * 1.42, 0.008, 0.132], [PI / 2 + 0.25, 0, -x * 5], 0.0125),
      ]),
    ],
    at,
    turn,
  );

function boot(at: Vec, turn: Vec, color: string, ankle: Vec, top: Vec, buckle: string): Piece[] {
  const sole = shade(color, 0.5);
  return [
    ...set(
      [
        orb(color, [0, 0.032, -0.014], [0.07, 0.066, 0.076]),
        ...bend(color, [[0, 0.036, 0], [0, 0.03, 0.05], [0, 0.026, 0.095], [0, 0.044, 0.132], [0, 0.07, 0.136]], [0.035, 0.036, 0.033, 0.018, 0.005], 4),
        slab(sole, [0, 0.006, 0.004], [0.066, 0.014, 0.085]),
        slab(sole, [0, 0.004, 0.066], [0.07, 0.013, 0.072]),
        ...bend(shade(color, 0.72), [[-0.034, 0.028, 0.052], [0, 0.066, 0.05], [0.034, 0.028, 0.052]], [0.007, 0.008, 0.007], 3),
        ...metal(slab(buckle, [0, 0.067, 0.05], [0.026, 0.008, 0.024]), slab(shade(buckle, 0.4), [0, 0.0705, 0.05], [0.014, 0.004, 0.012])),
        ...stitches([-0.032, 0.03, 0.078], [0.032, 0.03, 0.078], 5, [-1.1, 0, 0], PARCHMENT, 0.01),
      ],
      at,
      turn,
    ),
    tube(color, ankle, top, [0.035, 0.036, 0.042, 0.05]),
    ...set(skirt(0, { colors: [shade(color, 1.28), shade(color, 1.1)], outlines: [SCRAP, TONGUE], count: 7, size: [0.052, 0.042], radius: 0.051, flat: 1, tilt: 0.32 }), top, [0, turn[1], 0]),
  ];
}

const GIRTH: readonly (readonly [number, number])[] = [[-0.06, 0.082], [0, 0.078], [0.06, 0.074], [0.12, 0.086], [0.17, 0.098], [0.215, 0.096], [0.26, 0.055]];
export function girth(y: number): number {
  const k = max(0, GIRTH.findIndex(([at]) => at > y) - 1);
  const [a, b] = [GIRTH[k], GIRTH[k + 1]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
}

export function trunk(skin: string, cloth: string, belly = 0): Piece[] {
  const flat = (p: Piece): Piece => ({ ...p, size: [p.size[0], p.size[1], 0.8] });
  return [
    flat({ form: 'turned', color: cloth, at: [0, 0.1, 0], size: [1, 0.32, 0.8], shape: [[0.074, -0.5], [0.082, -0.36], [0.077, -0.2], [0.075, 0], [0.088, 0.14], [0.098, 0.28], [0.092, 0.4], [0.05, 0.5]] }),
    orb(shade(cloth, 0.95), [0, 0.175, -0.042], [0.178, 0.15, 0.108]),
    ...(belly ? [orb(cloth, [0, 0.06, 0.03 + belly * 0.02], [0.15 + belly * 0.02, 0.15, 0.12 + belly * 0.05])] : []),
    tube(skin, [0, 0.21, 0.004], [0, 0.315, 0.056], [0.045, 0.034, 0.031, 0.034]),
    ...[-0.013, 0.013].map((x) => tube(shade(skin, 1.1), [x * 2.2, 0.262, 0.056], [x, 0.225, 0.07], [0.005, 0.008, 0.005])),
  ];
}

export function scales(colors: readonly string[], rows: number, from: number, to: number, options: { count?: number; size?: readonly [number, number]; outline?: Outline; shine?: boolean; grow?: number } = {}): Piece[] {
  const { count = 13, size = [0.052, 0.054], outline = TONGUE, shine = false, grow = 0.008 } = options;
  return Array.from({ length: rows }, (_, r) => {
    const y = from + ((to - from) * r) / max(1, rows - 1);
    return skirt(y, { colors: colors.map((c) => shade(c, 0.9 + (r % 3) * 0.1)), outlines: [outline], count, size, radius: girth(y) + grow + r * 0.0012, tilt: 0.16, from: (r % 2) * (PI / count), shine, jitter: 0.06 });
  }).flat();
}

export function jerkin(hides: readonly string[], trim: string): Piece[] {
  const panel = (a: number, y: number, w: number, h: number, color: string, k: number): Piece[] => {
    const r = girth(y) + 0.007;
    const sag = (w * w) / (2 * r);
    return patch(color, [sin(a) * r, y, cos(a) * r * 0.8], [y > 0.17 ? -0.28 * cos(a) : 0.1 * cos(a), a * 1.04, 0.05 * sin(k * 3)], [w, h], trim, sag / 1.0);
  };
  const spots = [[-0.62, 0.175, 0.098, 0.1], [0.62, 0.175, 0.098, 0.1], [-0.55, 0.075, 0.088, 0.106], [0.55, 0.078, 0.088, 0.1], [-1.65, 0.16, 0.1, 0.11], [1.65, 0.16, 0.1, 0.11], [-1.6, 0.06, 0.09, 0.1], [1.6, 0.06, 0.09, 0.1], [2.6, 0.09, 0.1, 0.15], [-2.6, 0.09, 0.1, 0.15]];
  return spots.flatMap(([a, y, w, h], k) => panel(a, y, w, h, hides[(k * 3) % hides.length], k));
}

export function belt(color: string, buckle: string, y = 0.02, wide = 0.03): Piece[] {
  const r = girth(y) + 0.013;
  return [
    { form: 'turned', color, at: [0, y, 0], size: [1, wide, 0.82], shape: [[r - 0.004, -0.5], [r, -0.3], [r, 0.3], [r - 0.004, 0.5]] },
    ...metal(ring(buckle, [0, y, r * 0.82 + 0.004], [0.048, 0.044, 0.01]), slab(shade(buckle, 1.2), [0.004, y, r * 0.82 + 0.008], [0.032, 0.006, 0.006]), ...around(11, (a) => bead(buckle, [sin(a) * r, y, cos(a) * r * 0.82], [0.01, 0.01, 0.01]), 0.5, PI * 2 - 1)),
    plate(shade(color, 1.15), TONGUE, [0.052, y - 0.045, r * 0.8], [0.024, 0.09, 0.007], [-0.14, 0.3, 0.12], 0.4),
  ];
}

export const pouch = (at: Vec, turn: Vec, size: number, color: string, button: string): Piece[] =>
  set([orb(color, [0, -0.02, 0], [0.9, 0.96, 0.56]), plate(shade(color, 1.18), TONGUE, [0, 0.16, 0.22], [0.92, 0.62, 0.1], [-0.12, 0, 0], 0.6, 0.6), ...stitches([-0.36, -0.3, 0.24], [0.36, -0.3, 0.24], 5, [0.1, 0, 0], PARCHMENT, 0.1), ...metal(bead(button, [0, -0.02, 0.33], [0.17, 0.17, 0.12])), slab(shade(color, 0.6), [0, 0.42, 0.0], [0.2, 0.3, 0.3])], at, turn, size);

export const strap = (points: readonly Vec[], wide: number, color: string, stud: string): Piece[] => {
  const pieces = bend(color, points, points.map(() => wide), 2).map((p) => ({ ...p, size: [1, p.size[1], 0.36] as Vec }));
  return [...pieces, ...metal(...pieces.filter((_, k) => k % 3 === 1).map((p) => bead(stud, shift(p.at, [0, 0, wide * 0.38]), [0.01, 0.01, 0.01])))];
};

export const sash = (color: string, stud: string, side = 1): Piece[] =>
  strap([[side * 0.092, 0.225, 0.01], [side * 0.064, 0.2, 0.084], [0, 0.13, 0.09], [-side * 0.068, 0.05, 0.068], [-side * 0.094, 0.026, 0.006], [-side * 0.04, 0.09, -0.098], [side * 0.05, 0.2, -0.105], [side * 0.092, 0.23, -0.02]], 0.0165, color, stud);

export function cuirass(color: string, trim: string, dents = 3): Piece[] {
  const flat = 0.84;
  const shell = (c: string, y: number, h: number, shape: Outline): Piece => ({ form: 'turned', color: c, at: [0, y, 0.004], size: [1, h, flat], shape });
  return [
    ...metal(
      shell(color, 0.142, 0.2, [[0.1, -0.5], [0.106, -0.44], [0.1, -0.3], [0.112, 0], [0.122, 0.2], [0.115, 0.38], [0.082, 0.5]]),
      shell(trim, 0.046, 0.02, [[0.1, -0.5], [0.11, -0.2], [0.11, 0.2], [0.102, 0.5]]),
      shell(trim, 0.238, 0.026, [[0.09, -0.5], [0.088, 0], [0.08, 0.5]]),
      tube(shade(color, 1.15), [0, 0.06, 0.094], [0, 0.225, 0.088], [0.006, 0.013, 0.006]),
      ...Array.from({ length: dents }, (_, k) => bead(shade(color, 0.55), [sin(k * 2.4 - 0.7) * 0.075, 0.12 + (k % 2) * 0.06, 0.081 + cos(k * 2) * 0.004], [0.026, 0.02, 0.01], [0, sin(k * 2.4 - 0.7) * 0.8, k])),
      ...around(9, (a) => bead(shade(trim, 1.25), [sin(a) * 0.111, 0.046, cos(a) * 0.111 * flat + 0.004], [0.012, 0.012, 0.012]), -1.6, 3.2),
    ),
    ...around(4, (a, k) => skirt(0.036 - k * 0.026, { colors: [color, shade(color, 0.86)], outlines: [SCRAP], count: 3, size: [0.09, 0.036], radius: 0.112 + k * 0.004, flat: 0.86, tilt: 0.24, from: a * 0 - 0.75, sweep: 1.5, shine: true, thick: 0.007 })).flat(),
  ];
}

export function shoulderPlate(rig: Rig, k: number, colors: readonly [string, string], size = 1, spike = false): Piece[] {
  const side = SIDES[k];
  const [color, trim] = colors;
  return set(
    metal(
      { form: 'turned', color, at: [0, 0.012, 0], size: [1, 0.09, 1.05], shape: [[0.07, -0.5], [0.074, -0.3], [0.066, 0.05], [0.044, 0.34], [0.012, 0.5]] },
      hoop(trim, [0, -0.03, 0], [0.158, 0.016, 0.166]),
      ...[1, 2].map((n): Piece => ({ form: 'turned', color: n % 2 ? shade(color, 0.86) : color, at: [side * n * 0.008, -0.034 - n * 0.024, 0], size: [1, 0.034, 1.05], shape: [[0.066 - n * 0.004, -0.5], [0.069 - n * 0.004, -0.3], [0.058 - n * 0.003, 0.5]] })),
      ...around(8, (a) => bead(shade(trim, 1.2), [sin(a) * 0.075, -0.022, cos(a) * 0.079], [0.012, 0.012, 0.012])),
      ...(spike ? [blade(trim, [0, 0.095, 0], [0.034, 0.1, 0.034], undefined, 0.15), hoop(trim, [0, 0.05, 0], [0.05, 0.014, 0.05])] : []),
    ),
    shift(rig.shoulder[k], [side * 0.012, 0.022, 0]),
    [0, 0, -side * 0.45],
    size,
  );
}

export const furMantle = (color: string, y = 0.23, reach = 1): Piece[] =>
  [0, 1, 2, 3].flatMap((row) =>
    around(34, (a, k): Piece => {
      const r = (0.076 + row * 0.022) * reach;
      const strand: Piece = { form: 'blade', color: mix(shade(color, 0.8 + ((k * 3 + row) % 4) * 0.12), '#cbbd96', row === 0 ? 0.22 : 0), at: [0, -0.024, 0], size: [0.019, 0.058 + ((k * 7) % 5) * 0.007, 0.017], turn: [PI, 0, 0.3 * sin(k * 2.3)], taper: 0.45 };
      return set(set([strand], [0, 0, 0], [-0.95 + row * 0.2, 0, 0]), [sin(a) * r, y + 0.028 - row * 0.019, cos(a) * r * 0.86], [0, a, 0])[0];
    }, row * 0.09),
  );

export const plumage = (colors: readonly string[], rows: number, y = 0.24, sweep = 4.2, long = 0.1): Piece[] =>
  Array.from({ length: rows }, (_, r) => skirt(y - r * long * 0.52, { colors: colors.map((c) => shade(c, 0.86 + (r % 3) * 0.14)), outlines: [LEAF], count: 11 + r * 2, size: [0.052, long * (1 + r * 0.08)], thick: 0.007, radius: 0.1 + r * 0.018, flat: 0.92, tilt: 0.3, from: PI - sweep / 2 + (r % 2) * 0.08, sweep })).flat();

export const bandolier = (side: number, lit: string, make: (at: Vec, turn: Vec, size: number, lit: string) => Piece[]): Piece[] => [0, 1, 2, 3].flatMap((k) => make([side * (0.07 - k * 0.042), 0.196 - k * 0.043, 0.1 - Math.abs(k - 1.5) * 0.006], [0.1, side * (0.3 - k * 0.2), side * 0.5], 0.062, lit));

export const dress = (cloth: string, hem: string, long = 0.2, flare = 0.2, lean = 0): Piece[] => {
  const low = -long;
  const at = (a: number, r: number, y: number): Vec => [sin(a) * r, y, cos(a) * r * 0.86];
  return [
    { form: 'turned', color: cloth, at: [0, 0.1, 0], size: [1, 0.26, 0.82], shape: [[0.088, -0.5], [0.086, -0.2], [0.098, 0.1], [0.108, 0.3], [0.09, 0.44], [0.056, 0.5]] },
    orb(cloth, [0, 0.172, -0.044], [0.196, 0.165, 0.118]),
    ...set([
      { form: 'turned', color: cloth, at: [0, (0.02 + low) / 2, 0], size: [1, 0.02 - low, 0.86], shape: [[flare, -0.5], [flare * 0.93, -0.36], [flare * 0.72, 0], [flare * 0.55, 0.3], [0.09, 0.5]] },
      ...around(13, (a, k) => bend(shade(cloth, k % 2 ? 1.16 : 0.8), [at(a, 0.09, 0.01), at(a + 0.05, flare * 0.6, low * 0.45), at(a + 0.08, flare * 0.99, low)], [0.003, 0.009, 0.014], 1)).flat(),
      ...skirt(low + 0.02, { colors: [hem, shade(hem, 0.82)], outlines: DAGS, count: 19, size: [flare * 0.36, 0.05], radius: flare * 1.0, flat: 0.86, tilt: 0.25 }),
    ], [0, 0, 0], [-lean, 0, 0]),
  ];
};

export const apron = (color: string, trim: string, patches: readonly string[]): Piece[] => [
  plate(color, [[-0.36, 0.5], [0.36, 0.5], [0.42, 0.16], [0.5, 0.08], [0.48, -0.48], [0.2, -0.5], [-0.12, -0.46], [-0.48, -0.5], [-0.5, 0.08], [-0.42, 0.16]], [0, 0.03, 0.094], [0.156, 0.31, 0.01], [-0.08, 0, 0], 0.4, sagOf(0.156, 0.1, 0.01)),
  ...stitches([-0.05, 0.166, 0.081], [0.05, 0.166, 0.081], 8, [-0.08, 0, 0], trim),
  ...wire(shade(color, 0.7), [[-0.052, 0.175, 0.078], [-0.06, 0.235, 0.05], [-0.04, 0.265, -0.02]], 0.012),
  ...wire(shade(color, 0.7), [[0.052, 0.175, 0.078], [0.06, 0.235, 0.05], [0.04, 0.265, -0.02]], 0.012),
  ...patches.flatMap((dye, k) => patch(dye, [[-0.036, -0.058, 0.109], [0.038, 0.09, 0.094], [0.036, -0.08, 0.11]][k] as unknown as Vec, [-0.08, k ? 0.3 : -0.3, 0.1 - k * 0.12], [0.056, 0.052], trim)),
];

