export type Spot = { x: number; y: number; z: number };

export type Track = {
  readonly length: number;
  readonly marks: readonly number[];
  at(distance: number, out: Spot): void;
  headingAt(distance: number, out: Spot): void;
  upAt(distance: number, out: Spot): void;
};

const STEP = 0.1;
const DENSITY = 40;
const LEVELLING = 0.07;

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const ramp = (v: number, lo: number, hi: number): number => {
  const t = clamp01((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

const span = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const beyond = (from: Spot, through: Spot): Spot => ({ x: 2 * through.x - from.x, y: 2 * through.y - from.y, z: 2 * through.z - from.z });

function curveBetween(p0: Spot, p1: Spot, p2: Spot, p3: Spot, f: number): Spot {
  const k1 = Math.sqrt(span(p0, p1)) || 1e-4, k2 = k1 + (Math.sqrt(span(p1, p2)) || 1e-4), k3 = k2 + (Math.sqrt(span(p2, p3)) || 1e-4);
  const t = mix(k1, k2, f);
  const blend = (axis: keyof Spot): number => {
    const a1 = mix(p0[axis], p1[axis], t / k1), a2 = mix(p1[axis], p2[axis], (t - k1) / (k2 - k1)), a3 = mix(p2[axis], p3[axis], (t - k2) / (k3 - k2));
    const b1 = mix(a1, a2, t / k2), b2 = mix(a2, a3, (t - k1) / (k3 - k1));
    return mix(b1, b2, (t - k1) / (k2 - k1));
  };
  return { x: blend('x'), y: blend('y'), z: blend('z') };
}

function sampler(values: Float32Array, count: number, step: number) {
  return (distance: number, out: Spot): void => {
    const place = Math.min(count - 1, Math.max(0, distance / step)), k = Math.min(count - 2, Math.floor(place)), f = place - k, a = k * 3;
    out.x = mix(values[a], values[a + 3], f);
    out.y = mix(values[a + 1], values[a + 4], f);
    out.z = mix(values[a + 2], values[a + 5], f);
  };
}

function project(ups: Float32Array, a: number, x: number, y: number, z: number, heading: Float32Array): void {
  const hx = heading[a], hy = heading[a + 1], hz = heading[a + 2], along = x * hx + y * hy + z * hz;
  const ux = x - hx * along, uy = y - hy * along, uz = z - hz * along, size = Math.hypot(ux, uy, uz) || 1;
  ups[a] = ux / size;
  ups[a + 1] = uy / size;
  ups[a + 2] = uz / size;
}

function raiseUps(heading: Float32Array, count: number, step: number, banking: number): Float32Array {
  const ups = new Float32Array(count * 3);
  let level = 0;
  while (level < count - 1 && Math.abs(heading[level * 3 + 1]) > 0.5) level++;
  project(ups, level * 3, 0, 1, 0, heading);
  for (let k = level - 1; k >= 0; k--) project(ups, k * 3, ups[k * 3 + 3], ups[k * 3 + 4], ups[k * 3 + 5], heading);
  for (let k = level + 1; k < count; k++) {
    const a = k * 3, was = a - 3, ahead = Math.min(count - 1, k + 4) * 3, behind = Math.max(0, k - 4) * 3, reach = (ahead - behind) / 3 * step;
    const leanX = (heading[ahead] - heading[behind]) / reach * banking, leanZ = (heading[ahead + 2] - heading[behind + 2]) / reach * banking;
    const pull = LEVELLING * (1 - heading[a + 1] ** 2);
    project(ups, a, mix(ups[was], leanX, pull), mix(ups[was + 1], 1, pull), mix(ups[was + 2], leanZ, pull), heading);
  }
  return ups;
}

export function layTrack(points: readonly Spot[], banking = 0): Track {
  const last = points.length - 1, dense: Spot[] = [], travelled: number[] = [], marks: number[] = [];
  for (let k = 0; k < last; k++) {
    const before = points[k - 1] ?? beyond(points[1], points[0]), after = points[k + 2] ?? beyond(points[last - 1], points[last]);
    for (let s = k ? 1 : 0; s <= DENSITY; s++) {
      const p = curveBetween(before, points[k], points[k + 1], after, s / DENSITY), n = dense.length;
      travelled.push(n ? travelled[n - 1] + span(dense[n - 1], p) : 0);
      dense.push(p);
      if (s === 0 || s === DENSITY) marks.push(travelled[n]);
    }
  }
  const length = travelled[travelled.length - 1], count = Math.max(2, Math.ceil(length / STEP) + 1), step = length / (count - 1);
  const places = new Float32Array(count * 3), headings = new Float32Array(count * 3);
  for (let k = 0, n = 0; k < count; k++) {
    const want = k * step;
    while (n < dense.length - 2 && travelled[n + 1] < want) n++;
    const a = dense[n], b = dense[n + 1], f = clamp01((want - travelled[n]) / (travelled[n + 1] - travelled[n] || 1));
    places.set([mix(a.x, b.x, f), mix(a.y, b.y, f), mix(a.z, b.z, f)], k * 3);
  }
  for (let k = 0; k < count; k++) {
    const a = Math.min(count - 1, k + 1) * 3, b = Math.max(0, k - 1) * 3;
    const x = places[a] - places[b], y = places[a + 1] - places[b + 1], z = places[a + 2] - places[b + 2], size = Math.hypot(x, y, z) || 1;
    headings.set([x / size, y / size, z / size], k * 3);
  }
  return {
    length,
    marks,
    at: sampler(places, count, step),
    headingAt: sampler(headings, count, step),
    upAt: sampler(raiseUps(headings, count, step, banking), count, step),
  };
}

export function easeThrough(keys: readonly (readonly [number, number])[]): (t: number) => number {
  const n = keys.length, slopes = keys.slice(1).map(([t, v], k) => (v - keys[k][1]) / (t - keys[k][0]));
  const pace = keys.map((_, k) => {
    if (k === 0) return slopes[0];
    if (k === n - 1) return slopes[n - 2];
    const a = slopes[k - 1], b = slopes[k];
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let k = 0;
    while (t > keys[k + 1][0]) k++;
    const [t0, v0] = keys[k], [t1, v1] = keys[k + 1], width = t1 - t0, f = (t - t0) / width, f2 = f * f, f3 = f2 * f;
    return v0 * (2 * f3 - 3 * f2 + 1) + pace[k] * width * (f3 - 2 * f2 + f) + v1 * (3 * f2 - 2 * f3) + pace[k + 1] * width * (f3 - f2);
  };
}
