import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Souls, War } from '../contracts.ts';
import type { Building, Clan, Meeple, Point, Realm, Routine } from '../realm.ts';
import { createSaga } from './index.ts';
import { createScout } from './scout.ts';

const FRAME = 0.1;
const HOMES = [
  { i: 8, j: 8 },
  { i: 30, j: 30 },
];

type Listener = (...args: unknown[]) => void;

function island() {
  const clans = HOMES.map((home, id) => ({ id, name: `Clan ${id}`, fallen: false, livery: { primary: '#900', secondary: '#eee', metal: '#333', emblem: 'star' }, ...home })) as unknown as (Clan & { fallen: boolean })[];
  const wx = (i: number) => i - 19.5;
  const heard: Record<string, Listener[]> = {};
  const eye = { x: 0, z: 0, half: 20, cine: 0 };
  let count = 0;
  const settle = (clan: Clan, over: Partial<Meeple> = {}): Meeple =>
    ({
      id: ++count, clan, name: `Person ${count}`, age: 1, since: 1, busy: 'idle', act: null, doing: 'Out for a stroll', moving: false, inside: null, riding: null,
      partner: null, bonds: new Map(), g: new THREE.Group(), x: wx(clan.i) + (count % 4), z: wx(clan.j) + 2, ...over,
    }) as unknown as Meeple;
  const meeples = clans.flatMap((clan) => Array.from({ length: 5 }, () => settle(clan)));
  const moment = function* (): Routine {
    yield;
    return undefined;
  };
  const walk = function* (): Generator<undefined, boolean, number> {
    yield;
    return true;
  };
  const state = {
    THREE, scene: new THREE.Scene(), N: 40, HALF: 20, DAY: 160, size: 'Small', reduced: false, clans, meeples, buildings: [] as Building[], trees: [], az: 0,
    focus: eye, clock: 0, speed: 1, touring: true, selected: null as Meeple | null, nightF: 0, phase: () => 'work', dayT: () => 0.8,
    get camHalf() {
      return eye.half;
    },
    wx, wz: wx, tI: (x: number) => Math.floor(x + 20), tJ: (z: number) => Math.floor(z + 20), turfAt: () => 0,
    clamp: (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v)), rr: (lo: number) => lo, pick: <T>(list: readonly T[]) => list[0], chance: () => false,
    setWeather: vi.fn(), isFestival: () => false, passable: () => true, reached: () => true, within: (clan: Clan, fn: (c: Clan) => unknown) => fn(clan),
    part: vi.fn(), cylG: vi.fn(), glow: vi.fn(), warBanner: vi.fn(), addPool: vi.fn(() => null), setPool: vi.fn(), emit: vi.fn(), flash: vi.fn(), emote: vi.fn(),
    claim: (m: Meeple, routine: Routine) => {
      m.co = routine;
    },
    goOut: moment, moveTo: moment, doAct: moment, wait: moment, setCarry: vi.fn(), setTool: vi.fn(), faceTo: vi.fn(), walkTo: walk, walkNear: walk,
    logEvent: vi.fn(), toast: vi.fn(), announce: vi.fn(), savePref: vi.fn(), endCine: vi.fn(),
    cine: vi.fn((_seconds: number, half: number, x: number, z: number) => {
      eye.x += (x - eye.x) * (1 - Math.exp(-FRAME * 1.2));
      eye.z += (z - eye.z) * (1 - Math.exp(-FRAME * 1.2));
      eye.half += (half - eye.half) * (1 - Math.exp(-FRAME * 0.7));
    }),
    on: (kind: string, fn: Listener) => {
      heard[kind] = [...(heard[kind] ?? []), fn];
    },
  };
  const tell = (kind: string, ...args: unknown[]) => {
    for (const fn of heard[kind] ?? []) fn(...args);
  };
  const fell = (clan: Clan & { fallen: boolean }) => {
    for (const m of meeples.filter((other) => other.clan === clan)) {
      m.dead = true;
      meeples.splice(meeples.indexOf(m), 1);
    }
    clan.fallen = true;
    tell('clanfall', clan);
  };
  return { realm: state as unknown as Realm, state, engineCine: state.cine, clans, meeples, eye, tell, fell, hearth: (clan: Clan): Point => ({ x: wx(clan.i), z: wx(clan.j) }) };
}

function premiere(war: War | null = null) {
  const place = island();
  const saga = createSaga(place.realm, {} as Souls, { war: () => war, works: () => null });
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += FRAME) {
      const dt = FRAME * place.state.speed;
      place.state.clock += dt;
      if (dt) saga.sim(dt);
      for (const m of place.meeples) m.co?.next(dt);
      saga.update(dt, FRAME, 0);
    }
  };
  return { ...place, saga, run };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('the camera on a living island', () => {
  it('films every frame while touring and never writes a word', () => {
    const { run, engineCine, state } = premiere();
    run(60);
    expect(engineCine.mock.calls.length).toBeGreaterThan(550);
    expect(state.logEvent).not.toHaveBeenCalled();
    expect(state.toast).not.toHaveBeenCalled();
    expect(state.announce).not.toHaveBeenCalled();
    expect(document.body.textContent).toBe('');
  });

  it('leaves the camera alone while the viewer has it, or has somebody selected, or prefers stillness', () => {
    for (const held of [{ touring: false }, { selected: {} as Meeple }, { reduced: true }]) {
      const { run, engineCine, state } = premiere();
      Object.assign(state, held);
      run(5);
      expect(engineCine).not.toHaveBeenCalled();
    }
  });

  it('turns other modules asking for the camera into an invitation it may decline', () => {
    const { run, realm, saga, state, engineCine } = premiere();
    run(20);
    realm.cine(20, 6, 4, 4);
    run(6);
    expect(saga.watching).toMatch(/^guest/);
    realm.endCine();
    run(6);
    expect(saga.watching).not.toMatch(/^guest/);
    state.touring = false;
    engineCine.mockClear();
    realm.cine(20, 6, 4, 4);
    run(3);
    expect(engineCine).not.toHaveBeenCalled();
  });
});

describe('a whole match', () => {
  const conflict = { fighting: false, front: null as (Point & { heat: number }) | null };
  const war = { stance: () => 'war', foesNear: () => [], get fighting() { return conflict.fighting; }, get front() { return conflict.front; } } as unknown as War;

  it('watches the march and the battle, then the fall, and stands still for most of it', () => {
    const { run, saga, clans, eye, hearth, fell } = premiere(war);
    const [by, on] = clans;
    const shots: string[] = [];
    let still = 0;
    let steps = 0;
    const play = (seconds: number) => {
      for (let t = 0; t < seconds; t += FRAME) {
        const { x, z } = eye;
        run(FRAME / 2);
        steps++;
        if (Math.hypot(eye.x - x, eye.z - z) / eye.half / FRAME < 0.006) still++;
        if (saga.watching && shots[shots.length - 1] !== saga.watching) shots.push(saga.watching);
      }
    };

    play(120);
    expect(shots[0]).toBe('island');
    expect(shots[1]).toMatch(/^town/);
    expect(shots.length).toBe(2);
    saga.herald({ kind: 'march', by, on, size: 4 }, hearth(by));
    play(60);
    conflict.front = { ...hearth(on), heat: 0.8 };
    conflict.fighting = true;
    saga.herald({ kind: 'siege', by, on }, hearth(on));
    play(120);
    expect(saga.watching).toBe('fight');
    conflict.fighting = false;
    conflict.front = null;
    fell(on);
    play(9);
    expect(shots.slice(2)).toEqual(['march:0', 'fight', 'fall:1']);
    expect(still / steps).toBeGreaterThan(0.75);
  });
});

describe('news for the camera', () => {
  const lookFor = (key: string, scout: ReturnType<typeof createScout>) => scout.look().find((subject) => subject.key === key);

  it('frames the thick of the fighting, not an empty field between two scuffles', () => {
    const { realm, meeples } = island();
    for (const [k, m] of meeples.entries()) Object.assign(m, { x: k < 8 ? 6 + (k % 3) * 0.4 : -6, z: 0 });
    const foesNear = (x: number, z: number, radius: number, of: Clan) => meeples.filter((m) => m.clan !== of && Math.hypot(m.x - x, m.z - z) < radius);
    const war = { fighting: true, front: { x: 0, z: 0, heat: 1 }, foesNear } as unknown as War;
    const scout = createScout(realm, { war: () => war, works: () => null });
    expect(lookFor('fight', scout)?.where()?.x).toBeGreaterThan(5);
  });

  it('cares when a citadel falls, not a field', () => {
    const { realm, clans, tell } = island();
    const scout = createScout(realm, { war: () => null, works: () => null });
    const building = (id: number, type: string) => ({ id, type, clan: clans[0], cx: 1, cz: 1, size: 2 });
    tell('razed', building(1, 'hall'), 'fire');
    tell('razed', building(2, 'field'), 'fire');
    expect(lookFor('razed:1', scout)).toBeDefined();
    expect(lookFor('razed:2', scout)).toBeUndefined();
  });

  it('frames the whole road an army will take', () => {
    const { realm, clans, hearth } = island();
    const scout = createScout(realm, { war: () => null, works: () => null });
    scout.report({ kind: 'march', by: clans[0], on: clans[1], size: 6 });
    const [from, to] = clans.map(hearth);
    expect(lookFor('march:0', scout)?.where()).toEqual({ x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 });
  });
});

describe('the last evening', () => {
  it('looks at the fall, then brings the survivors to their own fire and darkens', () => {
    const { run, saga, clans, fell, state, eye, hearth } = premiere();
    run(20);
    fell(clans[1]);
    run(10);
    expect(saga.watching).toBe('fall:1');
    run(18);
    expect(saga.watching).toBe('finale');
    expect(Math.hypot(eye.x - hearth(clans[0]).x, eye.z - hearth(clans[0]).z)).toBeLessThan(6);
    expect(state.warBanner).toHaveBeenCalled();
    expect(state.isFestival()).toBe(true);
    expect(document.getElementById('nightfall')).toBeNull();
    run(10);
    expect(Number(document.getElementById('nightfall')?.style.opacity)).toBeGreaterThan(0);
    expect(document.body.textContent).toBe('');
  });

  it('lets off rockets only at the feast, and none for those who prefer stillness', () => {
    for (const reduced of [false, true]) {
      const { run, clans, fell, state } = premiere();
      state.reduced = reduced;
      run(5);
      fell(clans[1]);
      run(12);
      expect(state.flash).not.toHaveBeenCalled();
      run(12);
      expect(state.flash.mock.calls.length > 0).toBe(!reduced);
    }
  });

  it('waits while time is paused', () => {
    const { run, clans, fell, state } = premiere();
    run(5);
    fell(clans[1]);
    run(1);
    state.speed = 0;
    run(120);
    expect(state.isFestival()).toBe(false);
    expect(document.getElementById('nightfall')).toBeNull();
  });

  it('celebrates without taking the camera back from the viewer', () => {
    const { run, clans, fell, state, engineCine } = premiere();
    run(5);
    fell(clans[1]);
    state.touring = false;
    engineCine.mockClear();
    run(30);
    expect(state.isFestival()).toBe(true);
    expect(engineCine).not.toHaveBeenCalled();
  });

  it('holds on the ruins when nobody is left, with no feast', () => {
    const { run, saga, clans, fell, state } = premiere();
    run(5);
    fell(clans[1]);
    fell(clans[0]);
    run(20);
    expect(saga.watching).toBe('finale');
    expect(state.isFestival()).toBe(false);
    expect(state.warBanner).not.toHaveBeenCalled();
  });
});
