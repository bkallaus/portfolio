import { haltBefore, lobbed, planWay } from './routes.ts';

const land = (over: Partial<Parameters<typeof planWay>[0]> = {}): Parameters<typeof planWay>[0] => ({
  N: 40, wx: (i) => i - 19.5, wz: (j) => j - 19.5, tI: (x) => Math.floor(x + 20), tJ: (z) => Math.floor(z + 20), isWater: () => false, astar: () => null, ...over,
});

describe('finding the way to somebody else’s town', () => {
  it('stops short of the thing it has come to hit', () => {
    const way = haltBefore([{ x: 0, z: 0 }, { x: 4, z: 0 }, { x: 8, z: 0 }], { x: 10, z: 0 }, 3), last = way[way.length - 1];
    expect(Math.hypot(last.x - 10, last.z)).toBeCloseTo(3, 1);
    expect(way.length).toBeGreaterThan(1);
  });

  it('does not walk away from something it already stands beside', () => {
    const way = haltBefore([{ x: 9, z: 0 }, { x: 10, z: 0 }], { x: 10, z: 0 }, 3);
    expect(way).toHaveLength(1);
  });

  it('strides straight over dry land and goes round by the paths when there is water in the way', () => {
    const straight = planWay(land({ astar: () => [[20, 30]] }), { x: 0, z: 0 }, { x: 10, z: 0 }), detour: [number, number][] = [[21, 24], [25, 25], [30, 20]];
    expect(straight.every((p) => p.z === 0)).toBe(true);
    const round = planWay(land({ isWater: (x) => x > 4 && x < 6, astar: () => detour }), { x: 0, z: 0 }, { x: 10, z: 0 });
    expect(round.some((p) => p.z > 3)).toBe(true);
  });

  it('keeps to the roads when it is told to', () => {
    const roads: [number, number][] = [[21, 24], [25, 25], [30, 20]];
    expect(planWay(land({ astar: () => roads }), { x: 0, z: 0 }, { x: 10, z: 0 }, true).some((p) => p.z > 3)).toBe(true);
  });

  it('wades if there is no other way', () => {
    const way = planWay(land({ isWater: () => true }), { x: 0, z: 0 }, { x: 10, z: 0 });
    expect(way[way.length - 1]).toEqual({ x: 10, z: 0 });
  });

  it('lobs a boulder so that it lands where it was aimed', () => {
    const throwAt = lobbed({ x: 0, y: 4, z: 0 }, { x: 8, y: 6, z: 3 }, 1.2, 9), t = 1.2;
    expect(throwAt.vx * t).toBeCloseTo(8);
    expect(4 + throwAt.vy * t - 4.5 * t * t).toBeCloseTo(6);
    expect(throwAt.vz * t).toBeCloseTo(3);
  });
});
