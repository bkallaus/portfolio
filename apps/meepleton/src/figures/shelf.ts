import type * as Three from 'three';
import { openClay } from '../avatars/clay.ts';
import { bead, drum } from '../avatars/piece.ts';
import type { Clan, Realm } from '../realm.ts';
import { type Solid, unpacked } from './pack.ts';
import { SLOTS, type Slot } from './roster.ts';

export type Sight = 'close' | 'near' | 'far';
export type Choice = { clan: Clan; slot: Slot; pick: number };
export type Titles = Record<string, Partial<Record<Slot, string[]>>>;

type Copies = Partial<Record<Sight, Three.BufferGeometry>> & { sent: boolean };

export type Shelf = {
  take(choice: Choice, sight: Sight): Three.BufferGeometry;
  title(choice: Choice): string | null;
};

const HOME = 'figures';

export function standIn(slot: Slot, titles: Partial<Record<Slot, string[]>>): Slot | null {
  if (titles[slot]?.length) return slot;
  return SLOTS.find((other) => titles[other]?.length) ?? null;
}

export function openShelf(realm: Realm): Shelf {
  const { THREE } = realm;
  const copies = new Map<string, Copies>();
  const pawns = new Map<Clan, Three.BufferGeometry>();
  let titles: Titles = {};

  const cast = ({ spots, normals, paint, faces }: Solid): Three.BufferGeometry => {
    const geo = new THREE.BufferGeometry();
    const colors = new THREE.InterleavedBuffer(paint, 4);
    geo.setAttribute('position', new THREE.BufferAttribute(spots, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3, true));
    geo.setAttribute('color', new THREE.InterleavedBufferAttribute(colors, 3, 0, true));
    geo.setAttribute('gloss', new THREE.InterleavedBufferAttribute(colors, 1, 3, true));
    geo.setIndex(new THREE.BufferAttribute(faces, 1));
    geo.computeBoundingSphere();
    return geo;
  };

  const pawn = (clan: Clan): Three.BufferGeometry => {
    let geo = pawns.get(clan);
    if (!geo) {
      const { primary, secondary } = clan.livery;
      geo = openClay(realm).mould([drum('#241f22', [0, 0.03, 0], [0.6, 0.06, 0.6]), drum(primary, [0, 0.4, 0], [0.4, 0.7, 0.34], 0.5), bead(secondary, [0, 0.88, 0], [0.26, 0.28, 0.26])], 'fine', 'miniature');
      pawns.set(clan, geo);
    }
    return geo;
  };

  const fetched = async (path: string): Promise<ArrayBuffer | null> => {
    try {
      const reply = await fetch(`${HOME}/${path}`);
      return reply.ok ? await reply.arrayBuffer() : null;
    } catch {
      return null;
    }
  };

  const keyOf = ({ clan, slot, pick }: Choice): string | null => {
    const known = titles[clan.name];
    const stand = known && standIn(slot, known);
    return stand ? `${clan.name.toLowerCase()}/${stand}-${pick % known[stand].length}` : null;
  };

  const inspect = async (key: string, copy: Copies) => {
    copy.sent = true;
    const buffer = await fetched(`${key}.bin`);
    if (buffer) [copy.close, copy.near] = unpacked(buffer).map(cast);
  };

  const stock = async () => {
    const roster = await fetched('roster.json');
    if (!roster) return;
    const listed: Titles = JSON.parse(new TextDecoder().decode(roster));
    await Promise.all(
      realm.clans.map(async ({ name }) => {
        const known = listed[name];
        const buffer = known && (await fetched(`${name.toLowerCase()}/far.bin`));
        if (!buffer) return;
        const keys = SLOTS.flatMap((slot) => (known[slot] ?? []).map((_, k) => `${name.toLowerCase()}/${slot}-${k}`));
        for (const [k, solid] of unpacked(buffer).entries()) copies.set(keys[k], { far: cast(solid), sent: false });
        titles = { ...titles, [name]: known };
      }),
    );
  };
  stock();

  return {
    take(choice, sight) {
      const key = keyOf(choice);
      const copy = key && copies.get(key);
      if (!copy) return pawn(choice.clan);
      if (sight !== 'far' && !copy.sent) inspect(key, copy);
      return copy[sight] ?? copy.near ?? copy.far;
    },
    title({ clan, slot, pick }) {
      const names = titles[clan.name]?.[slot];
      return names?.length ? names[pick % names.length] : null;
    },
  };
}
