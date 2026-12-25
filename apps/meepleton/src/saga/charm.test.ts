import { describe, expect, it } from 'vitest';
import { charmOf, crowdAt, type Glimpse, reachOf, screens } from './charm.ts';

const glimpse = (over: Partial<Glimpse> = {}): Glimpse => ({ doing: 'Out for a stroll', acting: false, child: false, neighbours: 0, story: 0, shade: 0, ...over });

describe('what makes somebody worth watching', () => {
  it('prefers kites, vows and dancing to hauling stone', () => {
    const hauling = charmOf(glimpse({ doing: 'Hauling stone to the pile', acting: true }));
    for (const doing of ['Flying a kite', 'Getting married', 'Dancing by the fire', 'Fishing at the lake'])
      expect(charmOf(glimpse({ doing, acting: true }))).toBeGreaterThan(hauling);
  });

  it('likes the moment of doing more than the walk there', () => {
    const walking = charmOf(glimpse({ doing: 'Fishing at the lake' }));
    expect(charmOf(glimpse({ doing: 'Fishing at the lake', acting: true }))).toBeGreaterThan(walking);
  });

  it('notices children, company and a recent grief', () => {
    const plain = charmOf(glimpse());
    expect(charmOf(glimpse({ child: true }))).toBeGreaterThan(plain);
    expect(charmOf(glimpse({ neighbours: 2 }))).toBeGreaterThan(plain);
    expect(charmOf(glimpse({ story: 20 }))).toBe(plain + 20);
  });

  it('cares less for somebody it can hardly see in the dark', () => {
    expect(charmOf(glimpse({ shade: 1 }))).toBeLessThan(charmOf(glimpse()));
  });

  it('never makes one life outrank a war', () => {
    expect(charmOf(glimpse({ doing: 'Getting married', acting: true, child: true, neighbours: 9, story: 40 }))).toBeLessThanOrEqual(56);
  });
});

describe('seeing past the trees', () => {
  const somebody = { x: 0, z: 0 };

  it('is blocked by what stands between the person and the camera, and by nothing else', () => {
    expect(screens(somebody, { x: 0, z: 1 }, 0.4, 0)).toBe(true);
    expect(screens(somebody, { x: 1, z: 0 }, 0.4, Math.PI / 2)).toBe(true);
    expect(screens(somebody, { x: 0, z: -1 }, 0.4, 0)).toBe(false);
    expect(screens(somebody, { x: 1, z: 1 }, 0.4, 0)).toBe(false);
    expect(screens(somebody, { x: 0, z: 4 }, 0.4, 0)).toBe(false);
  });
});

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
