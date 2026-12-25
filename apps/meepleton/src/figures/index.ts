import type * as Three from 'three';
import { openClay } from '../avatars/clay.ts';
import { LOADS } from '../avatars/props.ts';
import type { Meeple, Realm } from '../realm.ts';
import type { Rank } from '../war/ranks.ts';
import type { Slot } from './roster.ts';
import { type Choice, openShelf, type Sight } from './shelf.ts';
import { type Moment, onEdge, stanceOf, steady, sway, type Wobble } from './stance.ts';
import { varnish } from './varnish.ts';

export type Miniatures = {
  dress(m: Meeple): void;
  pose(m: Meeple, dt: number): void;
  enlist(m: Meeple, rank: Rank | null): void;
  title(m: Meeple): string | null;
  strip(m: Meeple): void;
};

type Piece = { body: Three.Mesh; load: Three.Mesh; choice: Choice; rank: Rank | null; now: Wobble; clock: number; moment: Moment };

export const SCALE = 0.78;
export const BASE = 0.31 * SCALE;
const HURRYING = /^Running|Chasing|scream|dignified run|somewhere else/;
const CLOSE_LIMIT = 3.6;
const NEAR_LIMIT = 7.5;
const HANDS: [number, number, number] = [0, 0.34, 0.3];

export function slotOf(m: Pick<Meeple, 'age' | 'elder' | 'role'>, rank: Rank | null): Slot {
  if (rank && rank !== 'folk') return rank;
  if (m.age < 1) return 'child';
  return m.elder ? 'elder' : m.role;
}

export function createMiniatures(realm: Realm): Miniatures {
  const { THREE } = realm;
  const shelf = openShelf(realm);
  const clay = openClay(realm);
  const paint = varnish(realm);
  const burdens = new Map<string, Three.BufferGeometry>();
  const pieces = new WeakMap<Meeple, Piece>();

  const burden = (load: string): Three.BufferGeometry => {
    let geo = burdens.get(load);
    if (!geo) {
      geo = clay.mould((LOADS[load] ?? LOADS.basket).pieces(), 'fine', 'miniature');
      burdens.set(load, geo);
    }
    return geo;
  };

  const sightOf = (m: Meeple): Sight => {
    const { camHalf, focus } = realm;
    if (camHalf > NEAR_LIMIT) return 'far';
    const away = Math.hypot(m.x - focus.x, m.z - focus.z);
    if (camHalf < CLOSE_LIMIT && away < 3) return 'close';
    return away < camHalf * 2.4 ? 'near' : 'far';
  };

  const choose = (m: Meeple, rank: Rank | null): Choice => ({ clan: m.clan, slot: slotOf(m, rank), pick: Math.floor(realm.hash(m.id, 7, 4411) * 997) });

  function read(m: Meeple, piece: Piece): Moment {
    const { moment } = piece;
    const beat = realm.beats[m.act ?? ''] ?? 0.5;
    moment.act = m.act;
    moment.beat = (m.actT % beat) / beat;
    moment.moving = m.moving;
    moment.running = m.moving && HURRYING.test(m.doing);
    moment.gliding = m.glide;
    moment.sink = m.sink;
    moment.hop = m.hop;
    moment.stride = m.phase;
    moment.clock = piece.clock;
    return moment;
  }

  const miniatures: Miniatures = {
    dress(m) {
      if (pieces.has(m)) return;
      for (const child of [...m.b.children]) if (child !== m.toolPiv) m.b.remove(child);
      const choice = choose(m, null);
      const body = new THREE.Mesh(shelf.take(choice, 'far'), paint);
      const load = new THREE.Mesh(burden('basket'), paint);
      body.castShadow = body.receiveShadow = load.castShadow = true;
      load.visible = false;
      load.position.set(...HANDS);
      m.b.add(body, load);
      m.toolPiv.position.set(-0.2, 0.42, 0.12);
      pieces.set(m, {
        body, load, choice, rank: null, now: steady(), clock: m.id * 3.7,
        moment: { act: null, beat: 0, moving: false, running: false, gliding: false, sink: 0, hop: 0, stride: 0, clock: 0, calm: realm.reduced },
      });
    },
    enlist(m, rank) {
      const piece = pieces.get(m);
      if (piece) piece.rank = rank;
    },
    pose(m, dt) {
      const piece = pieces.get(m);
      if (!piece || !m.g.visible) return;
      const { body, load, choice, now, rank } = piece;
      const slot = slotOf(m, rank);
      if (choice.slot !== slot || choice.clan !== m.clan) piece.choice = choose(m, rank);
      body.geometry = shelf.take(piece.choice, sightOf(m));
      load.visible = !!m.carry;
      if (m.carry) load.geometry = burden(m.carry);
      piece.clock += Math.min(dt, 0.05);
      sway(now, stanceOf(read(m, piece)), dt);
      const grown = slot === 'child' ? SCALE * (0.8 + 0.35 * m.age) : SCALE;
      const rest = onEdge(now, BASE);
      m.b.scale.setScalar(grown);
      m.b.rotation.set(now.lean, now.turn, now.tilt, 'YXZ');
      m.b.position.set(rest.x, rest.y + now.lift, rest.z + now.reach);
    },
    title: (m) => {
      const piece = pieces.get(m);
      return piece ? shelf.title(piece.choice) : null;
    },
    strip: (m) => void pieces.delete(m),
  };

  realm.avatars = miniatures;
  realm.on('meeple', miniatures.dress);
  realm.on('death', miniatures.strip);
  return miniatures;
}
