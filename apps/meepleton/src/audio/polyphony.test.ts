import { describe, expect, it } from 'vitest';
import { admit, MAX_PER_NAME, MAX_SOUNDING, type Sounding } from './polyphony.ts';

const sounding = (name: Sounding['name'], startedAt: number, endsAt = 100): Sounding => ({ name, startedAt, endsAt });

describe('admit', () => {
  it('plays into silence at full strength', () => {
    expect(admit([], 'thunder', 1)).toEqual({ play: true, scale: 1, evict: [] });
  });

  it('refuses a repeat of the same sound in the same instant', () => {
    expect(admit([sounding('clash', 1)], 'clash', 1.01).play).toBe(false);
    expect(admit([sounding('clash', 1)], 'horn', 1.01).play).toBe(true);
  });

  it('quietens stacked repeats', () => {
    expect(admit([sounding('clash', 1)], 'clash', 2).scale).toBeLessThan(1);
  });

  it('evicts the oldest repeat once a name is full', () => {
    const crowd = Array.from({ length: MAX_PER_NAME }, (_, i) => sounding('clash', i));
    expect(admit(crowd, 'clash', 10).evict).toEqual([crowd[0]]);
  });

  it('evicts the oldest of all once everything is sounding', () => {
    const names = ['thunder', 'bloom', 'impact', 'arrive', 'clash', 'step'] as const;
    const crowd = Array.from({ length: MAX_SOUNDING }, (_, i) => sounding(names[i % names.length], i));
    expect(admit(crowd, 'arm', 50).evict).toEqual([crowd[0]]);
  });

  it('forgets sounds that have ended', () => {
    expect(admit([sounding('clash', 1, 2)], 'clash', 3)).toEqual({ play: true, scale: 1, evict: [] });
  });
});
