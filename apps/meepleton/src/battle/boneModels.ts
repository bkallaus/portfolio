import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { glowMaterial } from './halo.ts';
import type { Rank } from './muster.ts';

export type BoneRig = {
  root: Three.Group;
  body: Three.Group;
  cape: Three.Group;
  arm: Three.Group;
  sack: Three.Group;
};

export type Relic = 'skull' | 'longbone' | 'rib' | 'helmet' | 'blade';

export type BoneKit = {
  raise(rank: Rank): BoneRig;
  relic(kind: Relic): Three.Group;
  flower(k: number): Three.Group;
  charred: Three.Material;
  smouldering: Three.Material;
  eyeglow: Three.SpriteMaterial;
};

const BONE = '#e9dfc4', AGED = '#c3b48f', HOLLOW = '#1e1826', RUST = '#9a4f30', IRON = '#66626f', STEEL = '#a9adb8';
const CAPES: Record<Rank, string> = { horned: '#6a2f3a', kettle: '#3f4a52', broken: '#5a4a34', captain: '#2f5040' };
const PETALS = ['#f28bb8', '#ffd84a', '#b9a7ff', '#ffffff', '#e34b4b'];

const kits = new WeakMap<Realm, BoneKit>();

export function boneKit(realm: Realm): BoneKit {
  let kit = kits.get(realm);
  if (!kit) {
    kit = carveKit(realm);
    kits.set(realm, kit);
  }
  return kit;
}

function carveKit(realm: Realm): BoneKit {
  const { THREE, part, boxG, cylG } = realm;
  const eyefire = new THREE.MeshBasicMaterial({ color: '#8dff5a' });
  const eyeglow = glowMaterial(realm, '#6dff4a', 0.4);
  const domeGeo = new THREE.SphereGeometry(0.152, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  const skullGeo = new THREE.SphereGeometry(0.138, 9, 7);
  const sackGeo = new THREE.IcosahedronGeometry(0.13, 0), knobGeo = new THREE.IcosahedronGeometry(0.03, 0), petalGeo = new THREE.IcosahedronGeometry(0.045, 0);
  const ringGeo = new THREE.TorusGeometry(0.055, 0.013, 4, 10), arcGeo = new THREE.TorusGeometry(0.09, 0.016, 4, 7, Math.PI);
  const cone = (radius: number, height: number, sides = 6) => {
    const geometry = new THREE.ConeGeometry(radius, height, sides);
    geometry.translate(0, height / 2, 0);
    return geometry;
  };
  const tipGeo = cone(0.026, 0.15), spikeGeo = cone(0.03, 0.12, 5);
  const cut = (points: readonly [number, number][], depth: number) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  };
  const tatters = cut([[-0.13, 0], [0.13, 0], [0.17, -0.27], [0.11, -0.22], [0.08, -0.33], [0.03, -0.24], [-0.02, -0.34], [-0.07, -0.23], [-0.12, -0.31], [-0.17, -0.2]], 0.016);
  const pennant = cut([[-0.17, 0], [0.17, 0], [0.17, -0.3], [0.1, -0.24], [0.05, -0.38], [0, -0.27], [-0.06, -0.4], [-0.1, -0.26], [-0.17, -0.32]], 0.014);
  const bladeGeo = cut([[-0.028, 0], [0.035, 0], [0.05, 0.07], [0.03, 0.1], [0.066, 0.15], [0.042, 0.19], [0.078, 0.25], [0.05, 0.29], [0.03, 0.4], [-0.02, 0.32], [-0.035, 0.12]], 0.024);
  bladeGeo.rotateY(-1.15);

  const baked = (build: (g: Three.Group) => void): Three.Group => {
    const g = new THREE.Group();
    build(g);
    realm.bake(g);
    return g;
  };

  const horn = (g: Three.Group, side: number, size: number) => {
    const root = new THREE.Group();
    root.position.set(side * 0.125, 0.575, -0.02);
    root.rotation.z = -side * 1.05;
    root.scale.setScalar(size);
    g.add(root);
    part(root, cylG(0.026, 0.042, 0.12, 6), AGED, 0, 0, 0, 0.012);
    part(root, tipGeo, BONE, 0, 0.11, 0, 0.012).rotation.z = side * 0.85;
  };
  const dome = (g: Three.Group, paint: string, tall = 1) => {
    part(g, domeGeo, paint, 0, 0.535, -0.02, 0.016).scale.y = tall;
    part(g, cylG(0.16, 0.16, 0.03, 10), IRON, 0, 0.525, -0.02, 0.01);
    part(g, boxG(0.026, 0.06, 0.024), IRON, 0, 0.485, 0.136);
  };
  const helmets: Record<Rank, (g: Three.Group) => void> = {
    horned(g) {
      dome(g, RUST);
      horn(g, -1, 1);
      horn(g, 1, 1);
    },
    kettle(g) {
      part(g, cylG(0.215, 0.23, 0.022, 9), RUST, 0, 0.55, -0.03, 0.012).rotation.set(-0.16, 0, 0.12);
      part(g, domeGeo, IRON, 0, 0.56, -0.03, 0.014).scale.set(0.86, 0.8, 0.86);
      part(g, spikeGeo, STEEL, 0, 0.67, -0.03, 0.01);
      horn(g, 1, 0.72);
      horn(g, -1, 0.72);
    },
    broken(g) {
      dome(g, IRON);
      horn(g, 1, 1.15);
      part(g, cylG(0.026, 0.04, 0.05, 6), AGED, -0.14, 0.56, -0.02, 0.01).rotation.z = 1.05;
      part(g, boxG(0.09, 0.06, 0.09), HOLLOW, -0.07, 0.625, 0.04).rotation.z = 0.5;
    },
    captain(g) {
      dome(g, RUST, 1.25);
      horn(g, -1, 1.5);
      horn(g, 1, 1.5);
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 0.5;
        part(g, spikeGeo, '#c79a35', Math.sin(a) * 0.15, 0.55, Math.cos(a) * 0.15 - 0.02, 0.008);
      }
    },
  };

  const skeleton = (g: Three.Group) => {
    part(g, realm.meepleGeo, BONE, 0, 0, 0, 0.022);
    part(g, boxG(0.17, 0.16, 0.014), HOLLOW, 0, 0.165, 0.084);
    for (let k = 0; k < 3; k++) part(g, boxG(0.17, 0.026, 0.026), BONE, 0, 0.18 + k * 0.052, 0.088);
    part(g, boxG(0.03, 0.16, 0.03), AGED, 0, 0.165, 0.09);
    part(g, boxG(0.26, 0.04, 0.178), '#4a3024', 0, 0.118, 0);
  };
  const skull = (g: Three.Group) => {
    part(g, skullGeo, BONE, 0, 0.485, 0, 0.018).scale.set(1.06, 1, 0.98);
    part(g, boxG(0.16, 0.07, 0.13), AGED, 0, 0.335, 0.03, 0.014);
    for (const x of [-0.048, 0, 0.048]) part(g, boxG(0.016, 0.034, 0.012), HOLLOW, x, 0.372, 0.092);
    for (const side of [-1, 1]) {
      part(g, boxG(0.088, 0.09, 0.03), HOLLOW, side * 0.062, 0.415, 0.11);
      part(g, boxG(0.054, 0.056, 0.03), eyefire, side * 0.06, 0.43, 0.118).castShadow = false;
    }
  };

  const trunks = new Map<Rank, Three.Group>(), capes = new Map<Rank, Three.Group>();
  for (const rank of Object.keys(helmets) as Rank[]) {
    trunks.set(rank, baked((g) => {
      skeleton(g);
      const neck = new THREE.Group(), head = new THREE.Group();
      neck.position.set(0, 0.4, 0.01);
      neck.rotation.x = -0.46;
      head.position.y = -0.4;
      neck.add(head);
      g.add(neck);
      skull(head);
      helmets[rank](head);
      if (rank !== 'broken') part(g, domeGeo, rank === 'captain' ? '#c79a35' : RUST, -0.2, 0.28, 0, 0.014).scale.set(0.62, 0.55, 0.62);
      if (rank === 'captain') {
        part(g, domeGeo, '#c79a35', 0.2, 0.28, 0, 0.014).scale.set(0.62, 0.55, 0.62);
        part(g, cylG(0.016, 0.018, 1.12, 5), '#4a3024', 0, 0.16, -0.17, 0.01);
        part(g, boxG(0.4, 0.028, 0.028), '#4a3024', 0, 1.2, -0.17, 0.01);
        part(g, pennant, '#33553f', 0, 1.2, -0.15, 0.012);
        part(g, ringGeo, BONE, 0, 1.06, -0.138);
        part(g, boxG(0.022, 0.13, 0.014), BONE, 0, 0.93, -0.136);
        part(g, knobGeo, BONE, 0, 1.06, -0.138);
      }
    }));
    capes.set(rank, baked((g) => {
      part(g, tatters, CAPES[rank], 0, 0, 0, 0.012);
      part(g, boxG(0.26, 0.035, 0.03), AGED, 0, -0.02, 0);
    }));
  }

  const swordArm = baked((g) => {
    part(g, boxG(0.045, 0.045, 0.13), AGED, 0, -0.03, 0.02, 0.01);
    part(g, knobGeo, BONE, 0, -0.005, 0.09, 0.008);
    part(g, boxG(0.1, 0.028, 0.05), '#4a3024', 0, 0.03, 0.09, 0.008);
    part(g, bladeGeo, STEEL, 0, 0.055, 0.09, 0.012);
    part(g, boxG(0.03, 0.09, 0.03), RUST, 0.006, 0.12, 0.095);
  });
  const loadedSack = baked((g) => {
    part(g, sackGeo, '#d9c08a', 0, 0, 0, 0.018).scale.set(1.15, 1.1, 0.95);
    part(g, cylG(0.05, 0.026, 0.07, 6), '#b8a06a', 0.04, 0.12, 0.02, 0.01).rotation.z = -0.3;
    part(g, boxG(0.07, 0.06, 0.02), '#a8573a', -0.03, -0.04, -0.115);
  });

  const relics: Record<Relic, Three.Group> = {
    skull: baked((g) => {
      part(g, skullGeo, BONE, 0, 0, 0, 0.016).scale.setScalar(0.82);
      for (const side of [-1, 1]) part(g, boxG(0.055, 0.06, 0.03), HOLLOW, side * 0.045, -0.03, 0.09);
    }),
    longbone: baked((g) => {
      part(g, cylG(0.018, 0.018, 0.17, 5), BONE, 0, -0.085, 0, 0.012);
      for (const y of [-0.085, 0.085]) part(g, knobGeo, BONE, 0, y, 0, 0.01);
    }),
    rib: baked((g) => {
      part(g, arcGeo, AGED, 0, -0.04, 0, 0.012);
    }),
    helmet: baked((g) => {
      part(g, domeGeo, RUST, 0, -0.04, 0, 0.014);
      part(g, cylG(0.16, 0.16, 0.03, 10), IRON, 0, -0.05, 0);
      for (const side of [-1, 1]) part(g, tipGeo, AGED, side * 0.13, 0.02, 0, 0.01).rotation.z = -side * 0.8;
    }),
    blade: baked((g) => {
      part(g, bladeGeo, STEEL, 0, -0.16, 0, 0.012);
      part(g, boxG(0.1, 0.028, 0.05), '#4a3024', 0, -0.18, 0);
    }),
  };

  const flowers = PETALS.map((petal) =>
    baked((g) => {
      part(g, cylG(0.012, 0.012, 0.2, 4), '#3f7a2e');
      part(g, boxG(0.08, 0.014, 0.035), '#5aa84a', 0.03, 0.07, 0);
      for (let k = 0; k < 5; k++) part(g, petalGeo, petal, Math.cos(k * 1.257) * 0.06, 0.21, Math.sin(k * 1.257) * 0.06);
      part(g, petalGeo, petal === '#ffd84a' ? '#f08a2b' : '#ffd84a', 0, 0.23, 0).scale.setScalar(0.8);
    }),
  );

  return {
    raise(rank) {
      const root = new THREE.Group(), body = new THREE.Group();
      const cape = capes.get(rank).clone(), arm = swordArm.clone(), sack = loadedSack.clone();
      const glow = new THREE.Sprite(eyeglow);
      cape.position.set(0, 0.335, -0.1);
      arm.position.set(0.215, 0.29, 0.03);
      sack.position.set(-0.05, 0.3, -0.2);
      sack.visible = false;
      glow.position.set(0, 0.46, 0.17);
      glow.scale.set(0.46, 0.34, 1);
      if (rank === 'captain') arm.scale.setScalar(1.3);
      body.add(trunks.get(rank).clone(), cape, arm, sack, glow);
      body.scale.setScalar(rank === 'captain' ? 1.34 : 1.06);
      root.add(body);
      return { root, body, cape, arm, sack };
    },
    relic: (kind) => relics[kind].clone(),
    flower: (k) => flowers[k % flowers.length].clone(),
    charred: new THREE.MeshBasicMaterial({ color: '#17121f' }),
    smouldering: realm.glow('#7a3420', '#ff5a1a', 0.16),
    eyeglow,
  };
}
