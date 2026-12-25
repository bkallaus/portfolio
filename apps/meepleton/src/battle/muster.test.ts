import { describe, expect, it } from 'vitest';
import { MAX_RAID, musterRanks, raidSize } from './muster.ts';

describe('raidSize', () => {
  it('grows by one raider for every eight meeples', () => {
    expect([4, 8, 24, 40].map((population) => raidSize(population))).toEqual([3, 4, 6, 8]);
  });

  it('never exceeds the largest raid', () => {
    expect(raidSize(400)).toBe(MAX_RAID);
    expect(raidSize(4, 99)).toBe(MAX_RAID);
  });

  it('honours a requested size but always sends someone', () => {
    expect(raidSize(40, 2)).toBe(2);
    expect(raidSize(40, 0)).toBe(1);
  });
});

describe('musterRanks', () => {
  it('sends no captain with a small raid', () => {
    expect(musterRanks(4)).not.toContain('captain');
  });

  it('puts exactly one captain in a raid of five or more, never leading the way out', () => {
    for (let size = 5; size <= MAX_RAID; size++) {
      const ranks = musterRanks(size);
      expect(ranks).toHaveLength(size);
      expect(ranks.filter((rank) => rank === 'captain')).toHaveLength(1);
      expect(ranks[0]).not.toBe('captain');
    }
  });

  it('varies the rank and file', () => {
    expect(new Set(musterRanks(4)).size).toBeGreaterThan(2);
  });
});
