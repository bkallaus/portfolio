import { describe, expect, it } from 'vitest';
import { createDirector } from './director.ts';
import type { View } from './dolly.ts';
import type { Subject } from './shots.ts';

const FRAME = 1 / 30;

function studio(subjects: () => Subject[]) {
  const eye: View = { x: 0, z: 0, half: 20 };
  const state = { free: true, paused: false, films: 0 };
  const takes: { key: string; at: number }[] = [];
  let clock = 0;
  const director = createDirector({
    across: 40,
    widest: 22,
    eye: () => eye,
    free: () => state.free,
    running: () => !state.paused,
    pace: () => 1,
    film(view) {
      state.films++;
      eye.x += (view.x - eye.x) * (1 - Math.exp(-FRAME * 1.2));
      eye.z += (view.z - eye.z) * (1 - Math.exp(-FRAME * 1.2));
      eye.half += (view.half - eye.half) * (1 - Math.exp(-FRAME * 0.7));
    },
  });
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += FRAME) {
      director.update(FRAME, subjects);
      clock += FRAME;
      const key = director.subject?.key;
      if (key && takes[takes.length - 1]?.key !== key) takes.push({ key, at: clock });
    }
  };
  return { eye, state, takes, director, run, order: () => takes.map((take) => take.key) };
}

const still = (key: string, kind: Subject['kind'], importance: number, x: number, z: number, over: Partial<Subject> = {}): Subject => ({
  key,
  kind,
  importance,
  clan: null,
  half: 5,
  where: () => ({ x, z }),
  ...over,
});

const village = () => [
  still('island', 'island', 16, 0, 0, { half: 20 }),
  still('red town', 'town', 28, -12, -10, { clan: 0, half: 8 }),
  still('blue town', 'town', 28, 12, 10, { clan: 1, half: 8 }),
  still('Hilda', 'person', 30, -11, -9, { clan: 0 }),
  still('Odo', 'person', 32, 12, 9, { clan: 1 }),
  still('Una', 'person', 26, 13, 11, { clan: 1 }),
];

describe('the director', () => {
  it('opens on the island, settles on a town and finds somebody in it', () => {
    const { run, order } = studio(village);
    run(60);
    expect(order().slice(0, 3)).toEqual(['island', 'red town', 'Hilda']);
  });

  it('gives both clans their turn and keeps the pace of a calm film', () => {
    const { run, order, takes } = studio(village);
    run(240);
    expect(order()).toEqual(expect.arrayContaining(['blue town', 'Odo', 'Una']));
    for (const [k, take] of takes.slice(1).entries()) expect(take.at - takes[k].at).toBeGreaterThan(9);
  });

  it('stays with a siege for as long as it burns', () => {
    let burning = false;
    const siege = still('siege', 'siege', 85, 12, 10, { climax: true, half: 8 });
    const { run, director } = studio(() => (burning ? [...village(), siege] : village()));
    run(40);
    burning = true;
    run(15);
    expect(director.subject?.key).toBe('siege');
    run(90);
    expect(director.subject?.key).toBe('siege');
    burning = false;
    run(12);
    expect(director.subject?.key).not.toBe('siege');
  });

  it('lets go at once when the viewer takes the camera, and starts gently afterwards', () => {
    const { run, state, eye, director } = studio(village);
    run(30);
    state.free = false;
    const { films } = state;
    run(10);
    expect(state.films).toBe(films);
    expect(director.subject).toBeNull();
    Object.assign(eye, { x: 10, z: 8, half: 7 });
    state.free = true;
    run(1);
    expect(Math.hypot(eye.x - 10, eye.z - 8)).toBeLessThan(1);
    expect(director.subject?.clan).toBe(1);
  });

  it('holds its shot while time stands still', () => {
    const { run, state, director } = studio(village);
    run(30);
    const held = director.subject?.key;
    state.paused = true;
    run(120);
    expect(director.subject?.key).toBe(held);
  });

  it('travels to a subject that turns up somewhere else instead of snapping to it', () => {
    let at = { x: -12, z: -10 };
    const { run, eye } = studio(() => [still('march', 'march', 70, 0, 0, { where: () => at })]);
    run(30);
    at = { x: 12, z: 10 };
    const before = { ...eye };
    let fastest = 0;
    for (let k = 0; k < 600; k++) {
      const { x, z } = eye;
      run(FRAME / 2);
      fastest = Math.max(fastest, Math.hypot(eye.x - x, eye.z - z) / eye.half / FRAME);
    }
    expect(fastest).toBeLessThan(1.3);
    expect(Math.hypot(eye.x - before.x, eye.z - before.z)).toBeGreaterThan(20);
  });

  it('gives a visitor the frame, and forgets it when dismissed', () => {
    const { run, director } = studio(village);
    run(30);
    director.invite({ half: 7, seconds: 30, where: () => ({ x: 4, z: 4 }) });
    run(6);
    expect(director.subject?.kind).toBe('guest');
    director.dismiss();
    run(5);
    expect(director.subject?.kind).not.toBe('guest');
  });

  it('goes to the feast and never looks away', () => {
    const { run, director } = studio(village);
    run(20);
    director.insist(still('feast', 'feast', 999, -12, -10, { climax: true }));
    run(200);
    expect(director.subject?.key).toBe('feast');
  });
});
