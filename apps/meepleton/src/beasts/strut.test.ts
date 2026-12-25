import { layTrack } from './track.ts';
import { GAITS, NEUTRAL, STANCE_WIDTH, strideStance } from './strut.ts';

const track = layTrack([{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 10 }, { x: 0, y: 0, z: 20 }]);

describe('a titan walking', () => {
  it('keeps its planted foot on the same patch of ground as the body passes over it', () => {
    for (const size of [1, 2]) {
      const aim = { ...NEUTRAL }, gait = GAITS(size), seen: number[] = [];
      for (let walked = gait.stride * 2 - 0.2; walked < gait.stride * 2 + 0.2; walked += 0.05) {
        strideStance(track, walked, 0, { x: 0, z: walked }, size, aim);
        expect(aim.leftFootY).toBeCloseTo(0);
        seen.push(walked + aim.leftFootZ * size);
      }
      expect(Math.max(...seen) - Math.min(...seen)).toBeLessThan(0.02);
    }
  });

  it('keeps its feet apart whatever its size', () => {
    const aim = { ...NEUTRAL };
    strideStance(track, 6, 0, { x: 0, z: 6 }, 2, aim);
    expect(aim.leftFootX).toBeCloseTo(STANCE_WIDTH);
    expect(aim.rightFootX).toBeCloseTo(-STANCE_WIDTH);
  });
});
