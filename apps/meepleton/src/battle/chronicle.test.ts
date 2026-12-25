import { describe, expect, it } from 'vitest';
import { countWord, lootWords, raidReport, type RaidTally } from './chronicle.ts';

const tally = (over: Partial<RaidTally> = {}): RaidTally => ({
  came: 6,
  felled: 0,
  stolen: { food: 0, wood: 0, stone: 0 },
  hero: null,
  ...over,
});

describe('countWord', () => {
  it('spells small numbers and leaves large ones alone', () => {
    expect([0, 1, 12, 13].map(countWord)).toEqual(['no', 'one', 'twelve', '13']);
  });
});

describe('lootWords', () => {
  it('lists only what was taken, in the singular where due', () => {
    expect(lootWords({ food: 1, wood: 2, stone: 0 })).toBe('one basket of food and two logs');
    expect(lootWords({ food: 0, wood: 1, stone: 3 })).toBe('one log and three stones');
    expect(lootWords({ food: 0, wood: 0, stone: 0 })).toBe('');
  });
});

describe('raidReport', () => {
  it('calls a raid with nobody left standing repelled', () => {
    const report = raidReport(tally({ felled: 6, hero: { name: 'Hilda', felled: 3 } }));
    expect(report.repelled).toBe(true);
    expect(report.log).toContain('six');
    expect(report.log).toContain('Hilda');
    expect(report.log).toContain('three');
  });

  it('counts the felled and the stolen when some got away', () => {
    const report = raidReport(tally({ felled: 2, stolen: { food: 5, wood: 0, stone: 0 }, hero: { name: 'Odo', felled: 1 } }));
    expect(report.repelled).toBe(false);
    expect(report.log).toContain('Two');
    expect(report.log).toContain('five baskets of food');
    expect(report.log).toContain('Odo');
  });

  it('admits when nobody lifted a finger', () => {
    const report = raidReport(tally({ stolen: { food: 7, wood: 1, stone: 0 } }));
    expect(report.repelled).toBe(false);
    expect(report.log).toContain('seven baskets of food and one log');
  });

  it('notices an empty pantry', () => {
    const report = raidReport(tally());
    expect(report.repelled).toBe(false);
    expect(report.log).toMatch(/empty/i);
  });

  it('credits the heavens when no meeple felled anyone', () => {
    const report = raidReport(tally({ felled: 6 }));
    expect(report.repelled).toBe(true);
    expect(report.log).not.toContain('null');
    expect(report.toast.length).toBeGreaterThan(5);
  });
});
