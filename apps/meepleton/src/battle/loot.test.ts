import { describe, expect, it } from 'vitest';
import { chooseLoot } from './loot.ts';

describe('chooseLoot', () => {
  it('takes food first', () => {
    expect(chooseLoot({ food: 9, wood: 9, stone: 9 }, 2)).toEqual({ kind: 'food', amount: 2 });
  });

  it('takes only what is there', () => {
    expect(chooseLoot({ food: 1, wood: 9, stone: 9 }, 2)).toEqual({ kind: 'food', amount: 1 });
  });

  it('falls back to wood and then stone', () => {
    expect(chooseLoot({ food: 0, wood: 3, stone: 9 }, 2)).toEqual({ kind: 'wood', amount: 2 });
    expect(chooseLoot({ food: 0, wood: 0, stone: 1 }, 2)).toEqual({ kind: 'stone', amount: 1 });
  });

  it('leaves empty-handed when there is nothing to take', () => {
    expect(chooseLoot({ food: 0, wood: 0, stone: 0 }, 2)).toBeNull();
    expect(chooseLoot({ food: -1, wood: 0, stone: 0 }, 2)).toBeNull();
  });
});
