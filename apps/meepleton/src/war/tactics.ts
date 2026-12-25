import type { Point } from '../realm.ts';
import type { Place } from './column.ts';

export type Formation = 'wedge' | 'horns' | 'wall' | 'lance';
export type Aspect = 'front' | 'side' | 'rear';
export type Reply = 'meet' | 'waylay' | 'hold';
export type Threat = { odds: number; temper: string; walls: number; away: number; night: boolean; covert: boolean };

export const FORMATIONS: readonly Formation[] = ['wedge', 'horns', 'wall', 'lance'];

const STANCES: Record<string, Formation> = { proud: 'wedge', grasping: 'horns', patient: 'wall', devout: 'lance' };
const GAP = 0.62;
const BOW_FILES = 7;
const BEHIND = 0.7;
const SIDEWAYS = 1.15;
const BACKWARDS = 2.2;
const AT_THE_DOOR = 10;
const MARCHING = 1.42;
const SORTIE = 1.75;

export const EXPOSED: Record<Aspect, { harm: number; block: number }> = {
  front: { harm: 1, block: 1 },
  side: { harm: 1.2, block: 0.45 },
  rear: { harm: 1.45, block: 0 },
};

export const CLOSING: Record<Formation, number> = { wedge: 1.5, horns: 1.2, wall: 0.45, lance: 1.3 };

export const formationOf = (temper: string): Formation => STANCES[temper] ?? 'wall';

type Slot = { across: number; back: number };

function inBlock(k: number, count: number, wide: number, gap: number): Slot {
  const row = Math.floor(k / wide);
  const files = Math.min(wide, count - row * wide);
  return { across: ((k % wide) - (files - 1) / 2) * gap, back: row * GAP };
}

function inWedge(k: number): Slot {
  const row = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2);
  const place = k - (row * (row + 1)) / 2;
  return { across: (place - row / 2) * GAP * 1.05, back: row * GAP * 0.9 };
}

function inHorns(k: number): Slot {
  if (k === 0) return { across: 0, back: 0 };
  const side = k % 2 ? -1 : 1;
  const place = Math.floor((k - 1) / 2);
  return { across: side * (1.5 + (place % 2) * GAP), back: 0.2 + Math.floor(place / 2) * GAP - (place % 2) * 0.25 };
}

function slotOf(formation: Formation, k: number, front: number): Slot {
  switch (formation) {
    case 'wedge':
      return inWedge(k);
    case 'horns':
      return inHorns(k);
    case 'wall':
      return inBlock(k, front, 9, 0.52);
    case 'lance':
      return inBlock(k, front, 3, GAP);
  }
}

export function ranked(formation: Formation, k: number, count: number, bows: number, centre: Point, facing: number, out: Place): Place {
  const front = Math.max(1, count - bows);
  let slot: Slot;
  if (k < front) slot = slotOf(formation, k, front);
  else {
    let deepest = 0;
    for (let n = 0; n < front; n++) deepest = Math.max(deepest, slotOf(formation, n, front).back);
    slot = inBlock(k - front, bows, BOW_FILES, GAP);
    slot.back += deepest + BEHIND;
  }
  out.x = centre.x + Math.cos(facing) * slot.across - Math.sin(facing) * slot.back;
  out.z = centre.z - Math.sin(facing) * slot.across - Math.cos(facing) * slot.back;
  out.face = facing;
  return out;
}

export function aspect(from: Point, foe: Point & { face: number }): Aspect {
  const toward = Math.atan2(from.x - foe.x, from.z - foe.z) - foe.face;
  const turn = Math.abs(Math.atan2(Math.sin(toward), Math.cos(toward)));
  if (turn < SIDEWAYS) return 'front';
  return turn < BACKWARDS ? 'side' : 'rear';
}

export function replyTo({ odds, temper, walls, away, night, covert }: Threat): Reply {
  if (away < AT_THE_DOOR) return 'hold';
  switch (temper) {
    case 'proud':
      return odds >= 0.7 ? 'meet' : 'hold';
    case 'grasping':
      if (odds >= 1.4) return 'meet';
      return covert && odds >= 0.45 ? 'waylay' : 'hold';
    case 'devout':
      return odds >= 0.9 && !night ? 'meet' : 'hold';
    default:
      return odds >= 1.1 && walls < 12 ? 'meet' : 'hold';
  }
}

export function meetingPoint(road: number, marched: number, muster: number): number {
  const theirs = marched + muster * MARCHING;
  return Math.min(road - 5, theirs + ((road - theirs) * MARCHING) / (MARCHING + SORTIE));
}

export function columnsFor(able: number, day: number): number {
  if (able < 9 || day < 5) return 1;
  return able < 20 || day < 10 ? 2 : 3;
}

export function diversion(able: number, temper: string): number {
  if (able < 13 || (temper !== 'proud' && temper !== 'grasping')) return 0;
  return Math.min(5, Math.round(able * 0.2));
}
