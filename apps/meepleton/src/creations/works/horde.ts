import type * as Three from 'three';
import { crowd } from '../../beasts/kit.ts';
import { TIMBER, type Workshop } from '../craft.ts';

export type Stride = { x: number; y: number; z: number; face: number; size: number; lean: number; tilt: number; squash: number; step: number; chop: number; rank: number };
export type Horde = { place(k: number, warrior: Stride): void; hide(k: number): void; flush(): void; glimmer(night: number, now: number): void };

const BONE = '#d8ceb2', AGED = '#b3a582', HOLLOW = '#201c22', RUST = '#7c4a34', IRON = '#5c5a62';
export const RANKS = 3;

export function musterHorde(shop: Workshop, most: number): Horde {
  const { realm, kit, livery } = shop, { THREE, part } = realm, eyes = shop.light('#6dff7a'), marrow = shop.lamp('#ffffff', '#3f8a4c', 0.1);
  marrow.vertexColors = true;
  const cone = (r: number, h: number, sides = 5) => new THREE.ConeGeometry(r, h, sides).translate(0, h / 2, 0);
  const cast = (build: (g: Three.Group) => void, count: number): Three.InstancedMesh[] => {
    const g = new THREE.Group(), meshes: Three.InstancedMesh[] = [];
    build(g);
    realm.bake(g);
    for (const child of g.children as Three.Mesh[]) {
      const many = kit.show(crowd(kit, realm, child.geometry, (child.material as Three.MeshToonMaterial).vertexColors ? marrow : (child.material as Three.Material), count));
      many.castShadow = child.castShadow;
      meshes.push(many);
    }
    return meshes;
  };
  const skull = (g: Three.Group) => {
    part(g, new THREE.SphereGeometry(0.125, 9, 7).scale(1, 0.98, 1.05), BONE, 0, 0.72, 0.03);
    shop.slab(g, [0.14, 0.07, 0.1], [0, 0.61, 0.075], AGED);
    for (const x of [-0.045, 0, 0.045]) shop.slab(g, [0.014, 0.04, 0.012], [x, 0.625, 0.13], HOLLOW);
    for (const s of [-1, 1]) shop.slab(g, [0.062, 0.062, 0.03], [s * 0.05, 0.715, 0.142], HOLLOW);
  };
  const ribs = (g: Three.Group) => {
    shop.drum(g, 0.026, 0.03, 0.34, [0, 0.27, -0.02], AGED, 5);
    for (let k = 0; k < 4; k++) {
      const hoop = part(g, new THREE.TorusGeometry(0.115 - Math.abs(k - 1.6) * 0.012, 0.018, 4, 9), k % 2 ? BONE : AGED, 0, 0.37 + k * 0.055, 0.012);
      hoop.rotation.x = Math.PI / 2 - 0.12;
      hoop.scale.y = 0.78;
    }
    shop.slab(g, [0.17, 0.06, 0.11], [0, 0.29, 0], BONE);
    shop.slab(g, [0.34, 0.04, 0.05], [0, 0.57, 0], AGED);
    for (const s of [-1, 1]) shop.beam(g, [s * 0.17, 0.57, 0], [s * 0.2, 0.36, 0.09], 0.032, BONE);
  };
  const cape = (g: Three.Group, color: string, long: number) => {
    const rag = new THREE.Shape([[-0.13, 0], [0.13, 0], [0.18, -long], [0.1, -long * 0.8], [0.05, -long * 1.06], [-0.01, -long * 0.78], [-0.08, -long], [-0.12, -long * 0.74], [-0.17, -long * 0.94]].map(([x, y]) => new THREE.Vector2(x, y)));
    const cloth = part(g, new THREE.ExtrudeGeometry(rag, { depth: 0.014, bevelEnabled: false }), color, 0, 0.57, -0.075);
    cloth.rotation.x = 0.3;
  };
  const RANK: ((g: Three.Group) => void)[] = [
    (g) => {
      part(g, new THREE.SphereGeometry(0.135, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), RUST, 0, 0.745, 0.02);
      for (const s of [-1, 1]) shop.tusk(g, [[s * 0.12, 0.79, 0.02], [s * 0.2, 0.83, 0.02], [s * 0.23, 0.93, 0.05]], 0.03, AGED);
      cape(g, '#4b4037', 0.34);
    },
    (g) => {
      shop.drum(g, 0.17, 0.19, 0.022, [0, 0.79, 0.02], IRON, 9);
      part(g, new THREE.SphereGeometry(0.115, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), IRON, 0, 0.795, 0.02);
      const guard = shop.drum(g, 0.15, 0.15, 0.03, [-0.22, 0.42, 0.13], TIMBER[0], 9);
      guard.rotation.set(Math.PI / 2, 0, 0.3);
      part(g, new THREE.SphereGeometry(0.045, 6, 5), IRON, -0.22, 0.42, 0.17);
    },
    (g) => {
      part(g, new THREE.SphereGeometry(0.14, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), IRON, 0, 0.745, 0.02);
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 0.55;
        part(g, cone(0.024, 0.15), livery.metal, Math.sin(a) * 0.125, 0.78, 0.02 + Math.cos(a) * 0.125);
      }
      for (const s of [-1, 1]) shop.tusk(g, [[s * 0.12, 0.8, 0], [s * 0.26, 0.86, 0], [s * 0.3, 1.05, 0.04]], 0.04, BONE);
      cape(g, livery.primary, 0.46);
      shop.beam(g, [0, 0.25, -0.13], [0, 1.6, -0.17], 0.03, TIMBER[2]);
      shop.beam(g, [-0.22, 1.52, -0.165], [0.22, 1.52, -0.165], 0.026, TIMBER[2]);
      const flag = new THREE.Shape([[-0.2, 0], [0.2, 0], [0.2, -0.36], [0.1, -0.28], [0.03, -0.46], [-0.05, -0.3], [-0.12, -0.42], [-0.2, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)));
      part(g, new THREE.ExtrudeGeometry(flag, { depth: 0.014, bevelEnabled: false }), livery.primary, 0, 1.51, -0.16);
      shop.crest(g, 0, 1.36, -0.14, 0.2, livery.secondary, 0.014);
    },
  ];
  const trunks = RANK.map((dress) => cast((g) => {
    ribs(g);
    skull(g);
    dress(g);
  }, most));
  const arms = cast((g) => {
    shop.beam(g, [0, 0, 0], [0.02, -0.17, 0.08], 0.034, BONE);
    shop.beam(g, [0.02, -0.17, 0.08], [0, -0.13, 0.24], 0.03, AGED);
    const blade = new THREE.Shape([[-0.025, 0], [0.03, 0], [0.05, 0.12], [0.03, 0.15], [0.065, 0.25], [0.04, 0.29], [0.02, 0.46], [-0.03, 0.34], [-0.02, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)));
    part(g, new THREE.ExtrudeGeometry(blade, { depth: 0.02, bevelEnabled: false }), '#8b8f96', 0, -0.08, 0.24).rotation.y = -1.3;
    shop.slab(g, [0.04, 0.03, 0.12], [0, -0.09, 0.24], RUST);
  }, most);
  const legs = cast((g) => {
    shop.beam(g, [0, 0, 0], [0, -0.14, 0.035], 0.036, BONE);
    shop.beam(g, [0, -0.14, 0.035], [0, -0.27, 0], 0.03, AGED);
    shop.slab(g, [0.05, 0.03, 0.12], [0, -0.275, 0.03], BONE);
  }, most * 2);
  const stares = cast((g) => {
    for (const s of [-1, 1]) part(g, new THREE.OctahedronGeometry(0.034, 0), eyes, s * 0.05, 0.715, 0.155).castShadow = false;
  }, most);

  const stand = new THREE.Matrix4(), limb = new THREE.Matrix4(), joint = new THREE.Matrix4(), gone = new THREE.Matrix4().makeScale(0, 0, 0), turn = new THREE.Quaternion(), pivot = new THREE.Quaternion(), angles = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3(), size = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const put = (meshes: Three.InstancedMesh[], k: number, matrix: Three.Matrix4) => {
    for (const mesh of meshes) mesh.setMatrixAt(k, matrix);
  };
  const hang = (meshes: Three.InstancedMesh[], k: number, x: number, y: number, z: number, swing: number, out: number) => {
    joint.compose(at.set(x, y, z), pivot.setFromEuler(angles.set(swing, 0, out)), one);
    put(meshes, k, limb.multiplyMatrices(stand, joint));
  };
  const all = [...trunks.flat(), ...arms, ...legs, ...stares];

  return {
    glimmer(night, now) {
      marrow.emissiveIntensity = 0.08 + night * (0.5 + 0.08 * Math.sin(now / 420));
      eyes.color.setRGB(0.32 + 0.1 * Math.sin(now / 160), 1, 0.42);
    },
    place(k, w) {
      turn.setFromEuler(angles.set(w.lean, w.face, w.tilt));
      stand.compose(at.set(w.x, w.y, w.z), turn, size.set(w.size * (1 + (1 - w.squash) * 0.5), w.size * w.squash, w.size * (1 + (1 - w.squash) * 0.5)));
      trunks.forEach((meshes, rank) => { put(meshes, k, rank === w.rank ? stand : gone); });
      put(stares, k, w.squash > 0.7 ? stand : gone);
      hang(arms, k, 0.19, 0.55, 0.02, -w.chop * 2.4 + 0.2 - w.step * 0.35, -0.12);
      hang(legs, k * 2, 0.06, 0.29, 0, w.step * 0.85, 0);
      hang(legs, k * 2 + 1, -0.06, 0.29, 0, -w.step * 0.85, 0);
    },
    hide(k) {
      for (const meshes of trunks) put(meshes, k, gone);
      put(arms, k, gone);
      put(stares, k, gone);
      put(legs, k * 2, gone);
      put(legs, k * 2 + 1, gone);
    },
    flush() {
      for (const mesh of all) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
