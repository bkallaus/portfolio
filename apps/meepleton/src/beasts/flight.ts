import { type Spot, type Track, clamp01, easeThrough, layTrack, mix, ramp } from './track.ts';

export const FLIGHT_SECONDS = 26;
export const EMERGES_AT = 2;
export const PASSES_AT = 17;
export const BREATH = { draws: 13.6, starts: 15.7, ends: 18.5 };

export type FlightPlan = {
  track: Track;
  surface: number;
  crest: number;
  dive: number;
  hearth: number;
  distance(t: number): number;
};

const TURN = Math.PI * 2;
const DRIFT = 0.03;

const around = (angle: number, radius: number, y: number): Spot => ({ x: Math.sin(angle) * radius, y, z: Math.cos(angle) * radius });

function nearestSweep(from: number, side: number): number {
  let sweep = (((side - from) % Math.PI) + Math.PI) % Math.PI;
  while (sweep < TURN * 1.02) sweep += Math.PI;
  return sweep;
}

export function planFlight(lake: { x: number; z: number }, azimuth: number): FlightPlan {
  const from = Math.atan2(lake.x, lake.z), far = Math.hypot(lake.x, lake.z);
  const passView = azimuth + DRIFT * PASSES_AT, leaveView = azimuth + DRIFT * 22;
  const sweep = nearestSweep(from, passView + Math.PI / 2), into = from + sweep;
  const points: Spot[] = [
    { x: lake.x, y: -2, z: lake.z },
    { x: lake.x, y: 0, z: lake.z },
    { x: lake.x, y: 4.2, z: lake.z },
    around(from + 0.07, far - 0.2, 7.4),
    around(from + 0.26, far - 0.6, 8),
  ];
  const crest = points.length - 1, legs = 12, opening = 0.62, closing = sweep - 0.5;
  for (let k = 0; k <= legs; k++) {
    const f = k / legs, angle = from + mix(opening, closing, f);
    points.push(around(angle, mix(Math.min(far, 11.4), 8.8, f), 5.5 + 1.35 * Math.sin(f * Math.PI * 5 + 2.2)));
  }
  const dive = points.length - 1;
  points.push(around(into - 0.12, 8, 5.2), around(into + 0.1, 5, 4.2));
  points.push({ x: 0, y: 3.9, z: 0 });
  const hearth = points.length - 1, onward = into + Math.PI, awayX = -Math.sin(leaveView), awayZ = -Math.cos(leaveView);
  const leave = (forward: number, away: number, y: number): Spot => ({ x: Math.sin(onward) * forward + awayX * away, y, z: Math.cos(onward) * forward + awayZ * away });
  points.push(leave(6, 0.6, 4.6), leave(11, 3, 6.4), leave(13, 8, 9.6), leave(9, 16, 14.8), leave(2, 40, 28));
  const track = layTrack(points, 3.2), { marks } = track;
  return {
    track,
    surface: marks[1],
    crest: marks[crest],
    dive: marks[dive],
    hearth: marks[hearth],
    distance: easeThrough([
      [0, 0],
      [EMERGES_AT - 0.3, 0.2],
      [EMERGES_AT, marks[1]],
      [4.1, marks[crest]],
      [14.6, marks[dive]],
      [PASSES_AT, marks[hearth]],
      [19, marks[hearth + 2]],
      [20.8, marks[hearth + 3]],
      [23, marks[hearth + 4]],
      [FLIGHT_SECONDS, track.length],
    ]),
  };
}

export const distanceShrink = (plan: { hearth: number; track: Pick<Track, 'length'> }, along: number): number => 1 - 0.72 * ramp(along, plan.hearth + 10, plan.track.length);

export function girth(u: number): number {
  if (u < 0.2) return mix(0.4, 0.66, ramp(u, 0.02, 0.2));
  return 0.07 + 0.59 * (1 - ((u - 0.2) / 0.8) ** 1.15);
}

export function bodySpot(track: Pick<Track, 'at' | 'headingAt' | 'upAt'>, head: number, u: number, length: number, scale: number, t: number, out: Spot): void {
  const s = head - u * length * scale;
  track.headingAt(s, out);
  const hx = out.x, hy = out.y, hz = out.z;
  track.upAt(s, out);
  const ux = out.x, uy = out.y, uz = out.z;
  const reach = (0.05 + 0.62 * u) * scale * clamp01(s / 4), side = Math.sin(u * 8.5 - t * 3.4) * reach, rise = Math.sin(u * 6.5 - t * 2.6 + 1) * reach * 0.55;
  track.at(s, out);
  out.x += (uy * hz - uz * hy) * side + ux * rise;
  out.y += (uz * hx - ux * hz) * side + uy * rise;
  out.z += (ux * hy - uy * hx) * side + uz * rise;
}

const DOWNSTROKE = 0.4;

export type Beat = { lift: number; fold: number };

export function wingbeat(phase: number, out: Beat = { lift: 0, fold: 0 }): Beat {
  const p = phase - Math.floor(phase);
  if (p < DOWNSTROKE) {
    out.lift = Math.cos(p / DOWNSTROKE * Math.PI);
    out.fold = 0;
    return out;
  }
  const rising = (p - DOWNSTROKE) / (1 - DOWNSTROKE);
  out.lift = -Math.cos(rising * Math.PI);
  out.fold = Math.sin(rising * Math.PI);
  return out;
}

export const omenAt = (t: number): number => ramp(t, 0.1, 3.4) * (1 - ramp(t, 20.5, 25.2));

export function surge(u: number, charge: number): number {
  const gap = (u - (1.12 - charge * 1.2)) / 0.13;
  return Math.exp(-gap * gap);
}
