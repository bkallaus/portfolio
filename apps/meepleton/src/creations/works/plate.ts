import type * as Three from 'three';
import type { Workshop } from '../craft.ts';

export type Plate = { root: Three.Group; body: Three.Group; cape: Three.Group; arm: Three.Group; legs: [Three.Group, Three.Group]; soul: Three.Group };
export type Armoury = { suit(): Plate; gild(night: number): void; radiance: Three.MeshToonMaterial; gaze: Three.MeshBasicMaterial };

const GOLD = '#b98a35', BRIGHT = '#dcb863', BRONZE = '#7d5426', HOLLOW = '#1c1820';

export function openArmoury(shop: Workshop): Armoury {
  const { realm, livery } = shop, { THREE, part } = realm;
  const radiance = shop.lamp('#ffe9b0', '#ffb93a', 0.9), gaze = shop.light('#fff4c8'), gold = shop.lamp(GOLD, '#6a3c06', 0.35), bright = shop.lamp(BRIGHT, '#7a4a08', 0.35);
  const dome = () => new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), cone = (r: number, h: number, sides = 5) => new THREE.ConeGeometry(r, h, sides).translate(0, h / 2, 0);
  const baked = (build: (g: Three.Group) => void) => {
    const g = new THREE.Group();
    build(g);
    realm.bake(g);
    return g;
  };

  const trunk = baked((g) => {
    shop.swept(g, [{ z: 0.34, w: 0.15, h: 0.11 }, { z: 0.44, w: 0.13, h: 0.1 }, { z: 0.62, w: 0.21, h: 0.15 }, { z: 0.72, w: 0.17, h: 0.12 }], gold, 10, 0.85).rotation.x = -Math.PI / 2;
    shop.drum(g, 0.17, 0.2, 0.05, [0, 0.41, 0], BRONZE, 10).scale.z = 0.78;
    for (const s of [-1, 1]) {
      shop.swept(g, [{ z: 0.2, w: 0.1, h: 0.13, x: s * 0.09 }, { z: 0.42, w: 0.08, h: 0.1, x: s * 0.07 }], bright, 7, 0.8).rotation.x = -Math.PI / 2;
      const shoulder = part(g, dome(), gold, s * 0.255, 0.62, 0);
      shoulder.scale.set(0.13, 0.13, 0.145);
      shoulder.rotation.z = -s * 0.35;
      const rim = shop.drum(g, 0.135, 0.145, 0.03, [s * 0.262, 0.6, 0], bright, 10);
      rim.rotation.z = -s * 0.35;
      const spike = part(g, cone(0.026, 0.13), bright, s * 0.3, 0.72, 0);
      spike.rotation.z = -s * 0.5;
    }
    shop.crest(g, 0, 0.58, 0.14, 0.15, livery.primary, 0.03);
    shop.slab(g, [0.11, 0.24, 0.02], [0, 0.29, 0.13], livery.primary);
    shop.slab(g, [0.12, 0.02, 0.024], [0, 0.18, 0.132], BRIGHT);
    shop.drum(g, 0.09, 0.13, 0.06, [0, 0.71, 0], bright, 9);
    const helm = new THREE.Group();
    helm.position.y = 0.75;
    g.add(helm);
    shop.swept(helm, [{ z: 0, w: 0.1, h: 0.11 }, { z: 0.09, w: 0.125, h: 0.135 }, { z: 0.2, w: 0.11, h: 0.12 }, { z: 0.27, w: 0.03, h: 0.04 }], gold, 10, 0.9).rotation.x = -Math.PI / 2;
    shop.slab(helm, [0.15, 0.036, 0.05], [0, 0.135, 0.115], HOLLOW);
    shop.slab(helm, [0.03, 0.11, 0.05], [0, 0.07, 0.115], HOLLOW);
    shop.slab(helm, [0.028, 0.24, 0.24], [0, 0.2, -0.02], bright);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const plume = part(helm, cone(0.028, 0.24 - k * 0.05, 4), bright, s * 0.11, 0.16 - k * 0.045, -0.02);
      plume.rotation.set(-0.5, 0, -s * (0.65 + k * 0.4));
    }
    const shield = new THREE.Group();
    shield.position.set(-0.36, 0.42, 0.1);
    shield.rotation.y = -0.5;
    g.add(shield);
    const face = new THREE.Shape([[-0.17, 0.2], [0, 0.25], [0.17, 0.2], [0.17, -0.06], [0, -0.32], [-0.17, -0.06]].map(([x, y]) => new THREE.Vector2(x, y)));
    part(shield, new THREE.ExtrudeGeometry(face, { depth: 0.03, bevelEnabled: false }), bright);
    part(shield, new THREE.ExtrudeGeometry(face, { depth: 0.03, bevelEnabled: false }).scale(0.84, 0.86, 1), livery.primary, 0, 0, 0.012);
    shop.crest(shield, 0, 0, 0.04, 0.22, bright, 0.02);
  });
  const leg = baked((g) => {
    shop.swept(g, [{ z: -0.3, w: 0.062, h: 0.075 }, { z: -0.14, w: 0.07, h: 0.08 }, { z: 0, w: 0.075, h: 0.085 }], gold, 7, 0.85).rotation.x = -Math.PI / 2;
    shop.slab(g, [0.12, 0.07, 0.2], [0, -0.3, 0.035], BRONZE);
    shop.drum(g, 0.07, 0.075, 0.03, [0, -0.16, 0.01], bright, 7);
  });
  const mantle = baked((g) => {
    const cloth = new THREE.Shape([[-0.17, 0], [0.17, 0], [0.27, -0.6], [0.13, -0.56], [0, -0.63], [-0.13, -0.56], [-0.27, -0.6]].map(([x, y]) => new THREE.Vector2(x, y)));
    part(g, new THREE.ExtrudeGeometry(cloth, { depth: 0.018, bevelEnabled: false }), livery.primary);
    const mark = shop.crest(g, 0, -0.32, -0.012, 0.24, livery.secondary, 0.012);
    mark.rotation.y = Math.PI;
  });
  const maul = baked((g) => {
    shop.drum(g, 0.055, 0.06, 0.2, [0, -0.22, 0], gold, 7);
    shop.drum(g, 0.022, 0.022, 1.02, [0, -0.52, 0.04], '#4a3428', 6);
    shop.slab(g, [0.2, 0.2, 0.36], [0, 0.56, 0.04], '#8d9098');
    for (const z of [-0.13, 0.21]) shop.slab(g, [0.23, 0.23, 0.06], [0, 0.56, z], bright);
    shop.crest(g, 0.105, 0.56, 0.04, 0.14, radiance, 0.02).rotation.y = Math.PI / 2;
    shop.crest(g, -0.105, 0.56, 0.04, 0.14, radiance, 0.02).rotation.y = -Math.PI / 2;
  });
  const spirit = baked((g) => {
    shop.slab(g, [0.14, 0.034, 0.05], [0, 0.885, 0.122], gaze).castShadow = false;
    shop.slab(g, [0.03, 0.1, 0.05], [0, 0.82, 0.12], gaze).castShadow = false;
    const ring = part(g, new THREE.TorusGeometry(0.25, 0.014, 5, 26), radiance, 0, 0.98, -0.12);
    ring.castShadow = false;
    for (let k = 0; k < 9; k++) {
      const a = (k - 4) * 0.42, ray = part(g, cone(0.018, k % 2 ? 0.12 : 0.2, 4), radiance, Math.sin(a) * 0.26, 0.98 + Math.cos(a) * 0.26, -0.12);
      ray.rotation.z = -a;
      ray.castShadow = false;
    }
  });

  const copies = new Set<Three.BufferGeometry>();
  for (const g of [trunk, leg, mantle, maul, spirit]) g.traverse((o) => {
    if ((o as Three.Mesh).isMesh) copies.add((o as Three.Mesh).geometry);
    o.userData.baked = false;
  });
  for (const geometry of copies) shop.kit.own(geometry);

  return {
    radiance,
    gaze,
    gild(night) {
      gold.emissiveIntensity = 0.3 + night * 0.75;
      bright.emissiveIntensity = 0.3 + night * 0.95;
    },
    suit() {
      const root = new THREE.Group(), body = new THREE.Group(), cape = mantle.clone(), arm = maul.clone(), left = leg.clone(), right = leg.clone(), soul = spirit.clone();
      cape.position.set(0, 0.7, -0.16);
      arm.position.set(0.32, 0.56, 0.05);
      left.position.set(0.085, 0.34, 0);
      right.position.set(-0.085, 0.34, 0);
      soul.visible = false;
      body.add(trunk.clone(), cape, arm, soul);
      root.add(body, left, right);
      return { root, body, cape, arm, legs: [left, right], soul };
    },
  };
}
