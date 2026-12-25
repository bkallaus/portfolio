import type { Point } from '../realm.ts';
import type { Activity } from '../souls/copy/activities.ts';
import { activityOf } from '../souls/situation.ts';

export type Glimpse = { doing: string; acting: boolean; child: boolean; neighbours: number; story: number; shade: number };

const PLAIN = 18;
const MOST = 56;
const ACTING = 7;
const YOUTH = 5;
const COMPANY = 3;
const GLOOM = 0.45;

const CHARMS: Partial<Record<Activity, number>> = {
  vows: 48,
  wedding: 40,
  trial: 44,
  dance: 38,
  perform: 40,
  story: 34,
  kite: 40,
  fetch: 38,
  snowman: 38,
  snowball: 38,
  skate: 38,
  swim: 38,
  ride: 38,
  game: 36,
  leaves: 36,
  puddles: 36,
  flowers: 34,
  picnic: 34,
  fish: 34,
  stars: 34,
  ring: 38,
  oath: 38,
  cat: 34,
  ducks: 34,
  hens: 30,
  knuckle: 32,
  cheer: 34,
  lamps: 32,
  watch: 30,
  learn: 34,
  stew: 32,
  arrive: 34,
  bench: 28,
  garden: 26,
  hearth: 28,
  chat: 28,
  plant: 28,
  build: 28,
  harvest: 26,
  forage: 26,
  fell: 26,
  pave: 24,
  quarry: 24,
  tend: 22,
  haul: 20,
  bed: 8,
  rest: 8,
  tavern: 8,
};

export function charmOf({ doing, acting, child, neighbours, story, shade }: Glimpse): number {
  const activity = activityOf(doing);
  const base = (activity && CHARMS[activity]) ?? PLAIN;
  const charm = Math.min(MOST, base + (acting ? ACTING : 0) + (child ? YOUTH : 0) + Math.min(2, neighbours) * COMPANY + story);
  return charm * (1 - GLOOM * shade);
}

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export function crowdAt(points: readonly Point[], radius: number): (Point & { size: number }) | null {
  let crowd: readonly Point[] = [];
  for (const point of points) {
    const near = points.filter((other) => apart(point, other) <= radius);
    if (near.length > crowd.length) crowd = near;
  }
  if (!crowd.length) return null;
  const middle = (axis: 'x' | 'z') => crowd.reduce((sum, point) => sum + point[axis], 0) / crowd.length;
  return { x: middle('x'), z: middle('z'), size: crowd.length };
}

export function screens(subject: Point, thing: Point, halfWidth: number, azimuth: number): boolean {
  const dx = thing.x - subject.x;
  const dz = thing.z - subject.z;
  const toward = dx * Math.sin(azimuth) + dz * Math.cos(azimuth);
  const aside = dx * Math.cos(azimuth) - dz * Math.sin(azimuth);
  return toward > 0.15 && toward < 1.5 + halfWidth && Math.abs(aside) < halfWidth;
}

export function reachOf(points: readonly Point[], centre: Point): number {
  if (!points.length) return 0;
  const distances = points.map((point) => apart(point, centre)).sort((a, b) => a - b);
  return distances[Math.floor((distances.length - 1) * 0.85)];
}
