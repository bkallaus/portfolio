import { bead, mirror, type Piece, type Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';

const { asin, atan2, hypot, max, min, sin, cos, sqrt } = Math;

export type Both<T> = readonly [T, T];
export type Limb = { top: Vec; mid: Vec; end: Vec };
export type Stance = {
  hips: Vec;
  lean?: Vec;
  look?: Vec;
  feet: Both<Vec>;
  toes?: Both<number>;
  pitch?: Both<number>;
  hands: Both<Vec>;
  elbows?: Both<Vec>;
  knees?: Both<Vec>;
  broad?: number;
  stride?: number;
  neck?: number;
};
export type Frame = {
  legs: Both<Limb>;
  arms: Both<Limb>;
  toes: Both<number>;
  pitch: Both<number>;
  knees: Both<Vec>;
  hips: Vec;
  spot: (p: Vec) => Vec;
  torso: (pieces: readonly Piece[]) => Piece[];
  head: (pieces: readonly Piece[], scale?: number) => Piece[];
};

export const plus = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scaled = (a: Vec, by: number): Vec => [a[0] * by, a[1] * by, a[2] * by];
export const span = (a: Vec, b: Vec): number => hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
export const unit = (a: Vec): Vec => scaled(a, 1 / max(1e-6, hypot(a[0], a[1], a[2])));
const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const square = (a: Vec, along: Vec): Vec => minus(a, scaled(along, dot(a, along)));

export function facing(up: Vec, front: Vec): Vec {
  const y = unit(up);
  const flat = square(front, y);
  const z = unit(hypot(...flat) < 1e-3 ? square(Math.abs(y[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], y) : flat);
  const x = cross(y, z);
  return [atan2(-z[1], z[2]), asin(max(-1, min(1, z[0]))), atan2(-y[0], x[0])];
}

export const held = (pieces: readonly Piece[], grip: Vec, up: Vec, front: Vec = [0, 0, 1], scale = 1): Piece[] => set(pieces, grip, facing(up, front), scale);
export const flip = (pieces: readonly Piece[]): Piece[] => pieces.map(mirror).map((p) => ((p.form === 'quill' || p.form === 'drape') && p.sway ? { ...p, sway: -p.sway } : p));
export const lifted = (pieces: readonly Piece[], y: number, scale = 1): Piece[] => set(pieces, [0, y, 0], [0, 0, 0], scale);
export const placed = (at: Vec, turn: Vec, p: Vec): Vec => set([bead('#000000', p, [1, 1, 1])], at, turn)[0].at;

function hinge(top: Vec, end: Vec, upper: number, lower: number, pole: Vec): Limb {
  const reach = span(top, end);
  const stretch = max(1, (reach / (upper + lower)) * 1.002);
  const [a, b] = [upper * stretch, lower * stretch];
  const line = unit(minus(end, top));
  const down = (reach * reach + a * a - b * b) / (2 * reach);
  const out = sqrt(max(0, a * a - down * down));
  return { top, mid: plus(plus(top, scaled(line, down)), scaled(unit(square(pole, line)), out)), end };
}

export function frameOf(stance: Stance): Frame {
  const { hips, lean = [0, 0, 0], look = [0, 0, 0], feet, toes = [-0.3, 0.3], pitch = [0, 0], hands, broad = 0.135, stride = 1, neck = 0.41 } = stance;
  const elbows = stance.elbows ?? [[-0.6, -0.7, -0.5], [0.6, -0.7, -0.5]];
  const knees = stance.knees ?? [[sin(toes[0]), 0.1, cos(toes[0])], [sin(toes[1]), 0.1, cos(toes[1])]];
  const spot = (p: Vec): Vec => placed(hips, lean, p);
  const leg = (k: 0 | 1): Limb => hinge(plus(hips, [k ? 0.054 : -0.054, -0.012, 0]), plus(feet[k], [0, 0.056, 0]), 0.235 * stride, 0.225 * stride, knees[k]);
  const arm = (k: 0 | 1): Limb => hinge(spot([k ? broad : -broad, 0.282, -0.004]), hands[k], 0.165, 0.178, elbows[k]);
  return {
    legs: [leg(0), leg(1)],
    arms: [arm(0), arm(1)],
    toes,
    pitch,
    knees,
    hips,
    spot,
    torso: (pieces) => set(pieces, hips, lean),
    head: (pieces, scale = 1) => set(set(pieces, [0, neck, 0.012], look, scale), hips, lean),
  };
}
