import { describe, expect, it } from 'vitest';
import { type Spot, easeThrough, layTrack } from './track.ts';

const spot = (): Spot => ({ x: 0, y: 0, z: 0 });
const gap = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

const loop: Spot[] = [
  { x: 0, y: -1, z: 0 },
  { x: 0, y: 5, z: 0 },
  { x: 3, y: 8, z: 1 },
  { x: 10, y: 6, z: 6 },
  { x: 4, y: 5, z: 12 },
  { x: -6, y: 6, z: 9 },
];

describe('layTrack', () => {
  it('passes through every control point at its mark', () => {
    const track = layTrack(loop);
    const at = spot();
    track.marks.forEach((mark, k) => {
      track.at(mark, at);
      expect(gap(at, loop[k])).toBeLessThan(0.08);
    });
  });

  it('moves the same distance through space as along its length', () => {
    const track = layTrack(loop);
    const a = spot(), b = spot();
    for (let s = 0; s + 0.5 < track.length; s += 0.5) {
      track.at(s, a);
      track.at(s + 0.5, b);
      expect(gap(a, b)).toBeGreaterThan(0.42);
      expect(gap(a, b)).toBeLessThan(0.505);
    }
  });

  it('holds its ends when sampled past them', () => {
    const track = layTrack(loop);
    const at = spot();
    track.at(-5, at);
    expect(gap(at, loop[0])).toBeLessThan(1e-4);
    track.at(track.length + 5, at);
    expect(gap(at, loop[loop.length - 1])).toBeLessThan(1e-4);
  });

  it('keeps up perpendicular to the heading without sudden rolls', () => {
    const track = layTrack(loop);
    const ahead = spot(), up = spot(), before = spot();
    track.upAt(0, before);
    for (let s = 0; s < track.length; s += 0.1) {
      track.headingAt(s, ahead);
      track.upAt(s, up);
      expect(Math.abs(ahead.x * up.x + ahead.y * up.y + ahead.z * up.z)).toBeLessThan(0.08);
      expect(gap(up, before)).toBeLessThan(0.35);
      Object.assign(before, up);
    }
  });

  it('settles upright on level stretches', () => {
    const track = layTrack([{ x: 0, y: 3, z: 0 }, { x: 10, y: 3, z: 0 }, { x: 20, y: 3, z: 0 }]);
    const up = spot();
    track.upAt(12, up);
    expect(up.y).toBeGreaterThan(0.99);
  });
});

describe('easeThrough', () => {
  const keys: [number, number][] = [[0, 0], [2, 0], [4, 10], [10, 90], [12, 100]];

  it('hits its keys', () => {
    const along = easeThrough(keys);
    for (const [t, s] of keys) expect(along(t)).toBeCloseTo(s, 5);
  });

  it('never runs backwards and clamps outside its keys', () => {
    const along = easeThrough(keys);
    let last = along(-1);
    expect(last).toBe(0);
    for (let t = 0; t <= 14; t += 0.05) {
      const s = along(t);
      expect(s).toBeGreaterThanOrEqual(last - 1e-9);
      last = s;
    }
    expect(last).toBe(100);
  });
});
