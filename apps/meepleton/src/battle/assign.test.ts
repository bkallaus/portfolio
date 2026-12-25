import { describe, expect, it } from 'vitest';
import { assignTargets } from './assign.ts';

const at = (x: number, z = 0) => ({ x, z });
const free = () => 0;

describe('assignTargets', () => {
  it('sends each hunter to the nearest quarry in reach', () => {
    const near = at(1), far = at(9), left = at(0), right = at(8);
    const pairs = assignTargets([left, right], [near, far], { reach: 5, perTarget: 2, limit: 6, engaged: free });
    expect(pairs).toHaveLength(2);
    expect(pairs).toEqual(expect.arrayContaining([[left, near], [right, far]]));
  });

  it('ignores quarry out of reach', () => {
    expect(assignTargets([at(0)], [at(6)], { reach: 5, perTarget: 2, limit: 6, engaged: free })).toEqual([]);
  });

  it('caps hunters per target, counting those already engaged', () => {
    const quarry = at(0), hunters = [at(1), at(2), at(3)];
    expect(assignTargets(hunters, [quarry], { reach: 5, perTarget: 2, limit: 6, engaged: free })).toHaveLength(2);
    expect(assignTargets(hunters, [quarry], { reach: 5, perTarget: 2, limit: 6, engaged: () => 1 })).toEqual([[hunters[0], quarry]]);
  });

  it('spills over to the next quarry once the nearest is taken', () => {
    const first = at(0), second = at(4), hunters = [at(1), at(1.5)];
    expect(assignTargets(hunters, [first, second], { reach: 5, perTarget: 1, limit: 6, engaged: free })).toEqual([
      [hunters[0], first],
      [hunters[1], second],
    ]);
  });

  it('caps the whole party', () => {
    const hunters = Array.from({ length: 10 }, (_, k) => at(k / 10));
    const quarry = Array.from({ length: 10 }, (_, k) => at(k / 10, 1));
    expect(assignTargets(hunters, quarry, { reach: 5, perTarget: 2, limit: 6, engaged: free })).toHaveLength(6);
    expect(assignTargets(hunters, quarry, { reach: 5, perTarget: 2, limit: 0, engaged: free })).toEqual([]);
  });
});
