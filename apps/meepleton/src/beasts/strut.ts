import type { Point } from '../realm.ts';
import { type Foot, footfallsWithin, footOnTrail, type Gait, sway } from './gait.ts';
import { type Joint, JOINTS, type Stance } from './titanModel.ts';
import { mix, ramp, type Track } from './track.ts';

export const STANCE_WIDTH = 0.29;
export const GAITS = (size: number): Gait => ({ stride: 1.5 * size, planted: 0.62 });
export const SIDES: readonly (1 | -1)[] = [1, -1];

export const NEUTRAL: Stance = {
  hipX: 0, hipY: 0.82, hipZ: 0, hipPitch: 0, hipRoll: 0, hipYaw: 0, chestPitch: 0.1, chestRoll: 0, chestYaw: 0, headPitch: 0, headYaw: 0, headRoll: 0,
  leftHandX: 1, leftHandY: 0.72, leftHandZ: 0.16, leftPalm: 0, rightHandX: -1, rightHandY: 0.72, rightHandZ: 0.16, rightPalm: 0,
  leftFootX: STANCE_WIDTH, leftFootY: 0, leftFootZ: 0, rightFootX: -STANCE_WIDTH, rightFootY: 0, rightFootZ: 0,
};

const FEET = new Set<Joint>(['leftFootX', 'leftFootY', 'leftFootZ', 'rightFootX', 'rightFootY', 'rightFootZ']);
const foot: Foot = { along: 0, lift: 0 }, spot = { x: 0, y: 0, z: 0 }, ahead = { x: 0, y: 0, z: 0 };

export function footPlace(track: Track, along: number, side: number, size: number, out: Point): void {
  track.at(along, spot);
  track.headingAt(along, ahead);
  out.x = spot.x + ahead.z * side * STANCE_WIDTH * size;
  out.z = spot.z - ahead.x * side * STANCE_WIDTH * size;
}

export function stompsBetween(gait: Gait, from: number, to: number, land: (side: number, along: number) => void): void {
  for (const side of SIDES) {
    const offset = side > 0 ? 0 : 0.5;
    if (footfallsWithin(gait, offset, from, to)) land(side, footOnTrail(gait, offset, to, foot).along);
  }
}

export function strideStance(track: Track, walked: number, heading: number, root: Point, size: number, aim: Stance): void {
  const gait = GAITS(size), lean = sway(gait, walked), swing = -Math.sin(walked / gait.stride * Math.PI * 2), dip = Math.cos((walked / gait.stride + 0.25) * Math.PI * 4);
  const sin = Math.sin(heading), cos = Math.cos(heading);
  Object.assign(aim, NEUTRAL);
  for (const side of SIDES) {
    footOnTrail(gait, side > 0 ? 0 : 0.5, walked, foot);
    footPlace(track, foot.along, side, size, spot);
    const dx = (spot.x - root.x) / size, dz = (spot.z - root.z) / size, x = dx * cos - dz * sin, z = dx * sin + dz * cos;
    if (side < 0) {
      aim.rightFootX = x;
      aim.rightFootY = foot.lift * 0.24;
      aim.rightFootZ = z;
    } else {
      aim.leftFootX = x;
      aim.leftFootY = foot.lift * 0.24;
      aim.leftFootZ = z;
    }
  }
  aim.hipX = lean * 0.12;
  aim.hipY = 0.8 - dip * 0.055;
  aim.hipRoll = -lean * 0.075;
  aim.hipYaw = -swing * 0.13;
  aim.hipPitch = 0.05 + dip * 0.03;
  aim.chestPitch = 0.13 + dip * 0.05;
  aim.chestYaw = swing * 0.3;
  aim.chestRoll = lean * 0.02;
  aim.headYaw = -swing * 0.15;
  aim.headPitch = -0.08 - dip * 0.05;
  aim.leftHandZ = 0.12 - swing * 0.55;
  aim.leftHandY = 0.66 + Math.abs(swing) * 0.13;
  aim.rightHandZ = 0.12 + swing * 0.55;
  aim.rightHandY = 0.66 + Math.abs(swing) * 0.13;
  aim.leftHandX = 0.98 + lean * 0.08;
  aim.rightHandX = -0.98 + lean * 0.08;
}

export function easeStance(stance: Stance, aim: Stance, dt: number, walked: number | null): void {
  const walking = walked !== null, body = 1 - Math.exp(-dt * (walking ? 11 : 6)), footing = 1 - Math.exp(-dt * (walking ? mix(8, 60, ramp(walked, 0, 0.8)) : 9));
  for (const joint of JOINTS) stance[joint] += (aim[joint] - stance[joint]) * (FEET.has(joint) ? footing : body);
}
