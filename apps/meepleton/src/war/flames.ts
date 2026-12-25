import type * as Three from 'three';
import type { Realm } from '../realm.ts';

export type Flames = {
  begin(now: number): void;
  lick(x: number, y: number, z: number, size: number, phase: number): void;
  shine(x: number, y: number, z: number, size: number, power: number): void;
  pool(x: number, z: number, size: number, power: number): void;
  end(): void;
};

const TONGUES = 420;
const GLOWS = 110;
const POOLS = 70;
const OUTER: readonly [number, number][] = [[0, 0], [0.2, 0.06], [0.27, 0.24], [0.2, 0.46], [0.1, 0.62], [0.13, 0.8], [0, 1], [-0.09, 0.74], [-0.2, 0.56], [-0.27, 0.3], [-0.2, 0.07]];

export function createFlames(realm: Realm): Flames {
  const { THREE, scene, camera } = realm;
  const spot = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const girth = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const tone = new THREE.Color();
  const upright = new THREE.Quaternion();
  const flat = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const sway = new THREE.Quaternion();
  const along = new THREE.Vector3(0, 0, 1);
  let time = 0;

  const tongue = (() => {
    const layers: [number, number, string][] = [[1, 0, '#c8411f'], [0.74, 0.012, '#ef8a2e'], [0.44, 0.024, '#ffe08a']];
    const spots: number[] = [];
    const paints: number[] = [];
    for (const [scale, front, paint] of layers) {
      tone.set(paint);
      for (let k = 1; k < OUTER.length - 1; k++)
        for (const [x, y] of [OUTER[0], OUTER[k], OUTER[k + 1]]) {
          spots.push(x * scale, y * scale * (0.9 + scale * 0.1), front);
          paints.push(tone.r, tone.g, tone.b);
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(paints, 3));
    return geometry;
  })();

  const halo = (() => {
    const size = 48;
    const light = new Uint8Array(size * size * 4);
    for (let k = 0; k < size * size; k++) {
      const far = Math.hypot((k % size) - (size - 1) / 2, Math.floor(k / size) - (size - 1) / 2) / (size / 2);
      light.fill(Math.round(255 * Math.max(0, 1 - far) ** 2.1), k * 4, k * 4 + 4);
    }
    const texture = new THREE.DataTexture(light, size, size, THREE.RGBAFormat);
    texture.magFilter = texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  })();

  const crowd = (geometry: Three.BufferGeometry, material: Three.Material, most: number, order: number) => {
    const mesh = new THREE.InstancedMesh(geometry, material, most);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    mesh.count = 0;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
  };
  const additive = () => new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const tongues = crowd(tongue, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), TONGUES, 0);
  const glows = crowd(new THREE.PlaneGeometry(1, 1), additive(), GLOWS, 6);
  const pools = crowd(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), additive(), POOLS, 2);
  const dark = new THREE.Color(0, 0, 0);
  for (const mesh of [glows, pools]) {
    mesh.count = mesh.instanceMatrix.count;
    for (let k = 0; k < mesh.count; k++) mesh.setColorAt(k, dark);
    mesh.count = 0;
  }

  return {
    begin(now) {
      time = realm.reduced ? 0 : now / 1000;
      tongues.count = glows.count = pools.count = 0;
      upright.setFromAxisAngle(up, realm.az);
    },
    lick(x, y, z, size, phase) {
      if (tongues.count >= TONGUES) return;
      const beat = Math.sin(time * 9.3 + phase * 7.1) * 0.5 + Math.sin(time * 15.7 + phase * 3.3) * 0.3;
      sway.setFromAxisAngle(along, Math.sin(time * 5.1 + phase * 4.7) * 0.2);
      matrix.compose(spot.set(x, y, z), turn.copy(upright).multiply(sway), girth.set(size * (1 - beat * 0.16), size * (1.15 + beat * 0.32), size));
      tongues.setMatrixAt(tongues.count++, matrix);
    },
    shine(x, y, z, size, power) {
      if (glows.count >= GLOWS || power <= 0.01) return;
      const flicker = 1 + Math.sin(time * 11 + x * 3 + z * 5) * 0.08;
      matrix.compose(spot.set(x, y, z), camera.quaternion, girth.setScalar(size * flicker));
      glows.setColorAt(glows.count, tone.set('#ff9442').multiplyScalar(power));
      glows.setMatrixAt(glows.count++, matrix);
    },
    pool(x, z, size, power) {
      if (pools.count >= POOLS || power <= 0.01) return;
      const flicker = 1 + Math.sin(time * 8.3 + x * 5 + z * 2) * 0.06;
      matrix.compose(spot.set(x, 0.03, z), flat, girth.set(size * flicker, 1, size * flicker));
      pools.setColorAt(pools.count, tone.set('#f08a3a').multiplyScalar(power));
      pools.setMatrixAt(pools.count++, matrix);
    },
    end() {
      for (const mesh of [tongues, glows, pools]) {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
      }
      glows.instanceColor.needsUpdate = pools.instanceColor.needsUpdate = true;
    },
  };
}
