import type * as Three from 'three';
import type { Realm } from '../realm.ts';

export type ChampionRig = { root: Three.Group; body: Three.Group; cape: Three.Group; hammer: Three.Group };
export type ChampionForge = { forge(): ChampionRig; column: Three.BufferGeometry };

const GOLD = '#e2a830', BRIGHT = '#ffd968', BRONZE = '#a8692a', BLUE = '#2c4fae', DEEP = '#1d2f74';
export const CHAMPION_SCALE = 1.35;

const forges = new WeakMap<Realm, ChampionForge>();

export function championForge(realm: Realm): ChampionForge {
  let forge = forges.get(realm);
  if (!forge) {
    forge = lightForge(realm);
    forges.set(realm, forge);
  }
  return forge;
}

function lightForge(realm: Realm): ChampionForge {
  const { THREE, part, boxG, cylG } = realm;
  const radiance = realm.glow('#ffe9a8', '#ffc94a', 0.55), eyefire = new THREE.MeshBasicMaterial({ color: '#2fc4ff' }), starfire = new THREE.MeshBasicMaterial({ color: '#fff6cf' });
  const cut = (points: readonly [number, number][], depth: number) => {
    const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  };
  const star = (reach: number, waist: number) =>
    cut(Array.from({ length: 8 }, (_, k): [number, number] => {
      const a = (k * Math.PI) / 4, r = k % 2 ? waist : reach;
      return [Math.sin(a) * r * (k % 4 ? 0.8 : 1), Math.cos(a) * r];
    }), 0.016);
  const shieldFace: [number, number][] = [[-0.14, 0.13], [0, 0.17], [0.14, 0.13], [0.14, -0.03], [0.08, -0.13], [0, -0.19], [-0.08, -0.13], [-0.14, -0.03]];
  const shieldGeo = cut(shieldFace, 0.03), shieldRim = cut(shieldFace.map(([x, y]): [number, number] => [x * 1.2, y * 1.17]), 0.022);
  const starGeo = star(0.095, 0.03), featherGeo = cut([[0, -0.012], [0.12, 0.016], [0.1, 0.034], [0, 0.016]], 0.016);
  const domeGeo = new THREE.SphereGeometry(0.145, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), headGeo = new THREE.SphereGeometry(0.14, 10, 8), gemGeo = new THREE.OctahedronGeometry(0.034, 0);
  const haloGeo = new THREE.TorusGeometry(0.2, 0.017, 4, 18, Math.PI * 1.3);
  const rayGeo = new THREE.ConeGeometry(0.02, 0.13, 4);
  rayGeo.translate(0, 0.065, 0);
  const cloth = cut([[-0.14, 0], [0.14, 0], [0.21, -0.32], [-0.21, -0.32]], 0.018), hem = cut([[-0.206, -0.29], [0.206, -0.29], [0.215, -0.335], [-0.215, -0.335]], 0.028);

  const baked = (build: (g: Three.Group) => void): Three.Group => {
    const g = new THREE.Group();
    build(g);
    realm.bake(g);
    return g;
  };
  const device = (g: Three.Object3D, y: number, z: number, size: number) => {
    const mark = new THREE.Group();
    mark.position.set(0, y, z);
    mark.scale.set(size, size, 1);
    g.add(mark);
    part(mark, starGeo, starfire, -0.028, 0.015, 0);
    for (let k = 0; k < 3; k++) part(mark, featherGeo, BRIGHT, 0, -0.03 - k * 0.034, 0).scale.set(1 - k * 0.22, 1, 1);
  };

  const armour = baked((g) => {
    part(g, realm.meepleGeo, GOLD, 0, 0, 0, 0.024);
    for (const side of [-1, 1]) {
      part(g, boxG(0.13, 0.1, 0.2), BRONZE, side * 0.125, 0.005, 0, 0.012);
      part(g, boxG(0.1, 0.03, 0.21), BRIGHT, side * 0.115, 0.095, 0);
    }
    part(g, boxG(0.13, 0.17, 0.21), BLUE, 0, 0.03, 0, 0.01);
    part(g, boxG(0.134, 0.026, 0.214), BRIGHT, 0, 0.03, 0);
    part(g, cylG(0.15, 0.115, 0.14, 8), GOLD, 0, 0.205, 0, 0.014).scale.z = 0.82;
    part(g, boxG(0.25, 0.034, 0.2), BRONZE, 0, 0.192, 0);
    part(g, gemGeo, eyefire, 0, 0.285, 0.128);
    part(g, cylG(0.1, 0.135, 0.05, 8), BRIGHT, 0, 0.335, 0, 0.01).scale.z = 0.85;
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Group();
      pauldron.position.set(side * 0.21, 0.27, 0);
      pauldron.rotation.z = -side * 0.3;
      g.add(pauldron);
      part(pauldron, domeGeo, GOLD, 0, 0, 0, 0.018).scale.set(0.78, 0.8, 0.86);
      part(pauldron, cylG(0.122, 0.122, 0.024, 10), BRIGHT, 0, -0.01, 0, 0.01);
    }
    part(g, headGeo, GOLD, 0, 0.485, -0.012, 0.02);
    part(g, headGeo, radiance, 0, 0.475, 0.038, 0.012).scale.set(0.76, 0.86, 0.82);
    part(g, boxG(0.026, 0.17, 0.02), BRIGHT, 0, 0.475, 0.146);
    for (const side of [-1, 1]) part(g, boxG(0.056, 0.032, 0.03), eyefire, side * 0.046, 0.478, 0.142).castShadow = false;
    part(g, haloGeo, radiance, 0, 0.52, -0.1, 0.012).rotation.z = -Math.PI * 0.15;
    for (let k = 0; k < 7; k++) {
      const a = (k - 3) * 0.52;
      part(g, rayGeo, radiance, Math.sin(a) * 0.2, 0.52 + Math.cos(a) * 0.2, -0.1, 0.01).rotation.z = -a;
    }
    const guard = new THREE.Group();
    guard.position.set(-0.27, 0.22, 0.13);
    guard.rotation.y = -0.4;
    g.add(guard);
    part(guard, shieldRim, BRIGHT, 0, 0, -0.008, 0.014);
    part(guard, shieldGeo, BLUE, 0, 0, 0.004);
    device(guard, 0.01, 0.026, 1);
  });

  const mantle = baked((g) => {
    part(g, cloth, DEEP, 0, 0, 0, 0.014);
    part(g, hem, BRIGHT, 0, 0, 0);
    const back = new THREE.Group();
    back.rotation.y = Math.PI;
    g.add(back);
    device(back, -0.15, 0.014, 1.15);
  });

  const maul = baked((g) => {
    part(g, cylG(0.018, 0.018, 0.74, 6), '#5a3420', 0, -0.24, 0, 0.01);
    for (const y of [-0.24, 0.3]) part(g, cylG(0.028, 0.028, 0.04, 6), BRIGHT, 0, y, 0);
    part(g, boxG(0.15, 0.15, 0.3), '#d5d9e8', 0, 0.36, 0, 0.018);
    for (const z of [-0.12, 0.12]) part(g, boxG(0.17, 0.17, 0.05), GOLD, 0, 0.35, z, 0.01);
    for (const side of [-1, 1]) part(g, gemGeo, eyefire, side * 0.078, 0.435, 0);
    part(g, boxG(0.075, 0.07, 0.075), GOLD, 0, -0.03, 0, 0.012);
    part(g, boxG(0.07, 0.065, 0.07), GOLD, 0, 0.09, 0, 0.012);
    part(g, boxG(0.06, 0.06, 0.13), BRONZE, 0.035, -0.02, -0.08, 0.01).rotation.y = -0.3;
  });

  const column = new THREE.CylinderGeometry(0.31, 0.31, 14, 10, 1, true);
  column.translate(0, 7, 0);
  const heights = column.attributes.position, fade = new Float32Array(heights.count * 3);
  for (let k = 0; k < heights.count; k++) fade.fill(heights.getY(k) > 1 ? 0.12 : 1, k * 3, k * 3 + 3);
  column.setAttribute('color', new THREE.BufferAttribute(fade, 3));

  return {
    forge() {
      const root = new THREE.Group(), body = new THREE.Group(), cape = mantle.clone(), hammer = maul.clone();
      cape.position.set(0, 0.36, -0.115);
      hammer.position.set(0.21, 0.26, 0.13);
      body.add(armour.clone(), cape, hammer);
      root.add(body);
      return { root, body, cape, hammer };
    },
    column,
  };
}
