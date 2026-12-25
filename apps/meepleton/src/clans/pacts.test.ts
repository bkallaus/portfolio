import { describe, expect, it } from 'vitest';
import { commonCause, type Power } from './pacts.ts';

const power = (id: number, strength: number, foes: number[] = []): Power => ({ id, strength, foes });

describe('pacts of convenience', () => {
  it('joins two clans fighting the same enemy', () => {
    const all = [power(0, 10, [2]), power(1, 9, [2]), power(2, 12, [0, 1])];
    expect(commonCause(all[0], all[1], all)).toBe(2);
  });

  it('joins neighbours against a giant, even if only one is at war with it', () => {
    const all = [power(0, 8, [2]), power(1, 8), power(2, 24, [0])];
    expect(commonCause(all[0], all[1], all)).toBe(2);
    expect(commonCause(all[0], all[1], [all[0], all[1], power(2, 9, [0])])).toBeNull();
  });

  it('never joins two clans at war with each other', () => {
    const all = [power(0, 10, [1, 2]), power(1, 9, [0, 2]), power(2, 12, [0, 1])];
    expect(commonCause(all[0], all[1], all)).toBeNull();
  });

  it('needs a third clan to be afraid of', () => {
    expect(commonCause(power(0, 10), power(1, 10), [power(0, 10), power(1, 10)])).toBeNull();
  });

  it('will not prop up the strongest clan on the island', () => {
    const all = [power(0, 30, [2]), power(1, 8, [2]), power(2, 8, [0, 1])];
    expect(commonCause(all[0], all[1], all)).toBeNull();
  });
});
