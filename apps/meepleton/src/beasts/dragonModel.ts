import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { growWings } from './dragonWing.ts';
import { bodySpot, distanceShrink, girth, surge } from './flight.ts';
import { crowd, type Kit, loft, tint } from './kit.ts';
import { mix, ramp, type Spot, type Track } from './track.ts';

export const BODY_LENGTH = 17;
const SEGMENTS = 46;
const LEGS = [{ u: 0.24, side: 1 }, { u: 0.24, side: -1 }, { u: 0.52, side: 1 }, { u: 0.52, side: -1 }];
const WHISKER_BEADS = 11;

export type Route = { track: Pick<Track, 'at' | 'headingAt' | 'upAt' | 'length'>; surface: number; hearth: number; sunk?: number };

export type DragonPose = {
  head: number;
  t: number;
  beat: number;
  power: number;
  raise: number;
  furl: number;
  gape: number;
  nod: number;
  charge: number;
  brightness: number;
};

export type Dragon = {
  mouth: Three.Object3D;
  spine: Float32Array;
  segments: number;
  pose(p: DragonPose): void;
};

function buildHead(realm: Realm, gold: Three.Material, glow: Three.Material, fire: Three.Material) {
  const { THREE, part } = realm, head = new THREE.Group(), jaw = new THREE.Group(), mouth = new THREE.Object3D();
  const hide = '#23809a', dark = '#1d3f78', bone = '#f6ead0';
  part(head, loft(realm, [{ z: -0.55, w: 0.36, h: 0.32 }, { z: -0.1, w: 0.58, h: 0.46, y: 0.06 }, { z: 0.4, w: 0.54, h: 0.4, y: 0.06 }, { z: 0.72, w: 0.36, h: 0.26, y: 0 }]), hide, 0, 0, 0, 0.05);
  part(head, loft(realm, [{ z: 0.55, w: 0.4, h: 0.24, y: 0 }, { z: 1.1, w: 0.31, h: 0.19, y: -0.03 }, { z: 1.5, w: 0.33, h: 0.2, y: -0.01 }, { z: 1.72, w: 0.2, h: 0.12, y: -0.05 }]), hide, 0, 0, 0, 0.05);
  part(head, loft(realm, [{ z: -0.5, w: 0.2, h: 0.08, y: 0.34 }, { z: 0.15, w: 0.26, h: 0.1, y: 0.47 }, { z: 0.75, w: 0.15, h: 0.08, y: 0.28 }, { z: 1.5, w: 0.1, h: 0.06, y: 0.18 }]), dark);
  part(head, loft(realm, [{ z: 1.42, w: 0.05, h: 0.05, y: 0.16 }, { z: 1.56, w: 0.1, h: 0.2, y: 0.26 }, { z: 1.7, w: 0.03, h: 0.04, y: 0.16 }]), gold);
  for (const s of [-1, 1]) {
    const brow = part(head, loft(realm, [{ z: -0.28, w: 0.1, h: 0.08 }, { z: 0.1, w: 0.15, h: 0.12 }, { z: 0.55, w: 0.05, h: 0.05 }]), gold, s * 0.38, 0.5, 0.2, 0.03);
    brow.rotation.set(0.42, -s * 0.2, 0);
    const eye = part(head, new THREE.OctahedronGeometry(0.2, 0), glow, s * 0.55, 0.27, 0.46);
    eye.scale.set(0.6, 0.8, 1.3);
    eye.rotation.set(0.3, 0, 0);
    part(head, new THREE.OctahedronGeometry(0.06, 0), fire, s * 0.21, 0.1, 1.6);
    part(head, loft(realm, [{ z: 0, w: 0.17, h: 0.17 }, { z: -0.55, w: 0.14, h: 0.14, x: s * 0.26, y: 0.32 }, { z: -1.15, w: 0.09, h: 0.09, x: s * 0.48, y: 0.42 }, { z: -1.75, w: 0.015, h: 0.015, x: s * 0.42, y: 0.92 }], { sides: 6, boxy: 1 }), gold, s * 0.32, 0.4, -0.2, 0.05);
    part(head, loft(realm, [{ z: -0.62, w: 0.055, h: 0.055, x: s * 0.31, y: 0.34 }, { z: -0.8, w: 0.05, h: 0.05, x: s * 0.52, y: 0.7 }, { z: -1.02, w: 0.01, h: 0.01, x: s * 0.6, y: 1.08 }], { sides: 5, boxy: 1 }), gold, s * 0.32, 0.4, -0.2, 0.03);
    part(head, loft(realm, [{ z: 0, w: 0.1, h: 0.1 }, { z: -0.5, w: 0.07, h: 0.07, x: s * 0.36, y: -0.08 }, { z: -1, w: 0.01, h: 0.01, x: s * 0.5, y: 0.05 }], { sides: 5, boxy: 1 }), bone, s * 0.48, -0.05, -0.15, 0.03);
    const fan: [number, number][] = [[0.6, 0.62], [0.95, 0.15], [0.85, -0.42]];
    fan.forEach(([out, up], k) => {
      part(head, loft(realm, [{ z: 0, w: 0.045, h: 0.045 }, { z: -0.72, w: 0.012, h: 0.012, x: s * out, y: up }], { sides: 4, boxy: 1 }), gold, s * 0.46, 0, -0.22);
      if (!k) return;
      const [wasOut, wasUp] = fan[k - 1], web = new THREE.BufferGeometry();
      const root: [number, number, number] = [s * 0.46, 0, -0.22], a: [number, number, number] = [root[0] + s * wasOut * 0.92, wasUp * 0.92, -0.88], b: [number, number, number] = [root[0] + s * out * 0.92, up * 0.92, -0.88], dip: [number, number, number] = [root[0] + s * (out + wasOut) * 0.38, (up + wasUp) * 0.38, -0.7];
      web.setAttribute('position', new THREE.Float32BufferAttribute([...root, ...a, ...dip, ...root, ...dip, ...b, ...root, ...dip, ...a, ...root, ...b, ...dip], 3));
      web.computeVertexNormals();
      part(head, web, fire);
    });
    for (let k = 0; k < 4; k++) {
      const fang = part(head, new THREE.ConeGeometry(k ? 0.05 : 0.075, k ? 0.16 : 0.3, 4), bone, s * (0.27 - k * 0.005), k ? -0.24 : -0.3, 1.5 - k * 0.24);
      fang.rotation.x = Math.PI;
    }
  }
  jaw.position.set(0, -0.22, 0.2);
  part(jaw, loft(realm, [{ z: -0.2, w: 0.42, h: 0.15, y: 0.02 }, { z: 0.45, w: 0.32, h: 0.12, y: -0.04 }, { z: 1.1, w: 0.26, h: 0.1, y: -0.03 }, { z: 1.36, w: 0.13, h: 0.07, y: 0.03 }]), '#d9a53c', 0, 0, 0, 0.045);
  part(jaw, realm.boxG(0.34, 0.05, 1), fire, 0, 0.06, 0.55);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) part(jaw, new THREE.ConeGeometry(0.045, 0.17, 4), bone, s * 0.22, 0.13, 1.14 - k * 0.27);
  for (let k = 0; k < 3; k++) part(jaw, loft(realm, [{ z: 0, w: 0.07, h: 0.07 }, { z: -0.5 - k * 0.09, w: 0.01, h: 0.01, x: (k - 1) * 0.1, y: -0.42 }], { sides: 4, boxy: 1 }), gold, (k - 1) * 0.14, -0.1, 0.9 - (k % 2) * 0.12);
  head.add(jaw);
  mouth.position.set(0, -0.12, 1.45);
  head.add(mouth);
  realm.bake(head, [jaw, mouth]);
  realm.bake(jaw);
  return { head, jaw, mouth };
}

function buildLeg(realm: Realm, gold: Three.Material) {
  const { THREE, part } = realm, leg = new THREE.Group();
  part(leg, loft(realm, [{ z: 0.15, w: 0.24, h: 0.3 }, { z: -0.35, w: 0.21, h: 0.26, y: -0.18 }, { z: -0.75, w: 0.12, h: 0.13, y: -0.42 }], { sides: 6 }), '#23809a', 0, 0, 0, 0.04);
  part(leg, loft(realm, [{ z: -0.68, w: 0.11, h: 0.12, y: -0.4 }, { z: -1.3, w: 0.08, h: 0.09, y: -0.5 }], { sides: 6 }), '#1d3f78', 0, 0, 0, 0.03);
  part(leg, loft(realm, [{ z: -1.15, w: 0.14, h: 0.09, y: -0.5 }, { z: -1.5, w: 0.17, h: 0.07, y: -0.6 }], { sides: 6 }), '#23809a', 0, 0, 0, 0.03);
  for (const c of [-1, 0, 1]) part(leg, loft(realm, [{ z: -1.44, w: 0.045, h: 0.05, x: c * 0.11, y: -0.6 }, { z: -1.82, w: 0.008, h: 0.008, x: c * 0.19, y: -0.82 }], { sides: 4, boxy: 1 }), gold);
  realm.bake(leg);
  return leg;
}

function buildTail(realm: Realm, gold: Three.Material, fin: Three.Material) {
  const { THREE, part } = realm, tail = new THREE.Group();
  const fan: [number, number, number][] = [[0, 0, -2.7], [0, 0.8, -2.45], [0, 1.4, -1.6], [0, 1.15, -0.55]];
  for (const s of [-1, 1]) for (let k = 0; k < fan.length; k++) {
    const [, y, z] = fan[k];
    part(tail, loft(realm, [{ z: 0.1, w: 0.06, h: 0.06 }, { z, w: 0.02, h: 0.02, y: y * s }], { sides: 4, boxy: 1 }), gold);
    if (!k) continue;
    const [, wasY, wasZ] = fan[k - 1], web = new THREE.BufferGeometry(), dip = [0, (y + wasY) * 0.42 * s, (z + wasZ) * 0.42];
    const a = [0, wasY * 0.95 * s, wasZ * 0.95], b = [0, y * 0.95 * s, z * 0.95];
    web.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...a, ...dip, 0, 0, 0, ...dip, ...b, 0, 0, 0, ...dip, ...a, 0, 0, 0, ...b, ...dip], 3));
    web.computeVertexNormals();
    part(tail, web, fin);
  }
  part(tail, new THREE.OctahedronGeometry(0.2, 0), fin, 0, 0, -0.1);
  realm.bake(tail);
  return tail;
}

export function buildDragon(realm: Realm, kit: Kit, plan: Route): Dragon {
  const { THREE } = realm;
  const gold = kit.own(realm.glow('#e2a233', '#9a4a08', 0.34)), eyes = kit.own(new THREE.MeshBasicMaterial({ color: '#fff2a0' })), fire = kit.own(realm.glow('#48bccb', '#1f7fb8', 0.5));
  const scales = kit.own(realm.glow('#ffffff', '#1a5a96', 0.42));
  scales.vertexColors = true;
  const back = tint(realm, '#1d4c80'), ridge = tint(realm, '#182c60'), flank = tint(realm, '#27a0a4'), edge = tint(realm, '#175a78'), belly = tint(realm, '#ecbe58'), seam = tint(realm, '#a8702c');
  const rings = [{ z: -0.62, w: 0.98, h: 0.98 }, { z: -0.44, w: 1.1, h: 1.1 }, { z: 0.1, w: 0.98, h: 0.98 }, { z: 0.55, w: 0.84, h: 0.84 }];
  const shell = loft(realm, rings, {
    sides: 10,
    paint: (up, ring) => up < -0.5 ? (ring === 0 ? seam : belly) : up > 0.9 ? ridge : up > 0.4 ? (ring === 0 ? ridge : back) : ring === 0 ? edge : flank,
  });
  const body = crowd(kit, realm, shell, scales, SEGMENTS);
  const blade = loft(realm, [{ z: 0, w: 0.09, h: 0.4 }, { z: 0.55, w: 0.07, h: 0.26, y: 0.28 }, { z: 1.15, w: 0.01, h: 0.02, y: 0.85 }], { sides: 4, boxy: 1 });
  blade.rotateX(-Math.PI / 2);
  const crest = crowd(kit, realm, blade, gold, SEGMENTS);
  const runes = crowd(kit, realm, new THREE.OctahedronGeometry(1, 0), kit.own(new THREE.MeshBasicMaterial({ color: '#ffffff' })), SEGMENTS * 2);
  const beads = crowd(kit, realm, new THREE.BoxGeometry(1, 1, 1), gold, WHISKER_BEADS * 2);
  const rig = kit.show(new THREE.Group());
  body.castShadow = true;
  crest.castShadow = true;
  const flankTone = new THREE.Color(), tailTone = new THREE.Color('#8a78e0'), white = new THREE.Color('#ffffff');
  for (let k = 0; k < SEGMENTS; k++) body.setColorAt(k, flankTone.copy(white).lerp(tailTone, ramp(k / SEGMENTS, 0.35, 1)));
  rig.add(body, crest, runes, beads);

  const { head, jaw, mouth } = buildHead(realm, gold, eyes, fire), neck = new THREE.Group(), wings = growWings(realm, kit), saddle = new THREE.Group(), tail = new THREE.Group(), fan = buildTail(realm, gold, fire);
  neck.add(head);
  tail.add(fan);
  saddle.add(...wings.meshes);
  const haunches = LEGS.map(({ side }) => {
    const hip = new THREE.Group(), leg = buildLeg(realm, gold);
    leg.rotation.z = side * 0.45;
    hip.add(leg);
    return { hip, leg };
  });
  for (const mount of [neck, saddle, tail, ...haunches.map(h => h.hip)]) {
    mount.matrixAutoUpdate = false;
    rig.add(mount);
  }

  const spine = new Float32Array(SEGMENTS * 3), here: Spot = { x: 0, y: 0, z: 0 }, up: Spot = { x: 0, y: 0, z: 0 };
  const forward = new THREE.Vector3(0, 0, 1), turn = new THREE.Quaternion();
  const ahead = new THREE.Vector3(), over = new THREE.Vector3(), across = new THREE.Vector3(), basis = new THREE.Matrix4(), scaled = new THREE.Matrix4(), size = new THREE.Vector3(), local = new THREE.Matrix4(), rune = new THREE.Color(), runeDim = new THREE.Color('#1f7fb8'), runeHot = new THREE.Color('#eaffff');

  const frameAt = (k: number, s: number) => {
    const a = Math.max(0, k - 1) * 3, b = Math.min(SEGMENTS - 1, k + 1) * 3;
    ahead.set(spine[a] - spine[b], spine[a + 1] - spine[b + 1], spine[a + 2] - spine[b + 2]).normalize();
    plan.track.upAt(s, up);
    across.set(up.x, up.y, up.z).cross(ahead).normalize();
    over.copy(ahead).cross(across);
    basis.makeBasis(across, over, ahead).setPosition(spine[k * 3], spine[k * 3 + 1], spine[k * 3 + 2]);
  };
  const hide = (m: Three.Matrix4) => m.makeScale(0, 0, 0);
  const whisker = (at: Three.Vector3, side: number, f: number, t: number) => at.set((side * 2 - 1) * (0.28 + 0.95 * Math.sin(f * 2.2)), -0.02 + f * 0.3 + Math.sin(t * 4.2 - f * 5 + side) * 0.34 * f, 1.5 - f * 3.3).applyMatrix4(head.matrixWorld);

  return {
    mouth,
    spine,
    segments: SEGMENTS,
    pose(p) {
      const shrink = distanceShrink(plan, p.head), gap = BODY_LENGTH * shrink / (SEGMENTS - 1), under = plan.surface - 1.2, sunk = plan.sunk ?? Number.POSITIVE_INFINITY;
      for (let k = 0; k < SEGMENTS; k++) {
        bodySpot(plan.track, p.head, k / (SEGMENTS - 1), BODY_LENGTH, shrink, p.t, here);
        spine[k * 3] = here.x;
        spine[k * 3 + 1] = here.y;
        spine[k * 3 + 2] = here.z;
      }
      for (let k = 0; k < SEGMENTS; k++) {
        const u = k / (SEGMENTS - 1), s = p.head - k * gap, seen = s > under && s < sunk, g = girth(u) * shrink;
        frameAt(k, s);
        if (seen) scaled.copy(basis).scale(size.set(g, g, gap * 1.45));
        else hide(scaled);
        body.setMatrixAt(k, scaled);
        const tall = seen ? shrink * (0.32 + 0.62 * Math.exp(-(((u - 0.1) / 0.16) ** 2)) + 0.3 * Math.exp(-(((u - 0.62) / 0.3) ** 2))) * (k % 2 ? 0.72 : 1) * ramp(u, 1.02, 0.86) : 0;
        crest.setMatrixAt(k, scaled.copy(basis).multiply(local.makeTranslation(0, g * 0.86, 0)).scale(size.set(tall, tall, tall)));
        const pulse = Math.max(surge(u, p.charge), 0.3 + 0.3 * Math.sin(u * 22 + p.t * 5)), dot = seen ? shrink * (0.06 + 0.13 * girth(u)) * (0.9 + pulse * 0.9) : 0;
        rune.copy(runeDim).lerp(runeHot, Math.min(1, pulse * p.brightness));
        for (const side of [0, 1]) {
          runes.setMatrixAt(k * 2 + side, scaled.copy(basis).multiply(local.makeTranslation((side * 2 - 1) * g * 1.02, g * 0.3, 0)).scale(size.set(dot * 0.6, dot, dot * 1.6)));
          runes.setColorAt(k * 2 + side, rune);
        }
      }
      for (const m of [body, crest, runes]) m.instanceMatrix.needsUpdate = true;
      runes.instanceColor.needsUpdate = true;

      const mount = (group: Three.Group, k: number, bulk: number) => {
        const s = p.head - k * gap;
        frameAt(k, s);
        group.matrix.copy(basis).scale(size.setScalar(s > under && s < sunk ? bulk * shrink : 0));
        group.matrixWorldNeedsUpdate = true;
      };
      mount(neck, 0, 1.3);
      head.position.z = 0.35;
      head.rotation.set(p.nod, 0, Math.sin(p.t * 1.7) * 0.05);
      jaw.rotation.x = 0.06 + p.gape * 0.62;
      mount(saddle, Math.round(SEGMENTS * 0.19), 1);
      wings.flap(p.beat, p.power, p.raise, p.furl);
      for (const m of wings.meshes) m.position.y = 0.3;
      mount(tail, SEGMENTS - 1, 1);
      fan.rotation.y = Math.sin(p.t * 3.4 - 8.5) * 0.35;
      haunches.forEach(({ hip, leg }, k) => {
        const { u, side } = LEGS[k];
        mount(hip, Math.round(SEGMENTS * u), 1);
        leg.position.set(side * girth(u) * 0.8, -girth(u) * 0.45, 0);
        leg.rotation.x = 0.1 + Math.sin(p.t * 2.7 + k * 1.3) * 0.2;
      });

      neck.updateMatrixWorld(true);
      for (let side = 0; side < 2; side++) for (let k = 0; k < WHISKER_BEADS; k++) {
        const f = k / WHISKER_BEADS, bead = mix(0.1, 0.035, f) * shrink;
        whisker(over, side, f, p.t);
        whisker(ahead, side, f + 1 / WHISKER_BEADS, p.t);
        across.copy(ahead).add(over).multiplyScalar(0.5);
        const long = ahead.sub(over).length() * 1.12;
        turn.setFromUnitVectors(forward, ahead.normalize());
        beads.setMatrixAt(side * WHISKER_BEADS + k, scaled.compose(across, turn, size.set(bead, bead, long)));
      }
      beads.instanceMatrix.needsUpdate = true;
    },
  };
}
