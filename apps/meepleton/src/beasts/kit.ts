import type * as Three from 'three';
import type { Realm } from '../realm.ts';

export type Kit = {
  own<T extends { dispose(): void }>(thing: T): T;
  show<T extends Three.Object3D>(thing: T): T;
  clear(): void;
};

export type Ring = { z: number; w: number; h: number; x?: number; y?: number };
export type Tint = [number, number, number];
type LoftStyle = { sides?: number; boxy?: number; grow?: number; paint?: (upness: number, ring: number) => Tint };

export function openKit(realm: Realm): Kit {
  const owned = new Set<{ dispose(): void }>(), shown = new Set<Three.Object3D>();
  return {
    own(thing) {
      owned.add(thing);
      return thing;
    },
    show(thing) {
      shown.add(thing);
      realm.scene.add(thing);
      return thing;
    },
    clear() {
      for (const root of shown) {
        root.traverse(o => {
          if (o.userData.baked) (o as Three.Mesh).geometry.dispose();
        });
        realm.scene.remove(root);
      }
      for (const thing of owned) thing.dispose();
      shown.clear();
      owned.clear();
    },
  };
}

export function tint(realm: Realm, color: string): Tint {
  const c = new realm.THREE.Color(color);
  return [c.r, c.g, c.b];
}

export function loft(realm: Realm, rings: readonly Ring[], style: LoftStyle = {}): Three.BufferGeometry {
  const { THREE } = realm, { sides = 8, boxy = 0.8, grow = 0, paint } = style;
  const ordered = rings[0].z <= rings[rings.length - 1].z ? rings : [...rings].reverse(), last = ordered.length - 1;
  const spots: number[] = [], colors: number[] = [];
  const soften = (v: number) => Math.sign(v) * Math.abs(v) ** boxy;
  const corner = (r: number, s: number): Tint => {
    const ring = ordered[r], a = (s + 0.5) / sides * Math.PI * 2, stretch = r === 0 ? -grow : r === last ? grow : 0;
    return [(ring.x ?? 0) + soften(Math.cos(a)) * (ring.w + grow), (ring.y ?? 0) + soften(Math.sin(a)) * (ring.h + grow), ring.z + stretch];
  };
  const face = (shade: Tint | undefined, ...corners: Tint[]) => {
    for (const c of corners) {
      spots.push(...c);
      if (shade) colors.push(...shade);
    }
  };
  for (let r = 0; r < last; r++) for (let s = 0; s < sides; s++) {
    const a = corner(r, s), b = corner(r, s + 1), c = corner(r + 1, s + 1), d = corner(r + 1, s), shade = paint?.(Math.sin((s + 1) / sides * Math.PI * 2), r);
    face(shade, a, b, c, a, c, d);
  }
  for (const r of [0, last]) for (let s = 1; s < sides - 1; s++) {
    const near = corner(r, s), far = corner(r, s + 1), shade = paint?.(0, r);
    if (r === 0) face(shade, corner(r, 0), far, near);
    else face(shade, corner(r, 0), near, far);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  if (paint) geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function boulder(realm: Realm, w: number, h: number, d: number, seed: number, detail = 0): Three.BufferGeometry {
  const geo = new realm.THREE.IcosahedronGeometry(1, detail), at = geo.attributes.position;
  for (let k = 0; k < at.count; k++) {
    const x = at.getX(k), y = at.getY(k), z = at.getZ(k), key = Math.round(x * 50) * 7 + Math.round(y * 50) * 131 + Math.round(z * 50) * 1009;
    const rough = 0.88 + 0.2 * realm.hash(key & 1023, (key >> 5) & 1023, seed);
    at.setXYZ(k, Math.max(-0.86, Math.min(0.86, x * rough)) * w / 0.86, Math.max(-0.86, Math.min(0.86, y * rough)) * h / 0.86, Math.max(-0.86, Math.min(0.86, z * rough)) * d / 0.86);
  }
  geo.computeVertexNormals();
  return geo;
}

export const inkOf = (kit: Kit, realm: Realm): Three.MeshBasicMaterial => kit.own(new realm.THREE.MeshBasicMaterial({ color: '#1b1426', side: realm.THREE.BackSide }));

export function crowd(kit: Kit, realm: Realm, geo: Three.BufferGeometry, mat: Three.Material, count: number): Three.InstancedMesh {
  const { THREE } = realm, mesh = new THREE.InstancedMesh(kit.own(geo), mat, count), gone = new THREE.Matrix4().makeScale(0, 0, 0);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  for (let k = 0; k < count; k++) mesh.setMatrixAt(k, gone);
  return mesh;
}
