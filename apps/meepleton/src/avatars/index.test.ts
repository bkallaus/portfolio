import * as THREE from 'three';
import type { Clan, Meeple, Realm } from '../realm.ts';
import { openClay } from './clay.ts';
import { type Avatars, createAvatars, type Livery } from './index.ts';
import { DEFAULT_LIVERY } from './livery.ts';
import { ball, drum, slab } from './piece.ts';

type Stand = { realm: Realm; view: { camHalf: number; season: number; rain: boolean; nightF: number }; tick: () => void; bury: (m: Meeple) => void };

function stand(): Stand {
  const view = { camHalf: 5, season: 0, rain: false, nightF: 0 };
  const listeners: Record<string, ((m: Meeple) => void)[]> = { meeple: [], frame: [], death: [] };
  const material = new THREE.MeshToonMaterial({ vertexColors: true });
  const realm = {
    THREE,
    meeples: [],
    stock: { wood: 0, stone: 0, food: 99 },
    beats: { chop: 0.55 },
    gate: null,
    az: 0,
    selected: null,
    follow: null,
    get camHalf() {
      return view.camHalf;
    },
    get nightF() {
      return view.nightF;
    },
    hash: (i: number, j: number, k: number) => Math.abs(Math.sin(i * 12.9 + j * 78.2 + k * 3.7)) % 1,
    clamp: (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v)),
    lerp: (a: number, b: number, t: number) => a + (b - a) * t,
    boxG: () => new THREE.BoxGeometry(),
    part: (parent: THREE.Object3D, geo: THREE.BufferGeometry) => parent.add(new THREE.Mesh(geo, material)),
    bake: () => undefined,
    seasonNow: () => view.season,
    isRaining: () => view.rain,
    phase: () => 'work',
    on: (kind: string, fn: (m: Meeple) => void) => listeners[kind].push(fn),
  } as unknown as Realm;
  const tick = () => {
    for (const fn of listeners.frame) fn(realm.meeples[0]);
  };
  const bury = (m: Meeple) => {
    for (const fn of listeners.death) fn(m);
  };
  return { realm, view, tick, bury };
}

function citizen(id: number, over: Partial<Meeple> = {}): Meeple {
  const g = new THREE.Group();
  const b = new THREE.Group();
  const toolPiv = new THREE.Group();
  g.add(b);
  b.add(toolPiv);
  return { id, role: 'builder', color: '#47688f', age: 1, style: 'tunic', busy: '', act: null, actT: 0, doing: '', hop: 0, throwT: 0, phase: 0, sink: 0, glide: false, moving: false, wed: false, tool: null, carry: null, emotes: [], face: 0, inside: null, riding: null, g, b, toolPiv, ...over } as unknown as Meeple;
}

const visibleParts = (m: Meeple) => {
  const parts: THREE.Mesh[] = [];
  m.g.traverseVisible((o) => {
    if (o instanceof THREE.Mesh) parts.push(o);
  });
  return parts;
};
const settle = (avatars: Avatars, m: Meeple, s: Stand, frames = 8) => {
  for (let k = 0; k < frames; k++) {
    avatars.pose(m, 0.05);
    s.tick();
  }
};

describe('living avatars', () => {
  it('stays within ten draw calls even when working in a cloak', () => {
    const s = stand();
    const avatars = createAvatars(s.realm);
    for (let id = 1; id < 30; id++) {
      const m = citizen(id, { tool: 'axe', act: 'chop', busy: 'work' });
      avatars.dress(m);
      settle(avatars, m, s, 2);
      expect(visibleParts(m).length).toBeLessThanOrEqual(10);
      expect(visibleParts(m).filter((p) => p.castShadow).length).toBeLessThanOrEqual(3);
    }
  });

  it('hides faces and thins the model when the camera is far away', () => {
    const s = stand();
    const avatars = createAvatars(s.realm);
    const m = citizen(4);
    avatars.dress(m);
    settle(avatars, m, s);
    const detail = () => visibleParts(m).reduce((n, p) => n + (p.geometry.index?.count ?? 0), 0);
    const close = { parts: visibleParts(m).length, detail: detail() };
    s.view.camHalf = 20;
    settle(avatars, m, s);
    expect(visibleParts(m).length).toBe(close.parts - 1);
    expect(detail()).toBeLessThan(close.detail / 2);
  });

  it('changes clothes on growing up, changing trade, ageing and marrying, and throws the old ones away', () => {
    const s = stand();
    const avatars = createAvatars(s.realm);
    const m = citizen(6, { age: 0.5 });
    avatars.dress(m);
    settle(avatars, m, s);
    const changes: (() => void)[] = [() => { m.age = 1; }, () => { m.role = 'miner'; }, () => { m.wed = true; }, () => { m.elder = true; }, () => { s.view.season = 3; }];
    for (const change of changes) {
      const old = new Set(visibleParts(m).filter((p) => p.parent !== m.toolPiv).map((p) => p.geometry));
      let dropped = 0;
      for (const geo of old) geo.addEventListener('dispose', () => dropped++);
      change();
      settle(avatars, m, s);
      expect(dropped).toBe(old.size);
    }
    expect(avatars.look(m).stage).toBe('elder');
    expect(avatars.look(m).role).toBe('miner');
  });

  it('puts tools and burdens in hand and takes them away again', () => {
    const s = stand();
    const avatars = createAvatars(s.realm);
    const m = citizen(9);
    avatars.dress(m);
    settle(avatars, m, s);
    const empty = visibleParts(m).length;
    m.tool = 'hammer';
    settle(avatars, m, s);
    expect(visibleParts(m).length).toBe(empty + 1);
    m.tool = null;
    m.carry = 'log';
    settle(avatars, m, s);
    expect(visibleParts(m).length).toBe(empty + 1);
    m.carry = null;
    settle(avatars, m, s);
    expect(visibleParts(m).length).toBe(empty);
  });

  it('dresses each clan in its own livery', () => {
    const s = stand();
    const avatars = createAvatars(s.realm);
    const rival: Livery = { primary: '#6a2f35', secondary: '#e0c890', metal: '#b9bdc6', emblem: 'crown' };
    const m = citizen(3);
    avatars.dress(m);
    expect(avatars.outfit(m).livery).toBe(DEFAULT_LIVERY);
    m.clan = { livery: rival } as Clan;
    settle(avatars, m, s);
    expect(avatars.outfit(m).livery).toBe(rival);
    expect(avatars.outfit(m).tunic).toBe(m.color);
  });

  it('forgets a citizen completely when they die', () => {
    const s = stand();
    const avatars = createAvatars(s.realm);
    const m = citizen(2);
    avatars.dress(m);
    let dropped = 0;
    for (const p of visibleParts(m)) p.geometry.addEventListener('dispose', () => dropped++);
    s.bury(m);
    expect(dropped).toBeGreaterThan(5);
    expect(() => avatars.pose(m, 0.05)).not.toThrow();
  });
});

describe('moulding', () => {
  it('builds closed shapes that face outwards', () => {
    const clay = openClay(stand().realm);
    for (const detail of ['fine', 'coarse'] as const)
      for (const shape of [ball('#ffffff', [0, 0, 0], [1, 1, 1]), slab('#ffffff', [0, 0, 0], [1, 1, 1]), drum('#ffffff', [0, 0, 0], [1, 1, 1], 0.5)]) {
        const geo = clay.mould([shape], detail);
        const at = geo.attributes.position;
        const index = geo.index as THREE.BufferAttribute;
        const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        for (let k = 0; k < index.count; k += 3) {
          a.fromBufferAttribute(at, index.getX(k));
          b.fromBufferAttribute(at, index.getX(k + 1));
          c.fromBufferAttribute(at, index.getX(k + 2));
          const middle = a.clone().add(b).add(c);
          const facing = b.clone().sub(a).cross(c.clone().sub(a));
          expect(facing.dot(middle)).toBeGreaterThan(-1e-6);
        }
      }
  });
});
