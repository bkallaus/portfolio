import type { Realm } from '../realm.ts';

export type Puff = { size: number; swell: number; rise: number; life: number; drift?: number; tint: string; thick?: number };
export type Puffs = { blow(x: number, y: number, z: number, puff: Puff): void; update(dt: number): void };

const MOST = 260;

type Cloud = { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; size: number; swell: number; spin: number; thick: number };

export const SMOKE: Puff = { size: 0.17, swell: 2.7, rise: 1.05, life: 2.5, tint: '#5b5451', thick: 0.8 };
export const DUST: Puff = { size: 0.22, swell: 2.1, rise: 0.32, life: 1.3, drift: 1.1, tint: '#c2b196', thick: 0.8 };

export function createPuffs(realm: Realm): Puffs {
  const { THREE, scene } = realm;
  const clouds: Cloud[] = Array.from({ length: MOST }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 1, life: 0, size: 0, swell: 0, spin: 0, thick: 0 }));
  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const girth = new THREE.Vector3();
  const axis = new THREE.Vector3(0.3, 1, 0.2).normalize();
  const tone = new THREE.Color();
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.4, depthWrite: false }), MOST);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  matrix.makeScale(0, 0, 0);
  for (let k = 0; k < MOST; k++) {
    mesh.setMatrixAt(k, matrix);
    mesh.setColorAt(k, tone.set('#ffffff'));
  }
  mesh.visible = false;
  scene.add(mesh);
  let next = 0;
  let alive = 0;

  return {
    blow(x, y, z, { size, swell, rise, life, drift = 0.14, tint, thick = 1 }) {
      const cloud = clouds[next];
      cloud.x = x;
      cloud.y = y;
      cloud.z = z;
      cloud.vx = (Math.random() - 0.5) * 2 * drift + 0.12;
      cloud.vz = (Math.random() - 0.5) * 2 * drift + 0.07;
      cloud.vy = rise * (0.7 + Math.random() * 0.6);
      cloud.age = 0;
      cloud.life = life * (0.75 + Math.random() * 0.5);
      cloud.size = size * (0.7 + Math.random() * 0.6);
      cloud.swell = swell;
      cloud.spin = (Math.random() - 0.5) * 2;
      cloud.thick = thick;
      tone.set(tint).multiplyScalar((0.88 + Math.random() * 0.24) * (1 - realm.nightF * 0.35));
      mesh.setColorAt(next, tone);
      mesh.instanceColor.needsUpdate = true;
      next = (next + 1) % MOST;
      alive = Math.max(alive, 1);
    },
    update(dt) {
      if (!alive) return;
      alive = 0;
      const slow = Math.exp(-dt * 1.3);
      for (let k = 0; k < MOST; k++) {
        const cloud = clouds[k];
        if (cloud.life <= 0) continue;
        cloud.age += dt;
        const share = cloud.age / cloud.life;
        if (share >= 1) {
          cloud.life = 0;
          matrix.makeScale(0, 0, 0);
          mesh.setMatrixAt(k, matrix);
          continue;
        }
        alive++;
        cloud.vx = cloud.vx * slow + 0.1 * (1 - slow);
        cloud.vz *= slow;
        cloud.x += cloud.vx * dt;
        cloud.y += cloud.vy * dt;
        cloud.z += cloud.vz * dt;
        const swelling = 1 + (cloud.swell - 1) * Math.sqrt(share);
        const fading = share < 0.12 ? share / 0.12 : share > 0.55 ? 1 - ((share - 0.55) / 0.45) ** 1.4 : 1;
        const size = cloud.size * swelling * fading;
        matrix.compose(spot.set(cloud.x, cloud.y, cloud.z), turn.setFromAxisAngle(axis, cloud.spin * cloud.age), girth.set(size, size * cloud.thick, size));
        mesh.setMatrixAt(k, matrix);
      }
      mesh.visible = alive > 0;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
