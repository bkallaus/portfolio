import { describe, expect, it } from 'vitest';
import { bulk, loadUp, SHIFT_YIELD, type Store, takeShare } from './cargo.ts';

const store = (over: Partial<Store> = {}): Store => ({ wood: 0, stone: 0, food: 0, ore: 0, ...over });

describe('cargo', () => {
  it('fills a cart but never past the brim', () => {
    const shed = store({ ore: 9, stone: 4 });
    const load = loadUp(shed, 6);
    expect(bulk(load)).toBe(6);
    expect(bulk(shed)).toBe(7);
    expect(load.ore + shed.ore).toBe(9);
  });

  it('takes what there is when there is not much', () => {
    const shed = store({ food: 2 });
    expect(loadUp(shed, 6)).toEqual(store({ food: 2 }));
    expect(bulk(shed)).toBe(0);
  });

  it('splits a robbed cart between the hands there to carry it', () => {
    const load = store({ food: 5, wood: 1 });
    const shares = [takeShare(load, 3), takeShare(load, 3), takeShare(load, 3)];
    expect(shares[0]).toEqual({ kind: 'food', amount: 3 });
    expect(shares[1]).toEqual({ kind: 'food', amount: 2 });
    expect(shares[2]).toEqual({ kind: 'wood', amount: 1 });
    expect(takeShare(load, 3)).toBeNull();
  });

  it('makes something at every outpost but the watchtower', () => {
    expect(bulk({ ...store(), ...SHIFT_YIELD.mine })).toBeGreaterThan(0);
    expect(SHIFT_YIELD.mine.ore).toBeGreaterThan(0);
    expect(SHIFT_YIELD.farmstead.food).toBeGreaterThan(0);
    expect(SHIFT_YIELD.watch).toEqual({});
  });
});
