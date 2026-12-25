import type { Point, Realm } from '../realm.ts';
import type { Fighter } from './fighter.ts';
import type { Flames } from './flames.ts';

export type Shot = { by: Fighter; at: Fighter | null; from: Point & { y: number }; to: Point & { y: number }; ablaze: boolean };
export type Arrows = { loose(shot: Shot): void; sim(dt: number): void; update(now: number): void; readonly flying: number };

type Arrow = { live: boolean; shot: Shot | null; t: number; span: number; arc: number; stuck: number; x: number; y: number; z: number; pitch: number; yaw: number };

const MOST = 200;
const SPEED = 8.5;
const LINGER = 7;

export function createArrows(realm: Realm, flames: Flames, onHit: (shot: Shot, struck: Fighter | null) => boolean): Arrows {
  const { THREE, scene } = realm;
  const quiver: Arrow[] = Array.from({ length: MOST }, () => ({ live: false, shot: null, t: 0, span: 1, arc: 0, stuck: 0, x: 0, y: 0, z: 0, pitch: 0, yaw: 0 }));
  const shaft = (() => {
    const g = new THREE.Group();
    const body = new THREE.CylinderGeometry(0.009, 0.009, 0.36, 4);
    body.rotateX(Math.PI / 2);
    realm.part(g, body, '#8d6a48');
    const tip = new THREE.ConeGeometry(0.022, 0.07, 4);
    tip.rotateX(Math.PI / 2);
    realm.part(g, tip, '#c3c8cb', 0, 0, 0.2);
    realm.part(g, new THREE.BoxGeometry(0.045, 0.006, 0.08), '#f1ead9', 0, 0, -0.15);
    realm.part(g, new THREE.BoxGeometry(0.006, 0.045, 0.08), '#f1ead9', 0, 0, -0.15);
    realm.bake(g);
    return g.children[0] as import('three').Mesh;
  })();
  const mesh = new THREE.InstancedMesh(shaft.geometry, (shaft.material as import("three").Material).clone(), MOST);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.visible = false;
  scene.add(mesh);
  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const lean = new THREE.Euler(0, 0, 0, 'YXZ');
  const turn = new THREE.Quaternion();
  const girth = new THREE.Vector3(1, 1, 1);
  let next = 0;
  let live = 0;

  function fly(arrow: Arrow, dt: number): void {
    const { shot } = arrow;
    const { from, to } = shot;
    const before = arrow.y;
    arrow.t += dt / arrow.span;
    const t = Math.min(1, arrow.t);
    arrow.x = from.x + (to.x - from.x) * t;
    arrow.z = from.z + (to.z - from.z) * t;
    arrow.y = from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * arrow.arc;
    const flat = Math.hypot(to.x - from.x, to.z - from.z) / arrow.span;
    arrow.pitch = -Math.atan2((arrow.y - before) / Math.max(1e-4, dt), flat);
    if (arrow.t < 1) return;
    const quarry = shot.at;
    const near = quarry?.alive && Math.hypot(quarry.x - to.x, quarry.z - to.z) < 0.6 ? quarry : null;
    if (onHit(shot, near)) {
      arrow.live = false;
      return;
    }
    arrow.stuck = LINGER;
    arrow.pitch = 0.9;
    arrow.y = Math.max(0.1, arrow.y - 0.02);
  }

  return {
    get flying() {
      return live;
    },
    loose(shot) {
      const arrow = quiver[next];
      next = (next + 1) % MOST;
      const gap = Math.hypot(shot.to.x - shot.from.x, shot.to.z - shot.from.z);
      Object.assign(arrow, { live: true, shot, t: 0, span: Math.max(0.18, gap / SPEED), arc: 0.18 + gap * 0.13, stuck: 0, x: shot.from.x, y: shot.from.y, z: shot.from.z, pitch: -0.4, yaw: Math.atan2(shot.to.x - shot.from.x, shot.to.z - shot.from.z) });
      live++;
    },
    sim(dt) {
      if (!live) return;
      live = 0;
      for (const arrow of quiver) {
        if (!arrow.live) continue;
        if (arrow.stuck > 0) {
          arrow.stuck -= dt;
          if (arrow.stuck <= 0) arrow.live = false;
        } else fly(arrow, dt);
        if (arrow.live) live++;
      }
    },
    update(now) {
      let count = 0;
      if (live)
        for (const arrow of quiver) {
          if (!arrow.live) continue;
          lean.set(arrow.pitch, arrow.yaw, 0);
          mesh.setMatrixAt(count++, matrix.compose(spot.set(arrow.x, arrow.y, arrow.z), turn.setFromEuler(lean), girth));
          if (arrow.shot.ablaze && arrow.stuck <= 0) flames.lick(arrow.x, arrow.y, arrow.z, 0.2, now % 7);
        }
      mesh.count = count;
      mesh.visible = count > 0;
      if (count) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
