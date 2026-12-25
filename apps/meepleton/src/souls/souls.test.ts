import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Meeple, Realm } from '../realm.ts';
import { ACTIVITIES } from './copy/activities.ts';
import { createSouls } from './index.ts';

const citizen = (id: number, name: string, over: Partial<Meeple> = {}): Meeple =>
  ({
    id,
    name,
    role: 'builder',
    age: 1,
    since: 1,
    busy: 'idle',
    doing: 'Looking around',
    hop: 0,
    x: 0,
    z: 0,
    inside: null,
    home: { street: 'Hammerfall' },
    partner: null,
    dog: null,
    g: new THREE.Group(),
    tally: { trees: 0, stone: 0, build: 0, pave: 0, food: 0, plant: 0 },
    bonds: new Map(),
    ...over,
  }) as unknown as Meeple;

function stubRealm(meeples: Meeple[]) {
  const heard: Record<string, ((...args: Meeple[]) => void)[]> = {};
  const canvas = document.createElement('canvas');
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
  const camera = new THREE.OrthographicCamera(-8, 8, 6, -6, 0.1, 100);
  camera.position.set(0, 10, 20);
  camera.lookAt(0, 0, 0);
  const state = {
    THREE,
    camera,
    canvas,
    DAY: 160,
    meeples,
    buildings: [],
    stock: { wood: 9, stone: 9, food: 99 },
    weather: { kind: 'clear', want: 'clear', wet: 0 },
    clock: 0,
    day: 1,
    nightF: 0,
    speed: 1,
    gate: null as { hostile: number } | null,
    selected: null,
    follow: null,
    camHalf: 6,
    cardLines: [] as ((m: Meeple) => string)[],
    greeting: () => 'wave',
    rr: (lo: number, hi: number) => (lo + hi) / 2,
    pick: <T>(list: readonly T[]) => list[0],
    chance: vi.fn((p: number) => p > 0.3),
    clamp: (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v)),
    hash: (i: number, j: number, k: number) => Math.abs(Math.sin(i * 12.9 + j * 78.2 + k)) % 1,
    esc: (t: string) => t.replace(/</g, '&lt;'),
    seasonNow: () => 0,
    isFestival: () => false,
    emote: vi.fn(),
    after: (_: number, fn: () => void) => fn(),
    logEvent: vi.fn(),
    toast: vi.fn(),
    celebrate: vi.fn(),
    on: (kind: string, fn: (...args: Meeple[]) => void) => {
      heard[kind] = [...(heard[kind] ?? []), fn];
      if (kind === 'meeple') for (const m of meeples) fn(m);
    },
  };
  const tell = (kind: string, ...args: Meeple[]) => {
    for (const fn of heard[kind] ?? []) fn(...args);
  };
  return { realm: state as unknown as Realm, state, tell };
}

const shown = () => [...document.querySelectorAll<HTMLElement>('.souls-bubble.on')];

afterEach(() => {
  for (const el of document.querySelectorAll('.souls-bubble')) el.remove();
});

describe('witnessing', () => {
  it('counts only the newly convinced who were outside, awake and near', () => {
    const hilda = citizen(1, 'Hilda');
    const indoors = citizen(2, 'Bram', { inside: {} as Meeple['inside'] });
    const asleep = citizen(3, 'Odo', { busy: 'sleep' });
    const faraway = citizen(4, 'Una', { x: 40 });
    const { realm } = stubRealm([hilda, indoors, asleep, faraway]);
    const voice = vi.fn();
    const souls = createSouls(realm, voice);
    expect(souls.witness('dragon', 0, 0, 5)).toBe(1);
    expect(souls.witness('dragon', 0, 0, 5)).toBe(0);
    expect(souls.believers).toBe(1);
    expect(hilda.hop).toBeGreaterThan(0);
    expect(voice).toHaveBeenCalledWith(1, expect.any(Number));
  });

  it('spreads by word of mouth, crediting the teller', () => {
    const hilda = citizen(1, 'Hilda');
    const bram = citizen(2, 'Bram', { x: 40 });
    const { realm, state, tell } = stubRealm([hilda, bram]);
    const souls = createSouls(realm, vi.fn());
    souls.witness('dragon', 0, 0, 5);
    state.chance.mockReturnValueOnce(false);
    tell('bond', bram, hilda);
    expect(souls.belief(bram).heard).toBeNull();
    tell('bond', bram, hilda);
    expect(souls.belief(bram)).toMatchObject({ seen: null, heard: 'dragon', from: 'Hilda' });
    expect(souls.believers).toBe(2);
    expect(souls.thought(bram)).toContain('a very large eel');
  });

  it('celebrates once when a whole town of eight believes', () => {
    const { realm, state } = stubRealm(Array.from({ length: 8 }, (_, k) => citizen(k + 1, `Meeple ${k}`)));
    const souls = createSouls(realm, vi.fn());
    souls.witness('storm', 0, 0, 5);
    souls.sim(3);
    souls.sim(3);
    expect(state.celebrate).toHaveBeenCalledTimes(1);
    expect(state.toast).toHaveBeenCalledTimes(1);
  });
});

describe('thoughts', () => {
  it('hold for a while, then change', () => {
    const hilda = citizen(1, 'Hilda');
    const souls = createSouls(stubRealm([hilda]).realm, vi.fn());
    const before = souls.thought(hilda);
    souls.sim(5);
    expect(souls.thought(hilda)).toBe(before);
    souls.sim(20);
    expect(souls.thought(hilda)).not.toBe(before);
  });

  it('are interrupted by a raid at once', () => {
    const hilda = citizen(1, 'Hilda', { age: 0.5 });
    const { realm, state } = stubRealm([hilda]);
    const souls = createSouls(realm, vi.fn());
    souls.thought(hilda);
    state.gate = { hostile: 10 };
    expect(souls.thought(hilda)).toBe('Can we keep one?');
  });

  it('about a task lapse when the task is over', () => {
    const hilda = citizen(1, 'Hilda', { doing: 'Fishing at the pond' });
    const souls = createSouls(stubRealm([hilda]).realm, vi.fn());
    const fishing = souls.thought(hilda);
    expect(ACTIVITIES.fish).toContain(fishing);
    hilda.doing = 'Taking a stroll';
    expect(souls.thought(hilda)).not.toBe(fishing);
  });
});

describe('titles in the log', () => {
  it('stay quiet on the first day and speak at most once a day after it', () => {
    const crowd = [citizen(1, 'Hilda'), citizen(2, 'Bram')];
    const { realm, state } = stubRealm(crowd);
    const souls = createSouls(realm, vi.fn());
    souls.sim(3);
    crowd[0].tally.trees = 20;
    souls.sim(3);
    expect(souls.epithet(crowd[0])).not.toMatch(/Untested|Unsung/);
    expect(state.logEvent).not.toHaveBeenCalled();
    state.clock = 400;
    crowd[0].tally.trees = 50;
    crowd[1].tally.trees = 50;
    souls.sim(3);
    expect(state.logEvent).toHaveBeenCalledTimes(1);
  });
});

describe('bubbles', () => {
  it('show the words of a visible meeple and expire', () => {
    const hilda = citizen(1, 'Hilda');
    const voice = vi.fn();
    const souls = createSouls(stubRealm([hilda]).realm, voice);
    souls.speak(hilda, 'I have blessed the ladle.', 1);
    expect(shown().map(el => el.textContent)).toEqual(['I have blessed the ladle.']);
    expect(shown()[0]).toHaveAttribute('aria-hidden', 'true');
    expect(voice).toHaveBeenCalledWith(1, 5);
    souls.update(1.1, 0);
    expect(shown()).toHaveLength(0);
  });

  it('never give one meeple two bubbles', () => {
    const hilda = citizen(1, 'Hilda');
    const souls = createSouls(stubRealm([hilda]).realm, vi.fn());
    souls.speak(hilda, 'One thing.');
    souls.speak(hilda, 'Another thing.');
    expect(shown().map(el => el.textContent)).toEqual(['Another thing.']);
  });

  it('hide when the speaker goes indoors or the view pulls away', () => {
    const hilda = citizen(1, 'Hilda');
    const { realm, state } = stubRealm([hilda]);
    const souls = createSouls(realm, vi.fn());
    souls.speak(hilda, 'One thing.', 60);
    state.camHalf = 14;
    souls.update(0.1, 0);
    expect(shown()).toHaveLength(0);
    state.camHalf = 6;
    souls.update(0.1, 0);
    expect(shown()).toHaveLength(1);
    hilda.inside = {} as Meeple['inside'];
    souls.update(0.1, 0);
    expect(shown()).toHaveLength(0);
  });

  it('appear on their own while the town is running, and not while it is paused', () => {
    const { realm, state } = stubRealm([citizen(1, 'Hilda')]);
    const souls = createSouls(realm, vi.fn());
    state.speed = 0;
    souls.update(8, 0);
    expect(shown()).toHaveLength(0);
    state.speed = 1;
    souls.update(8, 0);
    expect(shown()).toHaveLength(1);
  });
});

describe('the inspector card', () => {
  it('lists title, nature and faith with names escaped', () => {
    const hilda = citizen(1, '<Hilda');
    const bram = citizen(2, 'Bram', { x: 40 });
    const { realm, state, tell } = stubRealm([hilda, bram]);
    const souls = createSouls(realm, vi.fn());
    souls.witness('titan', 0, 0, 5);
    tell('bond', hilda, bram);
    const html = state.cardLines.map(line => line(bram)).join('');
    expect(html).toContain('<dt>Known as</dt>');
    expect(html).toContain(`<dt>Nature</dt><dd>${souls.nature(bram)}</dd>`);
    expect(html).toContain('Heard about the titan from &lt;Hilda');
  });
});
