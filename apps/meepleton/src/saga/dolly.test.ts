import { describe, expect, it } from 'vitest';
import { createDolly, plotMove, type View } from './dolly.ts';

const WIDEST = 24;
const FRAME = 1 / 60;

function ride(from: View, to: View, urgent = false) {
  const move = plotMove(from, to, WIDEST, urgent);
  const frames = Math.ceil(move.seconds / FRAME);
  return { move, views: Array.from({ length: frames + 1 }, (_, k) => move.at(k * FRAME, to)) };
}

const panRate = (views: View[]) =>
  Math.max(...views.slice(1).map((view, k) => Math.hypot(view.x - views[k].x, view.z - views[k].z) / view.half / FRAME));
const zoomRate = (views: View[]) => Math.max(...views.slice(1).map((view, k) => Math.abs(Math.log(view.half / views[k].half)) / FRAME));

const here: View = { x: -14, z: -10, half: 4 };
const there: View = { x: 13, z: 12, half: 5 };

describe('a camera move', () => {
  it('starts where the camera is and ends on the subject', () => {
    const { views } = ride(here, there);
    expect(views[0]).toEqual(here);
    expect(views[views.length - 1].x).toBeCloseTo(there.x, 5);
    expect(views[views.length - 1].half).toBeCloseTo(there.half, 5);
  });

  it('never whips, however far it has to go', () => {
    for (const from of [here, { ...here, half: 22 }, { x: 0, z: 0, half: 12 }])
      for (const to of [there, { ...there, half: 20 }, { x: 1, z: 1, half: 3 }]) {
        expect(panRate(ride(from, to).views)).toBeLessThan(0.7);
        expect(zoomRate(ride(from, to).views)).toBeLessThan(0.62);
      }
  });

  it('rises to see the way across the island, but not for a step sideways', () => {
    const crest = (views: View[]) => Math.max(...views.map((view) => view.half));
    expect(crest(ride(here, there).views)).toBeGreaterThan(11);
    expect(crest(ride(here, there).views)).toBeLessThanOrEqual(WIDEST);
    expect(crest(ride(here, { x: -12, z: -10, half: 4 }).views)).toBeLessThan(4.6);
  });

  it('hurries for news without becoming a different camera', () => {
    const calm = ride(here, there).move.seconds;
    const urgent = ride(here, there, true).move.seconds;
    expect(urgent).toBeLessThan(calm);
    expect(urgent).toBeGreaterThan(calm / 2.5);
  });
});

describe('the dolly', () => {
  const engine = (view: View) => {
    const eye = { ...view };
    return {
      eye,
      follow(goal: View, raw: number) {
        const pan = 1 - Math.exp(-raw * 1.2);
        eye.x += (goal.x - eye.x) * pan;
        eye.z += (goal.z - eye.z) * pan;
        eye.half += (goal.half - eye.half) * (1 - Math.exp(-raw * 0.7));
      },
    };
  };

  it('brings the real camera to the subject on time, despite the engine easing behind it', () => {
    const { eye, follow } = engine(here);
    const dolly = createDolly(WIDEST);
    const seconds = dolly.depart(eye, there, false);
    for (let t = 0; t < seconds + 0.3; t += FRAME) follow(dolly.step(FRAME, there), FRAME);
    expect(Math.hypot(eye.x - there.x, eye.z - there.z)).toBeLessThan(0.6);
    expect(Math.abs(eye.half - there.half)).toBeLessThan(0.7);
    expect(dolly.arrived).toBe(true);
  });

  it('keeps a walking subject near the middle of the frame', () => {
    const walker = { x: 0, z: 0, half: 3.6 };
    const { eye, follow } = engine(walker);
    const dolly = createDolly(WIDEST);
    dolly.depart(eye, walker, false);
    for (let t = 0; t < 12; t += FRAME) {
      walker.x += 1.7 * FRAME;
      follow(dolly.step(FRAME, walker), FRAME);
    }
    expect(Math.abs(eye.x - walker.x)).toBeLessThan(0.9);
  });

  it('smooths over a subject that jitters', () => {
    const { eye, follow } = engine(here);
    const dolly = createDolly(WIDEST);
    dolly.depart(eye, here, false);
    let least = Infinity;
    let most = -Infinity;
    for (let k = 0; k < 600; k++) {
      follow(dolly.step(FRAME, { ...here, x: here.x + (k % 2 ? 0.4 : -0.4) }), FRAME);
      if (k < 200) continue;
      least = Math.min(least, eye.x);
      most = Math.max(most, eye.x);
    }
    expect(most - least).toBeLessThan(0.05);
  });
});
