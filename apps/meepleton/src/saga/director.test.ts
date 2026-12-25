import { describe, expect, it } from 'vitest';
import { createDirector } from './director.ts';
import type { View } from './dolly.ts';
import type { Subject } from './shots.ts';

const FRAME = 1 / 30;

function studio(subjects: () => Subject[]) {
  const eye: View = { x: 0, z: 0, half: 20 };
  const state = { free: true, paused: false, films: 0, cuts: 0 };
  const takes: { key: string; at: number }[] = [];
  let clock = 0;
  const director = createDirector({
    across: 40,
    eye: () => eye,
    free: () => state.free,
    running: () => !state.paused,
    pace: () => 1,
    cut(view) {
      state.cuts++;
      Object.assign(eye, view);
    },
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

  it('lets go at once when the viewer takes the camera, and finds something to watch afterwards', () => {
    const { run, state, eye, director } = studio(village);
    run(30);
    state.free = false;
    const { films, cuts } = state;
    run(10);
    expect([state.films, state.cuts]).toEqual([films, cuts]);
    expect(director.subject).toBeNull();
    Object.assign(eye, { x: 10, z: 8, half: 7 });
    state.free = true;
    run(1);
    expect(director.subject).not.toBeNull();
  });

  it('holds its shot while time stands still', () => {
    const { run, state, director } = studio(village);
    run(30);
    const held = director.subject?.key;
    state.paused = true;
    run(120);
    expect(director.subject?.key).toBe(held);
  });

  it('stands still while somebody potters about in the frame', () => {
    let clock = 0;
    const { run, eye } = studio(() => [still('Odo', 'person', 30, 0, 0, { where: () => ({ x: Math.sin(clock) * 1.2, z: Math.cos(clock) * 1.2 }) })]);
    run(20);
    const before = { ...eye };
    for (let k = 0; k < 60; k++) {
      clock += 0.5;
      run(0.5);
      expect(Math.hypot(eye.x - before.x, eye.z - before.z)).toBeLessThan(0.05);
    }
  });

  it('glides after somebody who walks off, ahead of them, and then stands still again', () => {
    const at = { x: 0, z: 0 };
    const { run, eye, state } = studio(() => [still('march', 'march', 70, 0, 0, { where: () => at })]);
    run(20);
    const { cuts } = state;
    at.x = 3.6;
    run(16);
    expect(state.cuts).toBe(cuts);
    expect(eye.x).toBeGreaterThan(at.x);
    const { x } = eye;
    run(10);
    expect(eye.x).toBeCloseTo(x, 2);
  });

  it('cuts to a subject that turns up somewhere else instead of racing after it', () => {
    const at = { x: -12, z: -10 };
    const { run, eye, state } = studio(() => [still('march', 'march', 70, 0, 0, { where: () => at })]);
    run(30);
    const { cuts } = state;
    Object.assign(at, { x: 12, z: 10 });
    run(FRAME * 2);
    expect(state.cuts).toBe(cuts + 1);
    expect(eye).toMatchObject(at);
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
