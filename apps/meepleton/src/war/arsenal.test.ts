import { describe, expect, it } from 'vitest';
import { bowShare, drilled, enough, mightOf, mending, type Soldier, survives, vigour, wantsArms } from './arsenal.ts';

const recruit: Soldier = { veteran: 0, drill: 0, steel: false, unfed: 0 };

describe('what a town gives its army', () => {
  it('makes drilled and well armed people hit harder than a mob', () => {
    expect(mightOf(recruit)).toBe(1);
    expect(mightOf({ ...recruit, drill: 1 })).toBeGreaterThan(1.1);
    expect(mightOf({ ...recruit, steel: true })).toBeGreaterThan(1.1);
    expect(mightOf({ ...recruit, drill: 1, steel: true })).toBeGreaterThan(mightOf({ ...recruit, steel: true }));
  });

  it('never turns one good soldier into an army', () => {
    expect(mightOf({ veteran: 99, drill: 1, steel: true, unfed: 0 })).toBeLessThan(1.7);
  });

  it('sends hungry people to war weaker each day, but still on their feet', () => {
    expect(mightOf({ ...recruit, unfed: 1 })).toBeLessThan(1);
    expect(mightOf({ ...recruit, unfed: 3 })).toBeLessThan(mightOf({ ...recruit, unfed: 1 }));
    expect(mightOf({ ...recruit, unfed: 50 })).toBeGreaterThan(0.7);
  });

  it('puts armour on those with steel', () => {
    expect(vigour(true)).toBeGreaterThan(vigour(false));
  });

  it('gives a town with a range more archers', () => {
    expect(bowShare(true)).toBeGreaterThan(bowShare(false));
  });

  it('teaches less with every lesson and stops at a full drill', () => {
    const first = drilled(0);
    const second = drilled(first);
    expect(second - first).toBeLessThan(first);
    let skill = 0;
    for (let lesson = 0; lesson < 40; lesson++) skill = drilled(skill);
    expect(skill).toBeLessThanOrEqual(1);
    expect(enough(skill)).toBe(true);
    expect(enough(first)).toBe(false);
  });

  it('forges only what the town can carry', () => {
    expect(wantsArms({ arms: 0, ore: 3, wood: 3, adults: 10 })).toBe(true);
    expect(wantsArms({ arms: 10, ore: 3, wood: 3, adults: 10 })).toBe(false);
    expect(wantsArms({ arms: 0, ore: 0, wood: 3, adults: 10 })).toBe(false);
    expect(wantsArms({ arms: 0, ore: 3, wood: 0, adults: 10 })).toBe(false);
  });

  it('heals faster and saves more with an infirmary', () => {
    expect(mending(true)).toBeGreaterThan(mending(false));
    const saved = (nursed: boolean) => [0.1, 0.3, 0.5, 0.7, 0.9].filter((roll) => survives(roll, nursed)).length;
    expect(saved(true)).toBeGreaterThan(saved(false));
  });
});
