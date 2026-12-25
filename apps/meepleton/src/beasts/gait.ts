import { type Spot, clamp01 } from './track.ts';

export type Gait = { stride: number; planted: number };
export type Foot = { along: number; lift: number };

export function footOnTrail(gait: Gait, offset: number, distance: number, out: Foot): Foot {
  const phase = distance / gait.stride - offset + gait.planted / 2, step = Math.floor(phase), within = phase - step;
  const swing = clamp01((within - gait.planted) / (1 - gait.planted)), eased = swing * swing * (3 - 2 * swing);
  out.along = (step + eased + offset) * gait.stride;
  out.lift = Math.sin(swing * Math.PI);
  if (swing === 0) out.lift = 0;
  return out;
}

export function footfallsWithin(gait: Gait, offset: number, from: number, to: number): number {
  const landed = (distance: number) => Math.floor(distance / gait.stride - offset + gait.planted / 2);
  return Math.max(0, landed(to) - landed(from));
}

export const sway = (gait: Gait, distance: number): number => Math.cos(distance / gait.stride * Math.PI * 2);

export function tread(gait: Gait, distance: number): number {
  const sinceLanding = distance / gait.stride + gait.planted / 2;
  return 1 - 0.45 * Math.cos((sinceLanding - 0.04) * Math.PI * 4);
}

export function bendLimb(root: Spot, target: Spot, upper: number, lower: number, pole: Spot, joint: Spot, end: Spot): void {
  let dx = target.x - root.x, dy = target.y - root.y, dz = target.z - root.z;
  const wanted = Math.hypot(dx, dy, dz) || 1e-4, reach = Math.min(upper + lower - 0.002, Math.max(Math.abs(upper - lower) + 0.002, wanted));
  dx /= wanted;
  dy /= wanted;
  dz /= wanted;
  const along = (upper * upper - lower * lower + reach * reach) / (2 * reach), out = Math.sqrt(Math.max(0, upper * upper - along * along));
  const shadow = pole.x * dx + pole.y * dy + pole.z * dz;
  const px = pole.x - dx * shadow, py = pole.y - dy * shadow, pz = pole.z - dz * shadow, size = Math.hypot(px, py, pz) || 1;
  joint.x = root.x + dx * along + px / size * out;
  joint.y = root.y + dy * along + py / size * out;
  joint.z = root.z + dz * along + pz / size * out;
  end.x = root.x + dx * reach;
  end.y = root.y + dy * reach;
  end.z = root.z + dz * reach;
}
