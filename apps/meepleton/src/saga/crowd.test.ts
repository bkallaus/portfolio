import { describe, expect, it } from 'vitest';
import { crowdAt, reachOf } from './crowd.ts';

describe('finding the crowd', () => {
  const band = [
    { x: 10, z: 10 },
    { x: 11, z: 10 },
    { x: 10, z: 11 },
    { x: 11, z: 11 },
  ];

  it('rides with the band, not with the straggler', () => {
    expect(crowdAt([...band, { x: -20, z: -20 }], 4)).toEqual({ x: 10.5, z: 10.5, size: 4 });
  });

  it('has nowhere to look when nobody is there', () => {
    expect(crowdAt([], 4)).toBeNull();
  });

  it('measures how much room a fight takes, ignoring one runaway', () => {
    const near = reachOf(band, { x: 10.5, z: 10.5 });
    expect(near).toBeLessThan(1);
    expect(reachOf([...band, ...band, { x: 19, z: 10 }], { x: 10.5, z: 10.5 })).toBeLessThan(1);
    expect(reachOf([], { x: 0, z: 0 })).toBe(0);
  });
});
