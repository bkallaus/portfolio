import { shade } from '../../avatars/dye.ts';
import { bead, type Piece, type Vec } from '../../avatars/piece.ts';
import { drape, metal } from '../kit.ts';
import { star } from '../parts.ts';
import { band, forward, grasp } from './cloth.ts';
import type { Frame } from './frame.ts';
import type { Paint } from './paint.ts';

const { cos, sin } = Math;

export type Cape = { color: string; lining?: string; hem?: string; long: number; wide: number; sway?: number; torn?: number; flare?: number; lift?: number; deep?: number; clasp?: boolean };

export function cape(paint: Paint, frame: Frame, { color, lining = shade(color, 0.5), hem = paint.gold, long, wide, sway = 0, torn = 0, flare = 1.9, lift = 0.22, deep = 0.24, clasp = true }: Cape): Piece[] {
  const at = frame.spot(clasp ? [0, 0.315, -0.035] : [0, 0.28, -0.014]);
  const sheet = (tone: string, tall: number, back: number, tear: number): Piece => ({ ...drape(tone, [at[0], at[1] - (tall / 2) * cos(lift), at[2] - (tall / 2) * sin(lift) + back], [wide, tall, deep], [lift, 0, 0], flare, sway), shape: [[tear, 0]] });
  const clasps = frame.torso((clasp ? [-1, 1] : []).flatMap((s) => [...metal(bead(paint.gold, [s * 0.082, 0.292, 0.052], [0.034, 0.034, 0.018])), ...star(paint.pale, [s * 0.082, 0.292, 0.063], 0.03)]));
  return [sheet(color, long * 0.965, -0.004, torn), sheet(hem, long, 0.002, torn), sheet(lining, long * 0.96, 0.009, torn), ...clasps];
}

export function baldric(color: string, side = 1, w = 1): Piece[] {
  const path = Array.from({ length: 13 }, (_, k): Vec => {
    const a = (k / 12) * Math.PI * 2;
    return [side * cos(a) * 0.112 * w, 0.165 + cos(a) * 0.125, sin(a) * (0.1 + 0.004 * w)];
  });
  return path.slice(1).flatMap((_, k) => band(color, [path[k], path[k + 1]], [0.03, 0.03], 0.012, [path[k][0] + path[k + 1][0], 0, path[k][2] + path[k + 1][2]], 1));
}

export const gauntlets = (paint: Paint, frame: Frame, hafts: readonly [Vec, Vec]): Piece[] => metal(...[0, 1].flatMap((k) => grasp(paint.gold, frame.arms[k].end, hafts[k], forward(frame.arms[k]), k === 1, 0.013, true)));
export const hands = (skin: string, frame: Frame, hafts: readonly [Vec, Vec], glove = false): Piece[] => [0, 1].flatMap((k) => grasp(skin, frame.arms[k].end, hafts[k], forward(frame.arms[k]), k === 1, 0.013, glove));
