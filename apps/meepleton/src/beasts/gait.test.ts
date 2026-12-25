import { describe, expect, it } from 'vitest';
import { bendLimb, footOnTrail, footfallsWithin, sway, tread } from './gait.ts';
import type { Spot } from './track.ts';

const gait = { stride: 1.4, planted: 0.62 };
const foot = () => ({ along: 0, lift: 0 });

describe('footOnTrail', () => {
  it('keeps a planted foot in one place', () => {
    const start = footOnTrail(gait, 0, (7 - 0.4 * gait.planted) * gait.stride, foot());
    const later = footOnTrail(gait, 0, (7 + 0.4 * gait.planted) * gait.stride, foot());
    expect(start.lift).toBe(0);
    expect(later.lift).toBe(0);
    expect(start.along).toBeCloseTo(later.along, 6);
  });

  it('never slides backwards, lifts between plants and never jumps', () => {
    let last = footOnTrail(gait, 0.5, 0, foot()).along, highest = 0;
    for (let d = 0; d < 10; d += 0.01) {
      const now = footOnTrail(gait, 0.5, d, foot());
      expect(now.along).toBeGreaterThanOrEqual(last - 1e-9);
      expect(now.along - last).toBeLessThan(0.08);
      expect(Math.abs(now.along - d)).toBeLessThan(gait.stride * 0.5);
      highest = Math.max(highest, now.lift);
      last = now.along;
    }
    expect(highest).toBeCloseTo(1, 2);
  });

  it('always leaves one foot on the ground', () => {
    for (let d = 0; d < 10; d += 0.01) expect(Math.min(footOnTrail(gait, 0, d, foot()).lift, footOnTrail(gait, 0.5, d, foot()).lift)).toBe(0);
  });
});

describe('footfallsWithin', () => {
  it('counts each landing once however the walk is sliced', () => {
    let sliced = 0;
    for (let k = 0; k < 1000; k++) sliced += footfallsWithin(gait, 0.5, k * 0.014, (k + 1) * 0.014);
    expect(sliced).toBe(footfallsWithin(gait, 0.5, 0, 14));
    expect(sliced).toBe(10);
  });

  it('lands exactly when the foot comes down', () => {
    let last = footOnTrail(gait, 0, 0.9, foot()).lift;
    for (let d = 0.9; d < 6; d += 0.01) {
      const lift = footOnTrail(gait, 0, d + 0.01, foot()).lift;
      if (last > 0 && lift === 0) expect(footfallsWithin(gait, 0, d - 0.01, d + 0.02)).toBe(1);
      last = lift;
    }
  });
});

describe('sway', () => {
  it('leans over whichever foot is planted alone', () => {
    expect(sway(gait, 0)).toBeGreaterThan(0.8);
    expect(sway(gait, gait.stride / 2)).toBeLessThan(-0.8);
  });
});

describe('tread', () => {
  it('surges between steps and hangs on impact, but never stops', () => {
    const paces = Array.from({ length: 200 }, (_, k) => tread(gait, (k / 200) * gait.stride));
    expect(Math.min(...paces)).toBeGreaterThan(0.4);
    expect(Math.max(...paces) / Math.min(...paces)).toBeGreaterThan(1.6);
  });
});

describe('bendLimb', () => {
  const origin = { x: 0, y: 1, z: 0 }, pole = { x: 0, y: 0, z: 1 };
  const reach = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

  it('keeps both bones their length and bends toward the pole', () => {
    const joint = { x: 0, y: 0, z: 0 }, end = { x: 0, y: 0, z: 0 }, target = { x: 0.1, y: 0.3, z: 0.1 };
    bendLimb(origin, target, 0.5, 0.45, pole, joint, end);
    expect(reach(origin, joint)).toBeCloseTo(0.5, 5);
    expect(reach(joint, end)).toBeCloseTo(0.45, 5);
    expect(reach(end, target)).toBeLessThan(1e-5);
    expect(joint.z).toBeGreaterThan(0.1);
  });

  it('reaches as far as it can toward a target out of range', () => {
    const joint = { x: 0, y: 0, z: 0 }, end = { x: 0, y: 0, z: 0 };
    bendLimb(origin, { x: 0, y: -4, z: 0 }, 0.5, 0.45, pole, joint, end);
    expect(reach(origin, end)).toBeLessThan(0.951);
    expect(end.y).toBeLessThan(0.08);
  });
});
