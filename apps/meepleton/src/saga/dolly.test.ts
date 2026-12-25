import { describe, expect, it } from 'vitest';
import { createDolly, plotGlide, type View } from './dolly.ts';

const FRAME = 1 / 60;
const here: View = { x: -2, z: -1, half: 5 };
const there: View = { x: 2, z: 2, half: 6 };

const engine = (view: View) => {
  const eye = { ...view };
  return {
    eye,
    follow(goal: View) {
      const pan = 1 - Math.exp(-FRAME * 1.2);
      eye.x += (goal.x - eye.x) * pan;
      eye.z += (goal.z - eye.z) * pan;
      eye.half += (goal.half - eye.half) * (1 - Math.exp(-FRAME * 0.7));
    },
  };
};

describe('a glide', () => {
  it('starts where the camera is, ends on the subject and never hurries', () => {
    const glide = plotGlide(here, there);
    expect(glide.at(0)).toEqual(here);
    expect(glide.at(glide.seconds).x).toBeCloseTo(there.x, 5);
    expect(glide.at(glide.seconds).half).toBeCloseTo(there.half, 5);
    for (let t = 0; t < glide.seconds; t += FRAME) {
      const [one, two] = [glide.at(t), glide.at(t + FRAME)];
      expect(Math.hypot(two.x - one.x, two.z - one.z) / one.half / FRAME).toBeLessThan(0.31);
    }
  });
});

describe('the dolly', () => {
  it('brings the real camera to the subject, then leaves it perfectly still', () => {
    const { eye, follow } = engine(here);
    const dolly = createDolly();
    const seconds = dolly.depart(eye, there);
    for (let t = 0; t < seconds + 8; t += FRAME) follow(dolly.step(FRAME));
    expect(dolly.still).toBe(true);
    expect(Math.hypot(eye.x - there.x, eye.z - there.z)).toBeLessThan(0.02);
    const before = { ...eye };
    for (let t = 0; t < 10; t += FRAME) follow(dolly.step(FRAME));
    expect(Math.hypot(eye.x - before.x, eye.z - before.z)).toBeLessThan(0.01);
  });

  it('rests at once where it is told to', () => {
    const dolly = createDolly();
    dolly.depart(here, there);
    dolly.rest(there);
    expect(dolly.still).toBe(true);
    expect(dolly.step(FRAME)).toEqual(there);
  });
});
