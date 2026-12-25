import { describe, expect, it } from 'vitest';
import { followTrail, plotTrail } from './trail.ts';

const flatland = (path: [number, number][] | null) => ({
  N: 10,
  astar: () => path,
  tI: Math.floor,
  tJ: Math.floor,
  wx: (i: number) => i + 0.5,
  wz: (j: number) => j + 0.5,
  clamp: (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)),
});

describe('plotTrail', () => {
  it('goes straight there within a tile', () => {
    expect(plotTrail(flatland(null), { x: 1.1, z: 1.1 }, { x: 1.9, z: 1.2 })).toEqual([{ x: 1.9, z: 1.2 }]);
  });

  it('keeps to its lane until the last mark, which is exact', () => {
    const marks = plotTrail(flatland([[2, 1], [3, 1]]), { x: 1.5, z: 1.5 }, { x: 3.2, z: 1.7 }, { x: 0.1, z: -0.1 });
    expect(marks).toEqual([{ x: 2.6, z: 1.4 }, { x: 3.2, z: 1.7 }]);
  });

  it('gives up when there is no way through', () => {
    expect(plotTrail(flatland(null), { x: 1, z: 1 }, { x: 8, z: 8 })).toBeNull();
  });
});

const marks = [{ x: 1, z: 0 }, { x: 1, z: 1 }];

describe('followTrail', () => {
  it('walks part of a leg and faces where it is going', () => {
    const walker = { x: 0, z: 0, face: 0 };
    expect(followTrail(walker, marks, 0, 0.4)).toBe(0);
    expect(walker.x).toBeCloseTo(0.4);
    expect(walker.face).toBeCloseTo(Math.PI / 2);
  });

  it('carries leftover distance round a corner', () => {
    const walker = { x: 0, z: 0, face: 0 };
    expect(followTrail(walker, marks, 0, 1.5)).toBe(1);
    expect(walker.x).toBeCloseTo(1);
    expect(walker.z).toBeCloseTo(0.5);
  });

  it('stops exactly on the last mark however far it could go', () => {
    const walker = { x: 0, z: 0, face: 0 };
    expect(followTrail(walker, marks, 0, 50)).toBe(marks.length);
    expect(walker).toMatchObject({ x: 1, z: 1 });
  });

  it('stays put once the trail is done', () => {
    const walker = { x: 5, z: 5, face: 0 };
    expect(followTrail(walker, marks, marks.length, 1)).toBe(marks.length);
    expect(walker).toMatchObject({ x: 5, z: 5 });
  });
});
