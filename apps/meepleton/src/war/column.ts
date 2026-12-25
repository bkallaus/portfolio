import type { Point } from '../realm.ts';

export type Road = { marks: readonly Point[]; along: readonly number[]; length: number };
export type Place = Point & { face: number };

export function pave(marks: readonly Point[]): Road {
  const along = [0];
  for (let k = 1; k < marks.length; k++) along.push(along[k - 1] + Math.hypot(marks[k].x - marks[k - 1].x, marks[k].z - marks[k - 1].z));
  return { marks, along, length: along[along.length - 1] ?? 0 };
}

export function placeOn(road: Road, distance: number, side: number, out: Place): Place {
  const { marks, along, length } = road;
  const at = Math.max(0, Math.min(length, distance));
  let leg = 1;
  while (leg < marks.length - 1 && along[leg] < at) leg++;
  const from = marks[leg - 1] ?? marks[0];
  const to = marks[leg] ?? marks[marks.length - 1];
  const span = Math.max(1e-6, (along[leg] ?? 0) - (along[leg - 1] ?? 0));
  const share = marks.length > 1 ? (at - along[leg - 1]) / span : 0;
  out.face = Math.atan2(to.x - from.x, to.z - from.z);
  out.x = from.x + (to.x - from.x) * share + Math.cos(out.face) * side;
  out.z = from.z + (to.z - from.z) * share - Math.sin(out.face) * side;
  return out;
}

export function nearestOn(road: Road, at: Point): number {
  let best = 0;
  let least = Infinity;
  road.marks.forEach((mark, k) => {
    const away = Math.hypot(mark.x - at.x, mark.z - at.z);
    if (away < least) {
      least = away;
      best = road.along[k];
    }
  });
  return best;
}

const FILE_GAP = 0.62;
const ROW_GAP = 0.66;

export const fileOf = (k: number) => (k === 0 ? 0 : k % 2 ? -FILE_GAP / 2 : FILE_GAP / 2);
export const rowOf = (k: number) => (k === 0 ? 0 : Math.ceil(k / 2) * ROW_GAP);

export function arrayed(k: number, count: number, bows: number, centre: Point, facing: number, out: Place): Place {
  const front = Math.max(1, count - bows);
  const wide = Math.max(3, Math.min(7, Math.ceil(front / 2)));
  const archer = k >= front;
  const place = archer ? k - front : k;
  const across = archer ? Math.max(1, Math.min(7, bows)) : Math.min(wide, front - Math.floor(place / wide) * wide);
  const file = (place % (archer ? 7 : wide)) - (across - 1) / 2;
  const back = archer ? 1.9 + Math.floor(place / 7) * 0.6 : Math.floor(place / wide) * 0.66;
  out.x = centre.x + Math.cos(facing) * file * 0.6 - Math.sin(facing) * back;
  out.z = centre.z - Math.sin(facing) * file * 0.6 - Math.cos(facing) * back;
  out.face = facing;
  return out;
}
