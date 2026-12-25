import type * as Three from 'three';
import type { Actor, Raider, Stage } from '../contracts.ts';
import type { Realm, Tree } from '../realm.ts';

type Strike = (x: number, z: number) => Actor;

export function gatherStorm(realm: Realm, stage: Stage, strike: Strike, raiders: () => readonly Raider[]): Actor {
  const bolts: Actor[] = [];
  let next = 0.6;
  let left = 7;
  realm.setWeather(realm.seasonNow() === 3 ? 'snow' : 'rain', 40, true);
  stage.sfx('rumble');
  stage.witness('storm', realm.hearth.x, realm.hearth.z, 14);
  for (const field of realm.buildings)
    if (field.type === 'field' && field.done && realm.seasonNow() !== 3) {
      field.grow = Math.min(1, (field.grow ?? 0) + 0.25);
      realm.repaintField(field);
    }
  const target = () => {
    const alive = raiders().filter((raider) => raider.alive);
    if (alive.length) return realm.pick(alive);
    const angle = realm.rr(0, Math.PI * 2);
    const reach = realm.rr(5, 15);
    return { x: Math.cos(angle) * reach, z: Math.sin(angle) * reach };
  };
  return {
    update(dt, raw, now) {
      next -= dt;
      if (left > 0 && next <= 0) {
        left--;
        next = realm.rr(0.5, 1.3);
        const at = target();
        bolts.push(strike(at.x, at.z));
        stage.smite(at.x, at.z, 1.6, 'storm');
      }
      for (let k = bolts.length - 1; k >= 0; k--) if (bolts[k].update(dt, raw, now)) bolts.splice(k, 1)[0].dispose();
      return left === 0 && bolts.length === 0;
    },
    dispose() {
      for (const bolt of bolts.splice(0)) bolt.dispose();
    },
  };
}

const PETALS = ['#f28bb8', '#f6aecb', '#ffffff', '#ffd84a', '#c9a4ff'];
const BLOOM_REACH = 7;

export function wakeForest(realm: Realm, stage: Stage, x: number, z: number): Actor {
  const waiting = realm.trees.filter(
    (tree): tree is Tree => !!tree && tree.state !== 'gone' && tree.state !== 'stump' && Math.hypot(tree.x - x, tree.z - z) < BLOOM_REACH,
  );
  const grass: [number, number, number][] = [];
  for (let j = 0; j < realm.N; j++)
    for (let i = 0; i < realm.N; i++) {
      const away = Math.hypot(realm.wx(i) - x, realm.wz(j) - z);
      if (away < 5 && realm.openGrass(i, j) && realm.chance(0.12)) grass.push([i, j, away]);
    }
  grass.sort((a, b) => a[2] - b[2]).splice(9);
  let radius = 0;
  let smitten = false;
  stage.sfx('bloom');
  return {
    update(dt, raw) {
      const step = Math.min(dt, raw * 1.5);
      if (step === 0) return false;
      radius += step * 5;
      const petals = realm.reduced ? 4 : Math.ceil(radius * 2.2);
      for (let k = 0; k < petals; k++) {
        const angle = Math.random() * Math.PI * 2;
        realm.emit(x + Math.cos(angle) * radius, 0.08, z + Math.sin(angle) * radius, {
          n: 1, color: PETALS, v: 0.3, vy: [0.8, 2], size: 0.07, life: [0.8, 1.6], grav: 1.4, keep: true, spin: 6, flat: true, glow: true, spread: 0.12,
        });
      }
      for (let k = waiting.length - 1; k >= 0; k--) {
        const tree = waiting[k];
        if (Math.hypot(tree.x - x, tree.z - z) > radius) continue;
        waiting.splice(k, 1);
        realm.bloomTree(tree, realm.clock + realm.DAY);
        realm.shakeTree(tree, 0.5);
        realm.after(realm.DAY + 1, () => realm.repaintTree(tree));
      }
      while (grass.length && grass[0][2] < radius) {
        const [i, j] = grass.shift() as [number, number, number];
        if (realm.openGrass(i, j)) realm.plant(i, j, 0.35);
      }
      if (!smitten && radius > 3.5) {
        smitten = true;
        stage.smite(x, z, 5, 'bloom');
        stage.witness('bloom', x, z, 11);
      }
      return radius >= BLOOM_REACH;
    },
    dispose() {
      waiting.length = 0;
      grass.length = 0;
    },
  };
}

const FALL_SECONDS = 1.45;
const REST_SECONDS = 9;

export function callMeteor(realm: Realm, stage: Stage, x: number, z: number): Actor {
  const { THREE } = realm;
  const star = new THREE.Group();
  const ember = realm.glow('#ffb040', '#ff5a1a', 0.9);
  const crust = realm.glow('#5a3a4a', '#a8320f', 0.35);
  const rock = realm.part(star, new THREE.DodecahedronGeometry(0.42, 0), crust, 0, 0, 0, 0.03);
  const shards: Three.Mesh[] = [];
  for (let k = 0; k < 5; k++) {
    const angle = k * 1.257;
    shards.push(realm.part(star, new THREE.OctahedronGeometry(0.17, 0), ember, Math.cos(angle) * 0.34, Math.sin(k * 2.3) * 0.22, Math.sin(angle) * 0.34, 0.015));
  }
  const crater = new THREE.Mesh(new THREE.CircleGeometry(1.15, 14), new THREE.MeshBasicMaterial({ color: '#2b1a24', transparent: true, opacity: 0, depthWrite: false }));
  crater.rotation.x = -Math.PI / 2;
  crater.position.set(x, 0.02, z);
  realm.scene.add(star, crater);
  star.castShadow = true;
  let age = 0;
  let landed = false;
  let gone = false;
  stage.sfx('whistle');

  const land = () => {
    landed = true;
    star.position.set(x, 0.18, z);
    realm.shake(0.45);
    realm.flash(x, 2, z, '#ffc070', 3);
    stage.sfx('impact');
    realm.emit(x, 0.2, z, { n: realm.reduced ? 20 : 70, color: ['#ffb040', '#ffe066', '#ff7a2a', '#fff4c0'], v: 3.2, vy: [1.5, 5], size: 0.1, life: [0.6, 1.4], grav: 6, glow: true, spin: 8 });
    realm.emit(x, 0.1, z, { n: 24, color: ['#6b5a5a', '#8f8aa3', '#5a4234'], v: 1.8, vy: [0.4, 1.6], size: 0.16, life: [0.9, 1.8], grav: 1, grow: 1.8, drag: 1.5 });
    realm.ripple(x, z, 3.4, 0.8);
    const felled = stage.smite(x, z, 3, 'meteor');
    stage.witness('meteor', x, z, 12);
    realm.stock.food += 8;
    realm.stock.wood += 6;
    realm.stock.stone += 6;
    realm.updPile();
    for (const [icon, side] of [['wheat', -0.5], ['wood', 0], ['stone', 0.5]] as const) realm.worldEmote(x + side, 0.9, z, icon, 2.8, 0.3);
    realm.logEvent(
      felled
        ? 'A star fell on the raiders. It was also full of bread, which the priests are calling tact.'
        : realm.pick([
            'A star fell and split open. Bread, timber and cut stone. Nobody questioned it.',
            'A burning star landed with supplies inside. The Builders have asked for another, slightly to the left.',
            'A star came down hard. There was cheese in it. Theology is moving quickly.',
          ]),
    );
  };

  return {
    update(dt, raw) {
      const step = Math.min(dt, raw * 1.5);
      if (step === 0) return false;
      age += step;
      if (!landed) {
        const t = Math.min(1, age / FALL_SECONDS);
        const rest = 1 - t * t;
        star.position.set(x + 11 * rest, 0.2 + 17 * rest, z - 7 * rest);
        star.rotation.set(age * 7, age * 5, 0);
        realm.emit(star.position.x, star.position.y, star.position.z, { n: realm.reduced ? 1 : 5, color: ['#ffb040', '#ffe066', '#ff7a2a', '#ffffff'], v: 0.5, vy: [-0.2, 0.8], size: 0.13, life: [0.5, 1.1], grav: 0, glow: true, fall: true, spread: 0.2 });
        realm.flash(star.position.x, star.position.y, star.position.z, '#ffb060', 1.4);
        if (t >= 1) land();
        return false;
      }
      const rest = age - FALL_SECONDS;
      const fade = realm.clamp((REST_SECONDS - rest) / 1.5, 0, 1);
      (crater.material as Three.MeshBasicMaterial).opacity = 0.55 * fade;
      star.scale.setScalar(Math.max(0.001, fade));
      ember.emissiveIntensity = 0.5 + 0.4 * Math.sin(rest * 5);
      if (Math.random() < step * 5) realm.emit(x, 0.5, z, { n: 1, color: ['#ffb040', '#bdb8c4'], v: 0.1, vy: [0.4, 0.8], size: 0.07, life: [0.8, 1.6], grav: 0, grow: 1.4, spread: 0.3 });
      return rest >= REST_SECONDS;
    },
    dispose() {
      if (gone) return;
      gone = true;
      realm.scene.remove(star, crater);
      rock.geometry.dispose();
      for (const shard of shards) shard.geometry.dispose();
      crater.geometry.dispose();
      (crater.material as Three.Material).dispose();
      ember.dispose();
      crust.dispose();
    },
  };
}
