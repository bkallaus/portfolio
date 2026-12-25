import { bead, type Piece, type Vec } from '../../avatars/piece.ts';
import { along, set } from '../kit.ts';

const { atan2, asin, hypot, max, min, sqrt } = Math;

export const add = (a: Vec, b: Vec, by = 1): Vec => [a[0] + b[0] * by, a[1] + b[1] * by, a[2] + b[2] * by];
export const sub = (a: Vec, b: Vec): Vec => add(a, b, -1);
export const span = (v: Vec): number => hypot(v[0], v[1], v[2]);
export const unit = (v: Vec): Vec => {
  const long = span(v) || 1;
  return [v[0] / long, v[1] / long, v[2] / long];
};
export const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function facing(up: Vec, front: Vec): Vec {
  const y = unit(up);
  const flat = add(front, y, -dot(front, y));
  const z = span(flat) > 0.001 ? unit(flat) : unit(cross([1, 0.01, 0.02], y));
  const x = cross(y, z);
  if (Math.abs(z[0]) > 0.99999) return [atan2(y[2], y[1]), (Math.sign(z[0]) * Math.PI) / 2, 0];
  return [atan2(-z[1], z[2]), asin(max(-1, min(1, z[0]))), atan2(-y[0], x[0])];
}

export const spun = (p: Vec, at: Vec, turn: Vec = [0, 0, 0], scale = 1): Vec => set([bead('#000000', p, [1, 1, 1])], at, turn, scale)[0].at;

export function joint(from: Vec, to: Vec, first: number, second: number, hint: Vec): Vec {
  const way = sub(to, from);
  const axis = unit(way);
  const far = span(way);
  if (far >= first + second) return along(from, to, first / (first + second));
  const t = (first * first - second * second + far * far) / (2 * far);
  const side = unit(add(hint, axis, -dot(hint, axis)));
  return add(add(from, axis, t), side, sqrt(max(0, first * first - t * t)));
}

export type Limb = { from: Vec; mid: Vec; to: Vec; side: number };
export type Pose = {
  scale?: number;
  girth?: number;
  wide?: number;
  tall?: number;
  hips: Vec;
  lean?: Vec;
  look?: Vec;
  feet: readonly [Vec, Vec];
  toes: readonly [number, number];
  hands: readonly [Vec, Vec];
  elbows?: readonly [Vec, Vec];
  knees?: readonly [Vec, Vec];
};
export type Rig = {
  scale: number;
  girth: number;
  hips: Vec;
  lean: Vec;
  toes: readonly [number, number];
  arms: readonly [Limb, Limb];
  legs: readonly [Limb, Limb];
  torso: (pieces: readonly Piece[]) => Piece[];
  skull: (pieces: readonly Piece[], grow?: number) => Piece[];
  spot: (p: Vec) => Vec;
};

export function rigOf(pose: Pose): Rig {
  const { scale = 1, wide = 1, tall = 1, hips, lean = [0, 0, 0], look = [0, 0, 0], feet, toes, hands } = pose;
  const { elbows = [[-1, -0.7, -0.5], [1, -0.7, -0.5]], knees = [[-0.25, 0, 1], [0.25, 0, 1]] } = pose;
  const spot = (p: Vec) => spun(p, hips, lean, scale);
  const nape = spot([0, 0.31 * tall, 0.004]);
  const arm = (side: number, k: 0 | 1): Limb => {
    const from = spot([side * 0.15 * wide, 0.252 * tall, 0]);
    return { from, mid: joint(from, hands[k], 0.135 * scale, 0.17 * scale, elbows[k]), to: hands[k], side };
  };
  const leg = (side: number, k: 0 | 1): Limb => {
    const from = spun([side * 0.068 * wide, -0.005, 0], hips, [0, lean[1] * 0.4, 0], scale);
    const to = add(feet[k], [0, 0.05 * scale, 0]);
    return { from, mid: joint(from, to, 0.175 * scale, 0.165 * scale, knees[k]), to, side };
  };
  return {
    scale,
    girth: pose.girth ?? scale,
    hips,
    lean,
    toes,
    arms: [arm(-1, 0), arm(1, 1)],
    legs: [leg(-1, 0), leg(1, 1)],
    torso: (pieces) => set(pieces, hips, lean, scale),
    skull: (pieces, grow = 1) => set(pieces, spun([0, 0.078 * scale * grow, 0.01 * scale], nape, look), look, scale * grow),
    spot,
  };
}
