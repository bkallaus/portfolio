import { bead, type Piece, type Vec } from '../../avatars/piece.ts';
import { along, set } from '../kit.ts';
import { dot, minus, plus, span, unit } from './parts.ts';

const { cos, sin, sqrt } = Math;
const THIGH = 0.24;
const SHIN = 0.235;
const UPPER = 0.18;
const REACH = 0.2;
const WRIST = 0.8;
export const SOLE = 0.05;
export type Frame = { at: Vec; turn: Vec };
export type Step = { at: Vec; toe: number; heel?: number };
export type Stance = {
  hips: Vec;
  yaw?: number;
  torso: Vec;
  gaze: Vec;
  feet: readonly [Step, Step];
  hands: readonly [Vec, Vec];
  elbows?: readonly [Vec, Vec];
  knees?: readonly [Vec, Vec];
  broad?: number;
};
export type Leg = { hip: Vec; knee: Vec; ankle: Vec; step: Step; front: Vec; side: number };
export type Arm = { shoulder: Vec; elbow: Vec; wrist: Vec; hand: Vec; side: number };
export type Rig = { hips: Vec; torso: Frame; head: Frame; neck: Vec; legs: readonly [Leg, Leg]; arms: readonly [Arm, Arm] };

export const spot = (frame: Frame, v: Vec): Vec => set([bead('#000000', v, [1, 1, 1])], frame.at, frame.turn)[0].at;
export const pin = (frame: Frame, pieces: readonly Piece[], scale = 1): Piece[] => set(pieces, frame.at, frame.turn, scale);

export function bent(from: Vec, to: Vec, upper: number, lower: number, pole: Vec): { joint: Vec; end: Vec } {
  const way = unit(minus(to, from));
  const far = Math.min(span(minus(to, from)), (upper + lower) * 0.995);
  const run = (upper * upper - lower * lower + far * far) / (2 * far);
  const rise = sqrt(Math.max(0, upper * upper - run * run));
  const off = unit(plus(pole, way, -dot(pole, way)));
  return { joint: plus(plus(from, way, run), off, rise), end: plus(from, way, far) };
}

export function pose(stance: Stance): Rig {
  const { hips, yaw = 0, broad = 1 } = stance;
  const torso: Frame = { at: hips, turn: stance.torso };
  const legs = ([0, 1] as const).map((k): Leg => {
    const side = k ? 1 : -1;
    const step = stance.feet[k];
    const front: Vec = [sin(step.toe), 0, cos(step.toe)];
    const hip: Vec = [hips[0] + cos(yaw) * 0.066 * side, hips[1] - 0.01, hips[2] - sin(yaw) * 0.066 * side];
    const raise = step.heel ?? 0;
    const goal: Vec = [step.at[0] - front[0] * raise * 0.4, step.at[1] + SOLE + raise, step.at[2] - front[2] * raise * 0.4];
    const { joint, end } = bent(hip, goal, THIGH, SHIN, stance.knees?.[k] ?? plus(front, [side * 0.25, 0, 0]));
    return { hip, knee: joint, ankle: end, step, front, side };
  }) as [Leg, Leg];
  const arms = ([0, 1] as const).map((k): Arm => {
    const side = k ? 1 : -1;
    const shoulder = spot(torso, [side * 0.142 * broad, 0.285, -0.004]);
    const { joint, end } = bent(shoulder, stance.hands[k], UPPER, REACH, stance.elbows?.[k] ?? [side * 0.7, -0.8, -0.5]);
    return { shoulder, elbow: joint, wrist: along(joint, end, WRIST), hand: end, side };
  }) as [Arm, Arm];
  const neck = spot(torso, [0, 0.335, 0.004]);
  return { hips, torso, neck, legs, arms, head: { at: plus(spot(torso, [0, 0.375, 0.012]), [0, 0.066, 0.012]), turn: stance.gaze } };
}
