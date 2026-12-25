import { describe, expect, it } from 'vitest';
import { type Moment, onEdge, stanceOf, steady, sway } from './stance.ts';

const moment = (over: Partial<Moment> = {}): Moment => ({ act: null, beat: 0, moving: false, running: false, gliding: false, sink: 0, hop: 0, stride: 0, clock: 0, calm: false, ...over });
const strides = Array.from({ length: 80 }, (_, k) => k * 0.2);

describe('how a miniature moves', () => {
  it('rocks from side to side as it walks, and harder when it runs', () => {
    const rock = (running: boolean) => strides.map((stride) => stanceOf(moment({ moving: true, running, stride })).tilt);
    expect(Math.min(...rock(false))).toBeLessThan(-0.1);
    expect(Math.max(...rock(false))).toBeGreaterThan(0.1);
    expect(Math.max(...rock(true))).toBeGreaterThan(Math.max(...rock(false)));
  });

  it('winds up, then strikes forward', () => {
    const lean = (beat: number) => stanceOf(moment({ act: 'chop', beat })).lean;
    expect(lean(0.45)).toBeLessThan(-0.15);
    expect(lean(0.7)).toBeGreaterThan(0.3);
  });

  it('topples right over when it falls, and lies there', () => {
    const now = steady();
    for (let k = 0; k < 240; k++) sway(now, stanceOf(moment({ act: 'lie' })), 1 / 60);
    expect(now.lean).toBeLessThan(-1.6);
    expect(Math.abs(now.leanPull)).toBeLessThan(0.05);
  });

  it('wobbles past upright before it settles', () => {
    const now = { ...steady(), tilt: 0.3 };
    let least = 0;
    for (let k = 0; k < 240; k++) {
      sway(now, stanceOf(moment()), 1 / 60);
      least = Math.min(least, now.tilt);
    }
    expect(least).toBeLessThan(-0.05);
    expect(Math.abs(now.tilt)).toBeLessThan(0.01);
  });

  it('stays finite however long a frame takes', () => {
    const now = steady();
    for (const dt of [0.5, 2, 0.001, 9]) sway(now, stanceOf(moment({ moving: true, stride: dt * 9 })), dt);
    expect(Object.values(now).every((value) => Math.abs(value) < 5)).toBe(true);
  });

  it('keeps the edge of the base on the ground while it tips', () => {
    expect(onEdge({ lean: 0, tilt: 0 }, 0.3).y).toBe(0);
    expect(onEdge({ lean: 0, tilt: 0.2 }, 0.3).y).toBeCloseTo(0.3 * Math.sin(0.2));
  });

  it('barely moves for someone who prefers less motion', () => {
    for (const stride of strides) expect(Math.abs(stanceOf(moment({ moving: true, stride, calm: true })).tilt)).toBeLessThan(0.08);
  });
});
