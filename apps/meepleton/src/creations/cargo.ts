import { crowd, type Kit } from '../beasts/kit.ts';
import type { Meeple, Realm } from '../realm.ts';

export type Cargo = { show(dragging: Iterable<Meeple>, bearing: Iterable<Meeple>, now: number): void };

const MOST = 6, TOW = 0.62;

export function openCargo(realm: Realm, kit: Kit): Cargo {
  const { THREE, boxG, cylG } = realm, at = new THREE.Matrix4(), spot = new THREE.Vector3(), turn = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), upright = new THREE.Vector3(0, 1, 0), tilt = new THREE.Quaternion(), along = new THREE.Vector3(1, 0, 0);
  const cord = (x: number) => boxG(0.018, 0.018, 0.5).clone().translate(x, 0.2, 0.44);
  const roller = (z: number) => cylG(0.035, 0.035, 0.42, 6).clone().translate(0, -0.21, 0).rotateZ(Math.PI / 2).translate(0, 0.035, z);
  const blocks = kit.show(crowd(kit, realm, realm.fuse([boxG(0.4, 0.3, 0.42).clone().translate(0, 0.08, 0)]), realm.mat('#a29c90'), MOST));
  const rigging = kit.show(crowd(kit, realm, realm.fuse([roller(-0.13), roller(0.13), cord(-0.13), cord(0.13)]), realm.mat('#7d5f42'), MOST));
  const shard = realm.fuse([cylG(0.05, 0.035, 0.2, 5).clone().rotateZ(0.2), cylG(0.035, 0.03, 0.15, 5).clone().rotateZ(-0.6).translate(0.05, 0, 0), new THREE.ConeGeometry(0.05, 0.09, 5).translate(-0.04, 0.24, 0)]);
  const shards = kit.show(crowd(kit, realm, shard, kit.own(realm.glow('#a9ecff', '#2fa8e8', 0.9)), MOST));
  blocks.castShadow = true;
  const fill = (meshes: (typeof blocks)[], count: number) => {
    for (const mesh of meshes) {
      const busy = mesh.count > 0 || count > 0;
      mesh.count = count;
      mesh.visible = count > 0;
      if (busy) mesh.instanceMatrix.needsUpdate = true;
    }
  };
  let spark = 0;

  return {
    show(dragging, bearing, now) {
      let towed = 0;
      for (const m of dragging) {
        if (towed >= MOST || !m.g.visible) continue;
        const face = m.g.rotation.y, jolt = m.moving ? Math.abs(Math.sin(now / 90 + m.id)) * 0.02 : 0;
        turn.setFromAxisAngle(upright, face);
        tilt.setFromAxisAngle(along, m.moving ? Math.sin(now / 130) * 0.03 : 0);
        at.compose(spot.set(m.x - Math.sin(face) * TOW, jolt, m.z - Math.cos(face) * TOW), turn.multiply(tilt), one);
        blocks.setMatrixAt(towed, at);
        rigging.setMatrixAt(towed, at);
        towed++;
        if (m.moving && !realm.reduced && realm.chance(0.12)) realm.emit(m.x - Math.sin(face) * 0.85, 0.04, m.z - Math.cos(face) * 0.85, { n: 1, color: '#b7a88f', v: 0.1, vy: [0.1, 0.3], size: 0.06, life: [0.4, 0.8], grav: 0, grow: 1.4 });
      }
      let borne = 0;
      for (const m of bearing) {
        if (borne >= MOST || !m.g.visible) continue;
        turn.setFromAxisAngle(upright, m.g.rotation.y + now / 1400);
        at.compose(spot.set(m.x + Math.sin(m.g.rotation.y) * 0.21, 0.36 + m.b.position.y, m.z + Math.cos(m.g.rotation.y) * 0.21), turn, one);
        shards.setMatrixAt(borne++, at);
        if (now > spark && !realm.reduced) realm.emit(spot.x, 0.55, spot.z, { n: 1, color: ['#9ff0ff', '#d3b0ff'], v: 0.05, vy: [0.1, 0.3], size: 0.035, life: [0.6, 1.2], grav: 0, glow: true, fall: true, spread: 0.08 });
      }
      if (now > spark) spark = now + 160;
      fill([blocks, rigging], towed);
      fill([shards], borne);
    },
  };
}
