import type * as Three from 'three';
import type { MiracleKind } from '../contracts.ts';
import type { Realm } from '../realm.ts';
import type { BoneKit, BoneRig, Relic } from './boneModels.ts';

export type Ending = MiracleKind | 'blow';
export type Remains = { bury(rig: BoneRig, how: Ending): void; update(dt: number): void };

type Scrap = { model: Three.Group; vx: number; vy: number; vz: number; spin: number };
type Grave = { rig: BoneRig | null; how: Ending; age: number; stands: number; plot: Three.Group; scraps: Scrap[]; flowers: Three.Group[] };

const RELICS: readonly Relic[] = ['skull', 'helmet', 'longbone', 'rib', 'longbone', 'blade', 'rib'];
const STANDS: Partial<Record<Ending, number>> = { storm: 0.6, dragon: 0.75, meteor: 0.3, titan: 1.5 };
const LIES = 2.4, SHRINKS = 0.55, FLOOR = 0.05;
const BONE_DUST = ['#e9dfc4', '#c3b48f', '#f6f0dc'], ASH = ['#17121f', '#2b2238', '#4a4458'], EMBERS = ['#ff9a40', '#ffd772', '#e0443e'];
const BLOSSOM = ['#f28bb8', '#f7b6d2', '#ffd84a', '#b9a7ff', '#ffffff', '#8ef07a'];

function repaint(model: Three.Object3D, paint: Three.Material): void {
  model.traverse((part) => {
    const mesh = part as Three.Mesh;
    if (mesh.isMesh) mesh.material = paint;
    else if ((part as Three.Sprite).isSprite) part.visible = false;
  });
}

export function createRemains(realm: Realm, kit: BoneKit): Remains {
  const { THREE } = realm, graves: Grave[] = [], few = realm.reduced ? 0.35 : 1;
  const count = (n: number) => Math.ceil(n * few);

  function scatter(grave: Grave, x: number, z: number): void {
    const burnt = grave.how === 'storm' || grave.how === 'dragon' || grave.how === 'meteor';
    const force = grave.how === 'meteor' ? 2.6 : 1.5;
    for (const kind of RELICS) {
      const model = kit.relic(kind), a = realm.rr(0, Math.PI * 2);
      if (burnt) repaint(model, kit.charred);
      model.position.set(realm.rr(-0.1, 0.1), kind === 'skull' || kind === 'helmet' ? 0.5 : realm.rr(0.15, 0.35), realm.rr(-0.1, 0.1));
      grave.plot.add(model);
      grave.scraps.push({ model, vx: Math.sin(a) * realm.rr(0.5, force), vz: Math.cos(a) * realm.rr(0.5, force), vy: realm.rr(1.6, 3.2), spin: realm.rr(-9, 9) });
    }
    realm.emit(x, 0.3, z, { n: count(16), color: burnt ? ASH : BONE_DUST, v: 1.4, vy: [0.8, 2.6], size: 0.075, life: [0.4, 0.9], spin: 8, sy: 0.2 });
    if (burnt) realm.emit(x, 0.2, z, { n: count(10), color: EMBERS, v: 0.5, vy: [0.6, 1.8], size: 0.05, life: [0.6, 1.2], grav: -0.6, glow: true, drag: 1 });
    if (grave.how === 'champions') realm.emit(x, 0.4, z, { n: count(12), color: ['#fff4b0', '#ffd76a'], v: 1.6, vy: [0.8, 2.4], size: 0.06, life: [0.3, 0.7], glow: true });
  }

  function blossom(grave: Grave, x: number, z: number): void {
    for (let k = 0; k < 6; k++) {
      const model = kit.flower(k), a = k * 1.05 + realm.rr(0, 0.6), out = k ? realm.rr(0.16, 0.4) : 0;
      model.position.set(Math.sin(a) * out, 0, Math.cos(a) * out);
      model.rotation.set(realm.rr(-0.2, 0.2), a, realm.rr(-0.2, 0.2));
      model.scale.setScalar(0.001);
      grave.plot.add(model);
      grave.flowers.push(model);
    }
    realm.emit(x, 0.35, z, { n: count(34), color: BLOSSOM, v: 1.2, vy: [0.8, 2.4], size: 0.09, life: [0.9, 1.9], grav: 1.6, drag: 1.4, spin: 6, flat: true, sy: 0.3 });
  }

  function settle(grave: Grave): void {
    const { x, z } = grave.plot.position;
    if (grave.rig) {
      realm.scene.remove(grave.rig.root);
      grave.rig = null;
    }
    if (grave.how === 'bloom') blossom(grave, x, z);
    else if (grave.how !== 'titan') scatter(grave, x, z);
  }

  function stand(grave: Grave, rig: BoneRig, dt: number): void {
    const { x, z } = grave.plot.position, done = grave.age / grave.stands;
    if (grave.how === 'titan') {
      rig.root.scale.set(1.5, 0.07, 1.5).multiplyScalar(Math.min(1, (1 - done) * 5) + 0.001);
      return;
    }
    if (grave.how === 'storm') {
      rig.body.rotation.set(0.05, 0, done > 0.6 ? Math.sin(grave.age * 60) * 0.05 : 0);
      if (realm.chance(dt * 12 * few)) realm.emit(x, 0.6, z, { n: 1, color: ASH, v: 0.1, vy: [0.4, 0.9], size: 0.09, life: [0.6, 1.1], grav: -0.3, grow: 1.2, fall: true });
      return;
    }
    rig.body.rotation.z = Math.sin(grave.age * 22) * 0.2;
    if (realm.chance(dt * 40 * few)) realm.emit(x, 0.15, z, { n: 2, color: EMBERS, v: 0.25, vy: [0.8, 1.8], size: 0.1, life: [0.3, 0.6], grav: -1, glow: true, sy: 0.5, spread: 0.14 });
  }

  function tumble(grave: Grave, dt: number): void {
    const rest = grave.age - grave.stands, shrink = realm.clamp((LIES - rest) / SHRINKS, 0.001, 1), step = Math.min(dt, 0.1);
    for (const scrap of grave.scraps) {
      const { model } = scrap;
      scrap.vy -= 8 * step;
      model.position.x += scrap.vx * step;
      model.position.y += scrap.vy * step;
      model.position.z += scrap.vz * step;
      if (model.position.y < FLOOR) {
        model.position.y = FLOOR;
        scrap.vy = Math.abs(scrap.vy) > 1 ? -scrap.vy * 0.38 : 0;
        scrap.vx *= 0.55;
        scrap.vz *= 0.55;
        scrap.spin *= 0.45;
      }
      model.rotation.x += scrap.spin * step;
      model.rotation.z += scrap.spin * 0.7 * step;
      model.scale.setScalar(shrink);
    }
    for (const flower of grave.flowers) flower.scale.setScalar(Math.min(shrink, realm.smooth(realm.clamp(rest / 0.35, 0.001, 1)) * 1.25));
  }

  return {
    bury(rig, how) {
      const plot = new THREE.Group();
      plot.position.set(rig.root.position.x, 0, rig.root.position.z);
      realm.scene.add(plot);
      const grave: Grave = { rig, how, age: 0, stands: STANDS[how] ?? 0, plot, scraps: [], flowers: [] };
      graves.push(grave);
      if (how === 'storm') repaint(rig.root, kit.charred);
      else if (how === 'dragon' || how === 'meteor') repaint(rig.root, kit.smouldering);
      else if (how === 'titan') {
        rig.root.position.y = 0;
        realm.emit(plot.position.x, 0.06, plot.position.z, { n: count(18), color: [...BONE_DUST, '#c9b699'], v: 1.9, vy: [0.2, 0.9], size: 0.1, life: [0.4, 0.9], drag: 2 });
      }
      if (!grave.stands) settle(grave);
    },
    update(dt) {
      for (let k = graves.length - 1; k >= 0; k--) {
        const grave = graves[k];
        grave.age += dt;
        if (grave.rig) {
          if (grave.age < grave.stands) stand(grave, grave.rig, dt);
          else settle(grave);
        }
        if (!grave.rig) tumble(grave, dt);
        if (!grave.rig && (grave.age - grave.stands >= LIES || grave.how === 'titan')) {
          realm.scene.remove(grave.plot);
          graves.splice(k, 1);
        }
      }
    },
  };
}
