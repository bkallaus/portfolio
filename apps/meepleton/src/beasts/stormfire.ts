import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { crowd, type Kit, loft, type Tint, tint } from './kit.ts';
import { clamp01, ramp, type Spot } from './track.ts';

export type Stormfire = {
  pour(from: Spot, to: Spot, dt: number): void;
  update(dt: number): void;
};

const EMBERS = 460;
const SLOTS = 9;
const BOLTS = 3;
const KINKS = 9;

export function kindleStormfire(realm: Realm, kit: Kit): Stormfire {
  const { THREE, rr } = realm, count = realm.reduced ? 90 : EMBERS;
  const blaze = kit.show(crowd(kit, realm, new THREE.OctahedronGeometry(1, 0), kit.own(new THREE.MeshBasicMaterial({ color: '#ffffff' })), count));
  const heat = ['#ffffff', '#fff6c0', '#a8f6ff', '#4fc8ff', '#3f86ff', '#4440b8'].map(c => new THREE.Color(c)), tone = new THREE.Color();
  const state = new Float32Array(count * SLOTS), at = new THREE.Matrix4(), spin = new THREE.Quaternion(), place = new THREE.Vector3(), size = new THREE.Vector3(), upright = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < count; k++) blaze.setColorAt(k, heat[0]);
  const zigzag = kit.own(new THREE.BufferGeometry()), kinks = new THREE.BufferAttribute(new Float32Array(BOLTS * KINKS * 6), 3);
  zigzag.setAttribute('position', kinks);
  const bolts = kit.show(new THREE.LineSegments(zigzag, kit.own(new THREE.LineBasicMaterial({ color: '#f4fdff' }))));
  bolts.frustumCulled = false;
  bolts.visible = false;
  const cone = loft(realm, [{ z: 0, w: 0.13, h: 0.13 }, { z: 0.3, w: 0.34, h: 0.34 }, { z: 0.75, w: 0.62, h: 0.62 }, { z: 1, w: 1.05, h: 1.05 }], { sides: 7, boxy: 1 });
  kit.own(cone);
  const lances = [['#f2feff', 0.55, 1], ['#6fdcff', 1, 0.5], ['#6a58ff', 1.5, 0.26]].map(([color, wide, opacity]) => {
    const lance = kit.show(new THREE.Mesh(cone, kit.own(new THREE.MeshBasicMaterial({ color, transparent: opacity !== 1, opacity: Number(opacity), depthWrite: opacity === 1, blending: opacity === 1 ? THREE.NormalBlending : THREE.AdditiveBlending }))));
    lance.visible = false;
    return { lance, wide: Number(wide) };
  });
  let next = 0, owed = 0, crackle = 0, lit = 0;

  const strike = (from: Spot, to: Spot) => {
    let v = 0;
    for (let b = 0; b < BOLTS; b++) {
      let x = from.x, y = from.y, z = from.z;
      const endX = to.x + rr(-2.2, 2.2), endZ = to.z + rr(-2.2, 2.2);
      for (let k = 1; k <= KINKS; k++) {
        const f = k / KINKS, wild = k === KINKS ? 0 : 0.42;
        kinks.setXYZ(v++, x, y, z);
        x = from.x + (endX - from.x) * f + rr(-wild, wild);
        y = from.y + (0.05 - from.y) * f + rr(-wild, wild);
        z = from.z + (endZ - from.z) * f + rr(-wild, wild);
        kinks.setXYZ(v++, x, y, z);
      }
    }
    kinks.needsUpdate = true;
  };

  return {
    pour(from, to, dt) {
      lit = 0.1;
      crackle -= dt;
      if (crackle <= 0) {
        crackle = 0.07;
        strike(from, to);
      }
      const reach = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
      for (const { lance, wide } of lances) {
        const flicker = wide * rr(0.8, 1.15);
        lance.position.set(from.x, from.y, from.z);
        lance.lookAt(to.x, to.y, to.z);
        lance.scale.set(flicker, flicker, reach);
      }
      owed += dt * (realm.reduced ? 100 : 560);
      const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, far = Math.hypot(dx, dy, dz) || 1, pace = 13;
      for (; owed >= 1; owed--) {
        const a = next * SLOTS, head = rr(0, 0.05);
        next = (next + 1) % count;
        state[a + 3] = dx / far * pace + rr(-1.5, 1.5);
        state[a + 4] = dy / far * pace + rr(-1.2, 1.2);
        state[a + 5] = dz / far * pace + rr(-1.5, 1.5);
        state[a] = from.x + state[a + 3] * head;
        state[a + 1] = from.y + state[a + 4] * head;
        state[a + 2] = from.z + state[a + 5] * head;
        state[a + 6] = state[a + 7] = rr(0.4, 0.95);
        state[a + 8] = rr(0.08, 0.21);
      }
    },
    update(dt) {
      lit -= dt;
      bolts.visible = lit > 0;
      for (const { lance } of lances) lance.visible = lit > 0;
      for (let k = 0; k < count; k++) {
        const a = k * SLOTS;
        if (state[a + 6] <= 0) {
          blaze.setMatrixAt(k, at.makeScale(0, 0, 0));
          continue;
        }
        state[a + 6] -= dt;
        state[a] += state[a + 3] * dt;
        state[a + 1] += state[a + 4] * dt;
        state[a + 2] += state[a + 5] * dt;
        if (state[a + 1] < 0.15) {
          state[a + 1] = 0.15;
          state[a + 4] = rr(0.8, 5);
          state[a + 3] = state[a + 3] * 0.45 + rr(-4.6, 4.6);
          state[a + 5] = state[a + 5] * 0.45 + rr(-4.6, 4.6);
        }
        const age = clamp01(1 - state[a + 6] / state[a + 7]), swell = state[a + 8] * (0.45 + 1.5 * age) * (1 - ramp(age, 0.62, 1));
        at.compose(place.set(state[a], state[a + 1], state[a + 2]), spin.setFromAxisAngle(upright, k + age * 5), size.set(swell, swell * 2.1, swell));
        blaze.setMatrixAt(k, at);
        const hue = age * (heat.length - 1), h = Math.min(heat.length - 2, Math.floor(hue));
        blaze.setColorAt(k, tone.copy(heat[h]).lerp(heat[h + 1], hue - h));
      }
      blaze.instanceMatrix.needsUpdate = true;
      blaze.instanceColor.needsUpdate = true;
    },
  };
}

type Crown = { base: number; flare: number; tall: number; teeth: number; delay: number; spin: number };
const CROWNS: Crown[] = [
  { base: 0.95, flare: 0.5, tall: 6.6, teeth: 9, delay: 0, spin: 1.5 },
  { base: 1.35, flare: 1.1, tall: 4, teeth: 11, delay: 0.14, spin: -1 },
  { base: 1.8, flare: 1.9, tall: 2, teeth: 14, delay: 0.3, spin: 0.6 },
];

function crownGeometry(realm: Realm, { base, flare, teeth }: Crown): Three.BufferGeometry {
  const { THREE, hash } = realm, tones = ['#2f86c8', '#57b8e6', '#a4e0f5', '#ffffff'].map(c => tint(realm, c)), spots: number[] = [], colors: number[] = [];
  const levels = [0, 0.4, 0.68, 0.86, 1], swell = [1.12, 0.92, 1, 1.18, 1.34], columns = teeth * 2;
  const spot = (level: number, column: number): Tint => {
    const c = column % columns, a = c / columns * Math.PI * 2, tooth = c % 2 ? 0.62 + 0.38 * hash(c, 3, 77) : 0.42 + 0.18 * hash(c, 4, 78), y = level === 4 ? 0.5 + tooth * 0.5 : level === 3 ? 0.42 + tooth * 0.42 : levels[level] * 0.62;
    const r = base * swell[level] + flare * y * y;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  };
  for (let level = 0; level < 4; level++) for (let c = 0; c < columns; c++) {
    const a = spot(level, c), b = spot(level, c + 1), e = spot(level + 1, c + 1), f = spot(level + 1, c);
    for (const p of [a, b, e, a, e, f]) {
      spots.push(...p);
      colors.push(...(c % 2 || level === 3 ? tones[level] : tones[Math.min(3, level + 1)]));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function raiseWaterspout(realm: Realm, kit: Kit, x: number, z: number, frozen: boolean): (since: number) => void {
  const { THREE } = realm, foam = kit.own(realm.glow(frozen ? '#eef8ff' : '#ffffff', '#2a7fb0', 0.3));
  foam.vertexColors = true;
  foam.side = THREE.DoubleSide;
  const crowns = CROWNS.map(crown => {
    const mesh = kit.show(new THREE.Mesh(kit.own(crownGeometry(realm, crown)), foam));
    mesh.position.set(x, -0.05, z);
    mesh.castShadow = true;
    return { mesh, crown };
  });
  return since => {
    for (const { mesh, crown } of crowns) {
      const f = since + 0.28 - crown.delay, height = crown.tall * ramp(f, 0, 0.5), sunk = ramp(f, 0.7, 2.1);
      mesh.visible = f > 0 && sunk < 1;
      const wide = 0.75 + 0.5 * ramp(f, 0, 2.4);
      mesh.scale.set(wide, Math.max(0.001, height), wide);
      mesh.position.y = -0.05 - sunk * height;
      mesh.rotation.y = since * crown.spin;
    }
  };
}
