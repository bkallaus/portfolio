import type * as Three from 'three';
import type { Point, Realm } from '../realm.ts';
import { altarStage } from './omens.ts';

const RISES = [
  '',
  'The meeples stack a stone altar by the Hearth, for whoever is up there. They have left a pie.',
  'The altar has a statue now. Nobody has seen your face, so they have given you a very good helmet.',
  'The altar is a shrine, with pillars and a halo. The pie has been upgraded to two pies.',
];

export type Altar = { readonly place: (Point & { i: number; j: number }) | null; grow(believers: number): void; update(raw: number, now: number): void };

export function createAltar(realm: Realm): Altar {
  const { THREE } = realm;
  let place: (Point & { i: number; j: number }) | null = null;
  let stage = 0;
  let halo: Three.Mesh | null = null;
  const root = new THREE.Group();

  const steps = (group: Three.Group) => {
    realm.part(group, realm.boxG(0.92, 0.08, 0.92), '#8f8aa3', 0, 0, 0, 0.02);
    realm.part(group, realm.boxG(0.6, 0.26, 0.4), '#b9b3c8', 0, 0.08, 0.16, 0.018);
    realm.part(group, realm.boxG(0.7, 0.05, 0.48), realm.gold, 0, 0.34, 0.16, 0.012);
    realm.part(group, realm.cylG(0.1, 0.12, 0.05, 9), '#c98a4a', -0.14, 0.39, 0.18, 0.01);
    for (const side of [-0.36, 0.36]) {
      realm.part(group, realm.cylG(0.025, 0.03, 0.12, 6), '#f6ecd2', side, 0.08, 0.38);
      realm.part(group, new THREE.OctahedronGeometry(0.028, 0), realm.stars[0], side, 0.24, 0.38);
    }
    realm.crystals(group, 0.18, 0.16, 0.2, realm.stars[0], 3);
  };

  const statue = (group: Three.Group) => {
    realm.part(group, realm.boxG(0.34, 0.5, 0.3), '#a9a3bc', 0, 0.08, -0.24, 0.018);
    const figure = new THREE.Group();
    figure.position.set(0, 0.58, -0.24);
    figure.scale.setScalar(1.15);
    group.add(figure);
    realm.part(figure, realm.meepleGeo, '#c4bfd2', 0, 0, 0, 0.022);
    realm.part(figure, new THREE.SphereGeometry(0.12, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), realm.gold, 0, 0.5, 0, 0.014);
    for (const side of [-1, 1]) {
      realm.part(figure, realm.boxG(0.26, 0.09, 0.03), realm.gold, side * 0.22, 0.52, -0.04, 0.012).rotation.z = side * 0.75;
      realm.part(figure, realm.boxG(0.2, 0.07, 0.03), realm.gold, side * 0.19, 0.43, -0.05, 0.012).rotation.z = side * 0.5;
      realm.part(figure, realm.eyeGeo, realm.stars[0], side * 0.035, 0.46, 0.09);
    }
  };

  const shrine = (group: Three.Group) => {
    for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4]]) {
      realm.part(group, realm.cylG(0.06, 0.075, 1.35, 8), '#b9b3c8', x, 0.08, z, 0.016);
      realm.part(group, realm.boxG(0.18, 0.06, 0.18), realm.gold, x, 1.43, z, 0.012);
      realm.part(group, new THREE.OctahedronGeometry(0.075, 0), realm.stars[1], x, 1.58, z, 0.01);
    }
  };

  const raise = (build: (group: Three.Group) => void) => {
    const group = new THREE.Group();
    root.add(group);
    build(group);
    realm.bake(group);
  };

  return {
    get place() {
      return place;
    },
    grow(believers) {
      const wanted = altarStage(believers);
      if (wanted <= stage) return;
      if (!place) {
        const spot = realm.grassNear(realm.hearth, 5);
        if (!spot) return;
        place = { i: spot[0], j: spot[1], x: realm.wx(spot[0]), z: realm.wz(spot[1]) };
        root.position.set(place.x, 0, place.z);
        root.rotation.y = Math.atan2(realm.hearth.x - place.x, realm.hearth.z - place.z);
        realm.scene.add(root);
        realm.blockTile(place.i, place.j);
      }
      stage++;
      raise([steps, statue, shrine][stage - 1]);
      if (stage === 3) {
        halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 5, 16), realm.glow('#ffe08a', '#ffb020', 0.8));
        halo.position.set(0, 1.36, -0.26);
        root.add(halo);
      }
      realm.logEvent(RISES[stage]);
      realm.emit(place.x, 0.6, place.z, { n: 30, color: ['#ffe08a', '#8fe3f2', '#ffffff'], v: 0.9, vy: [0.8, 2.2], size: 0.06, life: [0.8, 1.6], grav: 1.5, glow: true });
    },
    update(raw, now) {
      if (halo) {
        halo.rotation.y += raw * 0.8;
        halo.position.y = 1.36 + Math.sin(now / 700) * 0.03;
      }
      if (place && !realm.reduced && Math.random() < raw * (0.4 + stage * 0.4 + realm.nightF))
        realm.emit(place.x, 0.5, place.z, { n: 1, color: ['#ffe08a', '#8fe3f2'], v: 0.06, vy: [0.2, 0.5], size: 0.035, life: [1.2, 2.4], grav: 0, glow: true, fall: true, spread: 0.35 });
    },
  };
}
