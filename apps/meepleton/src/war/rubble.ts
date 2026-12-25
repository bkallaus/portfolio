import type * as Three from 'three';
import type { Building, Clan, Point, Realm } from '../realm.ts';
import type { Fabric } from '../clans/ruin.ts';

export type Heap = Point & {
  clan: Clan;
  size: number;
  cost: { wood: number; stone: number };
  i0: number;
  j0: number;
  age: number;
  taken: boolean;
  left: number;
  smoke: number;
  parts: { crowd: 'chunk' | 'beam' | 'scorch'; slot: number }[];
};

export type Rubble = {
  readonly heaps: readonly Heap[];
  spill(b: Building, fabric: Fabric): Heap;
  clear(heap: Heap): void;
  shrink(heap: Heap, left: number): void;
};

const MOST = { chunk: 900, beam: 420, scorch: 90 };
const STONES = ['#8d8780', '#a39c92', '#6f6a66', '#57504c'];
const CHARCOAL = ['#2c2523', '#3a2f2a', '#4d3a2e', '#1f1a19'];

export function createRubble(realm: Realm): Rubble {
  const { THREE, scene } = realm;
  const heaps: Heap[] = [];
  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const lean = new THREE.Euler();
  const girth = new THREE.Vector3();
  const tone = new THREE.Color();
  const nowhere = new THREE.Matrix4().makeScale(0, 0, 0);

  const soot = (() => {
    const size = 64;
    const ink = new Uint8Array(size * size * 4);
    for (let k = 0; k < size * size; k++) {
      const i = k % size;
      const j = Math.floor(k / size);
      const far = Math.hypot(i - 31.5, j - 31.5) / 32 + Math.sin(i * 0.5) * 0.05 + Math.sin(j * 0.43 + i * 0.2) * 0.06;
      ink.set([255, 255, 255, Math.round(255 * Math.min(0.78, Math.max(0, (1 - far) * 1.9)))], k * 4);
    }
    const texture = new THREE.DataTexture(ink, size, size, THREE.RGBAFormat);
    texture.magFilter = texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  })();

  const crowd = (geometry: Three.BufferGeometry, material: Three.Material, most: number) => {
    const mesh = new THREE.InstancedMesh(geometry, material, most);
    mesh.frustumCulled = false;
    for (let k = 0; k < most; k++) {
      mesh.setMatrixAt(k, nowhere);
      mesh.setColorAt(k, tone.set('#ffffff'));
    }
    scene.add(mesh);
    return { mesh, free: Array.from({ length: most }, (_, k) => most - 1 - k) };
  };
  const crowds = {
    chunk: crowd(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true } as Three.MeshLambertMaterialParameters), MOST.chunk),
    beam: crowd(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), MOST.beam),
    scorch: crowd(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soot, transparent: true, depthWrite: false }), MOST.scorch),
  };
  crowds.chunk.mesh.castShadow = crowds.beam.mesh.castShadow = true;
  crowds.chunk.mesh.receiveShadow = crowds.beam.mesh.receiveShadow = true;

  function lay(heap: Heap, kind: keyof typeof crowds, paint: string): void {
    const { mesh, free } = crowds[kind];
    const slot = free.pop();
    if (slot === undefined) return;
    turn.setFromEuler(lean);
    mesh.setMatrixAt(slot, matrix.compose(spot, turn, girth));
    mesh.setColorAt(slot, tone.set(paint));
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    heap.parts.push({ crowd: kind, slot });
  }

  function drop(heap: Heap, count: number): void {
    for (; count > 0 && heap.parts.length; count--) {
      const { crowd: kind, slot } = heap.parts.pop();
      crowds[kind].mesh.setMatrixAt(slot, nowhere);
      crowds[kind].mesh.instanceMatrix.needsUpdate = true;
      crowds[kind].free.push(slot);
    }
  }

  return {
    heaps,
    spill(b, fabric) {
      const { rr, ri, pick } = realm;
      const heap: Heap = { x: b.cx, z: b.cz, clan: b.clan, size: b.size, cost: b.T.cost, i0: b.i0, j0: b.j0, age: 0, taken: false, left: 1, smoke: 14, parts: [] };
      const reach = b.size * 0.42;
      lean.set(0, rr(0, 6), 0);
      spot.set(b.cx, 0.026 + (heaps.length % 7) * 0.0012, b.cz);
      girth.set(b.size * 1.7, 1, b.size * 1.7);
      lay(heap, 'scorch', '#1c1614');
      const stones = Math.round((fabric === 'stone' ? 15 : 7) * (b.size === 2 ? 2 : 1));
      for (let k = 0; k < stones; k++) {
        const out = Math.sqrt(realm.rnd()) * reach;
        const a = rr(0, 6.28);
        const size = rr(0.05, 0.13) * (1.2 - out / reach * 0.4);
        spot.set(b.cx + Math.cos(a) * out, size * 0.4 + (1 - out / reach) * rr(0, 0.1), b.cz + Math.sin(a) * out);
        lean.set(rr(0, 3), rr(0, 3), rr(0, 3));
        girth.set(size * rr(0.8, 1.3), size * rr(0.6, 1), size);
        lay(heap, 'chunk', pick(fabric === 'stone' ? STONES : k % 3 ? CHARCOAL : STONES));
      }
      const beams = fabric === 'stone' ? 3 : ri(6, 8) * (b.size === 2 ? 1.6 : 1);
      for (let k = 0; k < beams; k++) {
        const out = rr(0, reach * 0.8);
        const a = rr(0, 6.28);
        const long = rr(0.28, 0.6) * (b.size === 2 ? 1.25 : 1);
        const standing = realm.chance(0.3);
        spot.set(b.cx + Math.cos(a) * out, standing ? long * 0.32 : rr(0.05, 0.14), b.cz + Math.sin(a) * out);
        lean.set(standing ? rr(-0.35, 0.35) : 0, rr(0, 6.28), standing ? Math.PI / 2 + rr(-0.35, 0.35) : rr(-0.25, 0.25));
        girth.set(long, rr(0.045, 0.07), rr(0.045, 0.07));
        lay(heap, 'beam', pick(CHARCOAL));
      }
      heaps.push(heap);
      return heap;
    },
    shrink(heap, left) {
      const keep = Math.ceil(left * (heap.parts.length / Math.max(0.01, heap.left)));
      heap.left = left;
      drop(heap, heap.parts.length - Math.max(1, keep));
    },
    clear(heap) {
      drop(heap, heap.parts.length);
      const at = heaps.indexOf(heap);
      if (at >= 0) heaps.splice(at, 1);
    },
  };
}
