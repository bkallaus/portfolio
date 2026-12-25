import { describe, expect, it } from 'vitest';
import { createDirector } from './director.ts';
import type { View } from './dolly.ts';
import type { Kind, Subject } from './shots.ts';

const FRAME = 1 / 30;

function studio(subjects: () => Subject[]) {
  const eye: View = { x: 0, z: 0, half: 20 };
  const state = { free: true, paused: false, films: 0, moving: 0, frames: 0, fastest: 0 };
  const director = createDirector({
    eye: () => eye,
    free: () => state.free,
    running: () => !state.paused,
    pace: () => 1,
    film(view) {
      const { x, z } = eye;
      eye.x += (view.x - eye.x) * (1 - Math.exp(-FRAME * 1.2));
      eye.z += (view.z - eye.z) * (1 - Math.exp(-FRAME * 1.2));
      eye.half += (view.half - eye.half) * (1 - Math.exp(-FRAME * 0.7));
      const speed = Math.hypot(eye.x - x, eye.z - z) / eye.half / FRAME;
      state.films++;
      state.fastest = Math.max(state.fastest, speed);
      if (speed > 0.005) state.moving++;
    },
  });
  const watched: string[] = [];
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += FRAME) {
      director.update(FRAME, subjects);
      state.frames++;
      const key = director.subject?.key;
      if (key && watched[watched.length - 1] !== key) watched.push(key);
    }
  };
  return { eye, state, director, run, watched };
}

const still = (key: string, kind: Kind, importance: number, x: number, z: number, over: Partial<Subject> = {}): Subject => ({
  key,
  kind,
  importance,
  half: 9,
  where: () => ({ x, z }),
  ...over,
});
const world = () => [still('island', 'island', 17, 0, 0, { half: 20 }), still('red', 'town', 28, -12, -10), still('blue', 'town', 28, 12, 10)];

describe('the director', () => {
  it('opens on the island, then lives in one town at a time', () => {
    const { run, watched } = studio(world);
    run(400);
    expect(watched[0]).toBe('island');
    expect(watched.length).toBeGreaterThan(2);
    expect(watched.length).toBeLessThan(5);
  });

  it('is still nearly all the time, and never hurries when it is not', () => {
    const { run, state } = studio(world);
    run(400);
    expect(state.moving / state.frames).toBeLessThan(0.2);
    expect(state.fastest).toBeLessThan(0.55);
  });

  it('does not stir for something already in the picture', () => {
    let burning = false;
    const { run, state, director } = studio(() => (burning ? [...world(), still('siege', 'siege', 80, -9, -8)] : world()));
    run(90);
    expect(director.subject?.key).toBe('red');
    burning = true;
    const { moving } = state;
    run(40);
    expect(director.subject?.key).toBe('siege');
    expect(state.moving).toBe(moving);
  });

  it('follows a giant only when it is about to walk out of the picture', () => {
    const at = { x: 0, z: 0 };
    const { run, state, eye } = studio(() => [still('giant', 'wonder', 94, 0, 0, { where: () => at })]);
    run(40);
    const { moving } = state;
    at.x = 6;
    run(10);
    expect(state.moving).toBe(moving);
    at.x = 8;
    run(20);
    expect(eye.x).toBeGreaterThan(8);
  });

  it('lets go at once when the viewer takes the camera, and settles near them afterwards', () => {
    const { run, state, eye, director } = studio(world);
    run(60);
    state.free = false;
    const { films } = state;
    run(10);
    expect(state.films).toBe(films);
    expect(director.subject).toBeNull();
    Object.assign(eye, { x: 10, z: 8, half: 7 });
    state.free = true;
    run(1);
    expect(director.subject?.key).toBe('blue');
  });

  it('holds its shot while time stands still', () => {
    const { run, state, director } = studio(world);
    run(60);
    const held = director.subject?.key;
    state.paused = true;
    run(300);
    expect(director.subject?.key).toBe(held);
  });

  it('gives a visitor the frame, and forgets it when dismissed', () => {
    const { run, director } = studio(world);
    run(60);
    director.invite({ half: 7, seconds: 60, where: () => ({ x: 4, z: 4 }) });
    run(6);
    expect(director.subject?.kind).toBe('guest');
    director.dismiss();
    run(6);
    expect(director.subject?.kind).toBe('town');
  });

  it('goes to the feast and never looks away', () => {
    const { run, director } = studio(world);
    run(20);
    director.insist(still('feast', 'feast', 999, -12, -10));
    run(400);
    expect(director.subject?.key).toBe('feast');
  });
});
