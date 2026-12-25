import type * as Three from 'three';
import type { Clan, Meeple, Realm } from '../realm.ts';
import type { Fighter } from './fighter.ts';

type Item = 'torch' | 'ram';

export type Armoury = {
  arm(f: Fighter): void;
  disarm(f: Fighter): void;
  show(f: Fighter): void;
  forge(item: Item, clan: Clan): Three.Mesh;
};

const IRON = '#70757b';
const WOOD = '#6f4e36';

export function createArmoury(realm: Realm): Armoury {
  const { THREE, part, boxG, cylG } = realm;
  const forged = new Map<string, Three.Mesh>();
  const torches = new WeakMap<Meeple, Three.Mesh>();

  const patterns: Record<Item, (g: Three.Group, clan: Clan) => void> = {
    torch(g) {
      part(g, cylG(0.016, 0.013, 0.3, 5), WOOD, 0, 0, 0);
      part(g, cylG(0.034, 0.024, 0.07, 6), '#3a2a22', 0, 0.28, 0);
    },
    ram(g, { livery }) {
      const beam = new THREE.CylinderGeometry(0.095, 0.095, 1.55, 8);
      beam.rotateX(Math.PI / 2);
      part(g, beam, '#6a4a34', 0, 0.36, 0.1);
      const beak = new THREE.ConeGeometry(0.13, 0.3, 6);
      beak.rotateX(Math.PI / 2);
      part(g, beak, IRON, 0, 0.36, 1.0);
      const collar = new THREE.CylinderGeometry(0.112, 0.112, 0.1, 8);
      collar.rotateX(Math.PI / 2);
      for (const z of [0.78, 0.2, -0.45]) part(g, collar, livery.metal, 0, 0.36, z);
      const roof = new THREE.BoxGeometry(0.42, 0.035, 1.2);
      for (const side of [-1, 1]) {
        part(g, roof, side > 0 ? livery.primary : livery.secondary, side * 0.17, 0.86, -0.02).rotation.z = -side * 0.62;
        for (const z of [-0.5, 0.46]) part(g, boxG(0.045, 0.72, 0.045), WOOD, side * 0.3, 0.08, z);
        for (const z of [-0.45, 0.42]) {
          const wheel = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 10);
          wheel.rotateZ(Math.PI / 2);
          part(g, wheel, '#4c372a', side * 0.36, 0.13, z);
        }
      }
      part(g, boxG(0.6, 0.05, 0.05), WOOD, 0, 0.2, -0.5);
      part(g, boxG(0.6, 0.05, 0.05), WOOD, 0, 0.2, 0.46);
    },
  };

  function forge(item: Item, clan: Clan): Three.Mesh {
    const key = `${item} ${clan.id}`;
    let mesh = forged.get(key);
    if (!mesh) {
      const group = new THREE.Group();
      patterns[item](group, clan);
      realm.bake(group);
      mesh = group.children[0] as Three.Mesh;
      group.remove(mesh);
      forged.set(key, mesh);
    }
    return mesh.clone();
  }

  function disarm({ m }: Fighter): void {
    const torch = torches.get(m);
    if (torch) m.b.remove(torch);
    torches.delete(m);
    realm.avatars?.enlist(m, null);
  }

  return {
    forge,
    disarm,
    arm(f) {
      disarm(f);
      const torch = forge('torch', f.clan);
      torch.position.set(0.24, 0.26, 0.12);
      torch.visible = false;
      f.m.b.add(torch);
      torches.set(f.m, torch);
      realm.avatars?.enlist(f.m, f.rank);
    },
    show(f) {
      const torch = torches.get(f.m);
      if (torch) torch.visible = f.torch;
    },
  };
}
