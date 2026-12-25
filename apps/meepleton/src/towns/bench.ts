import type * as Three from 'three';
import type { Paint, Realm } from '../realm.ts';

export type Bench = ReturnType<typeof openBench>;

type Turn = { x?: number; y?: number; z?: number };

export function openBench(realm: Realm) {
  const { THREE, part, boxG, cylG } = realm;
  const cones = new Map<string, Three.BufferGeometry>();
  const balls = new Map<string, Three.BufferGeometry>();

  const kept = (store: Map<string, Three.BufferGeometry>, key: string, make: () => Three.BufferGeometry) => {
    let geometry = store.get(key);
    if (!geometry) {
      geometry = make();
      store.set(key, geometry);
    }
    return geometry;
  };
  const turned = (mesh: Three.Mesh, turn?: Turn) => {
    if (turn) mesh.rotation.set(turn.x ?? 0, turn.y ?? 0, turn.z ?? 0);
    return mesh;
  };

  return {
    realm,
    box: (to: Three.Object3D, paint: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0, turn?: Turn) => turned(part(to, boxG(w, h, d), paint, x, y, z), turn),
    drum: (to: Three.Object3D, paint: Paint, top: number, bottom: number, h: number, x = 0, y = 0, z = 0, sides = 10, turn?: Turn) => turned(part(to, cylG(top, bottom, h, sides), paint, x, y, z), turn),
    cone(to: Three.Object3D, paint: Paint, radius: number, h: number, x = 0, y = 0, z = 0, sides = 6, turn?: Turn) {
      const geometry = kept(cones, `${radius}:${h}:${sides}`, () => {
        const made = new THREE.ConeGeometry(radius, h, sides);
        made.translate(0, h / 2, 0);
        return made;
      });
      return turned(part(to, geometry, paint, x, y, z), turn);
    },
    ball(to: Three.Object3D, paint: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0) {
      const mesh = part(to, kept(balls, 'ball', () => new THREE.IcosahedronGeometry(0.5, 1)), paint, x, y, z);
      mesh.scale.set(w, h, d);
      return mesh;
    },
    rock(to: Three.Object3D, paint: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0, turn = 0) {
      const mesh = part(to, kept(balls, 'rock', () => new THREE.DodecahedronGeometry(0.5, 0)), paint, x, y, z);
      mesh.scale.set(w, h, d);
      mesh.rotation.set(turn, turn * 1.7, turn * 0.6);
      return mesh;
    },
    dome(to: Three.Object3D, paint: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0) {
      const mesh = part(to, kept(balls, 'dome', () => new THREE.SphereGeometry(0.5, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2)), paint, x, y, z);
      mesh.scale.set(w, h * 2, d);
      return mesh;
    },
    gem(to: Three.Object3D, paint: Paint, size: number, x = 0, y = 0, z = 0) {
      return part(to, kept(balls, `gem${size}`, () => new THREE.OctahedronGeometry(size, 0)), paint, x, y, z);
    },
    hoop(to: Three.Object3D, paint: Paint, radius: number, thick: number, x = 0, y = 0, z = 0, turn?: Turn, arc = Math.PI * 2) {
      return turned(part(to, kept(balls, `hoop${radius}:${thick}:${arc}`, () => new THREE.TorusGeometry(radius, thick, 5, 14, arc)), paint, x, y, z), turn);
    },
    group(to: Three.Object3D, x = 0, y = 0, z = 0, turn = 0) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = turn;
      to.add(g);
      return g;
    },
  };
}
