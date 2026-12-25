import type { Point } from '../realm.ts';

export type Plot = Point & { turn: number };

const FILES = 5;
const GAP = 0.62;

export function plotAt(k: number, corner: Point, away: number, jitter: (k: number) => number): Plot {
  const across = ((k % FILES) - (FILES - 1) / 2) * GAP + (jitter(k) - 0.5) * 0.14;
  const back = Math.floor(k / FILES) * GAP * 1.15 + (jitter(k + 71) - 0.5) * 0.1;
  return {
    x: corner.x + Math.cos(away) * across + Math.sin(away) * back,
    z: corner.z - Math.sin(away) * across + Math.cos(away) * back,
    turn: away + Math.PI + (jitter(k + 13) - 0.5) * 0.4,
  };
}
