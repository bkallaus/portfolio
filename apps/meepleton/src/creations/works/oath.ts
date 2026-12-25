
import { mix, ramp } from '../../beasts/track.ts';
import type { Point } from '../../realm.ts';
import { TIMBER, type Workshop } from '../craft.ts';
import type { Monument } from '../masonry.ts';
import { type Armoury, openArmoury, type Plate } from './plate.ts';

export type Oath = Monument & { armoury: Armoury; suits: Plate[]; stands: Point[]; tip: number; call(strength: number): void };

export const HERO_SIZE = 1.62;
const PALE = ['#c4bca9', '#b3ab99', '#d2cab7', '#a69e8d'];
const SPIRE = 6.4, SPIRE_Z = -1.05;
const STANDS: readonly [number, number, number][] = [[-1.28, 0.42, -0.5], [0, 1.42, 0], [1.28, 0.42, 0.5]];

export function raiseOath(shop: Workshop, at: Point, face: number): Oath {
  const { realm, kit, livery } = shop, { THREE, part } = realm, root = kit.show(new THREE.Group());
  root.position.set(at.x, 0, at.z);
  root.rotation.y = face;
  const armoury = openArmoury(shop), inlay = shop.lamp('#e8c272', '#8a5208', 0.35), hum = shop.lamp('#fff0c0', '#ffb63a', 0.3), ember = shop.lamp('#ff9a4a', '#ff4a10', 0.6);
  const outer = kit.own(new THREE.MeshBasicMaterial({ color: '#ffa23a', transparent: true, opacity: 0.9 })), inner = shop.light('#fff2c0');

  const dais = shop.group(root, (g) => {
    for (const [r, y, tone] of [[2.05, 0, 0], [1.72, 0.11, 1], [1.38, 0.22, 2]] as const) {
      shop.drum(g, r, r + 0.05, 0.12, [0, y, 0], PALE[tone], 8);
      for (let k = 0; k < 8; k++) {
        const a = ((k + 0.5) / 8) * Math.PI * 2;
        shop.slab(g, [0.05, 0.015, 0.24], [Math.sin(a) * (r - 0.13), y + 0.12, Math.cos(a) * (r - 0.13)], PALE[3], a);
      }
    }
    const ring = part(g, new THREE.TorusGeometry(1.1, 0.022, 4, 32), inlay, 0, 0.345, 0);
    ring.rotation.x = -Math.PI / 2;
    for (let k = 0; k < 8; k++) shop.slab(g, [0.05, 0.02, 0.28], [Math.sin(k * 0.785) * 0.9, 0.345, Math.cos(k * 0.785) * 0.9], inlay, k * 0.785);
  });
  const pillars = [-2.45, -1.75, 1.75, 2.45].map((a, k) => shop.group(root, (g) => {
    const x = Math.sin(a) * 1.78, z = Math.cos(a) * 1.78, tall = k % 3 ? 1.9 : 1.35;
    shop.slab(g, [0.42, 0.16, 0.42], [x, 0.2, z], PALE[1], a);
    shop.drum(g, 0.13, 0.17, tall, [x, 0.26, z], PALE[2], 9);
    shop.slab(g, [0.38, 0.12, 0.38], [x, 0.3 + tall, z], PALE[0], a);
    shop.drum(g, 0.2, 0.12, 0.14, [x, 0.36 + tall, z], inlay, 9);
  }));
  const pillarFires = [-2.45, -1.75, 1.75, 2.45].map((a, k) => ({ fire: shop.fire(pillars[k], [Math.sin(a) * 1.78, 0.48 + (k % 3 ? 1.9 : 1.35), Math.cos(a) * 1.78], 0.4, outer, inner), halo: shop.halo(pillars[k], '#ffb04a', 1.9, [Math.sin(a) * 1.78, 0.7 + (k % 3 ? 1.9 : 1.35), Math.cos(a) * 1.78]) }));
  const anvil = shop.group(root, (g) => {
    shop.drum(g, 0.44, 0.52, 0.22, [0, 0.33, 0.1], PALE[3], 8);
    shop.swept(g, [{ z: 0.52, w: 0.4, h: 0.26, y: -0.1 }, { z: 0.64, w: 0.22, h: 0.16, y: -0.1 }, { z: 0.8, w: 0.22, h: 0.16, y: -0.1 }, { z: 0.92, w: 0.44, h: 0.24, y: -0.1 }, { z: 1.12, w: 0.5, h: 0.25, y: -0.1 }], '#4b4a55', 10, 0.55).rotation.x = -Math.PI / 2;
    const beak = shop.swept(g, [{ z: 0, w: 0.2, h: 0.13 }, { z: 0.34, w: 0.13, h: 0.08, y: 0.02 }, { z: 0.62, w: 0.015, h: 0.015, y: 0.05 }], '#4b4a55', 8);
    beak.position.set(0.44, 1.02, 0.1);
    beak.rotation.y = Math.PI / 2;
    shop.slab(g, [0.98, 0.04, 0.46], [0, 1.13, 0.1], '#7d7c88');
    shop.crest(g, 0, 0.98, 0.335, 0.22, inlay, 0.04);
    shop.slab(g, [0.42, 0.035, 0.1], [-0.12, 1.165, 0.1], ember, 0.3);
  });
  const tools = shop.group(root, (g) => {
    shop.beam(g, [-0.78, 0.34, 0.35], [-0.5, 1.05, 0.2], 0.05, TIMBER[0]);
    shop.slab(g, [0.16, 0.16, 0.28], [-0.48, 1.12, 0.2], '#8d9098', 0.4);
    shop.drum(g, 0.2, 0.17, 0.3, [0.85, 0.32, -0.25], TIMBER[1], 9);
    shop.banner(g, 1.9, 1.15, 2.2, -0.4);
    shop.banner(g, -1.9, 1.15, 2.2, 0.4);
  });

  const suits = STANDS.map(() => armoury.suit());
  const racks = STANDS.map(([x, z, turn], k) => {
    const rack = new THREE.Group();
    rack.position.set(x, 0.1, z);
    rack.rotation.y = turn;
    root.add(rack);
    shop.group(rack, (g) => {
      shop.drum(g, 0.4, 0.46, 0.3, [0, 0, 0], PALE[k], 8);
      shop.drum(g, 0.42, 0.42, 0.03, [0, 0.27, 0], inlay, 8);
      shop.beam(g, [0, 0.3, -0.3], [0, 1.75, -0.3], 0.06);
      shop.beam(g, [-0.42, 1.28, -0.3], [0.42, 1.28, -0.3], 0.05);
    });
    suits[k].root.position.y = 0.3;
    suits[k].root.scale.setScalar(HERO_SIZE);
    rack.add(suits[k].root);
    return rack;
  });

  const plinth = shop.group(root, (g) => {
    shop.drum(g, 0.62, 0.74, 0.5, [0, 0.3, SPIRE_Z], PALE[1], 8);
    for (let k = 0; k < 4; k++) {
      const a = k * 1.571 + 0.785;
      shop.beam(g, [Math.sin(a) * 0.78, 0.1, SPIRE_Z + Math.cos(a) * 0.78], [Math.sin(a) * 0.24, 2.3, SPIRE_Z + Math.cos(a) * 0.24], 0.13, PALE[3]);
    }
  });
  const shaft = (from: number, to: number) => shop.group(root, (g) => {
    const at_ = (f: number) => ({ z: 0.8 + f * SPIRE, w: mix(0.36, 0.05, f ** 0.8), h: mix(0.36, 0.05, f ** 0.8) });
    const body = shop.swept(g, [at_(from), at_(mix(from, to, 0.5)), at_(to)], PALE[0], 8);
    body.rotation.x = -Math.PI / 2;
    body.position.z = SPIRE_Z;
    for (const f of [from, mix(from, to, 0.5)]) {
      const { z, w } = at_(f);
      shop.drum(g, w + 0.05, w + 0.07, 0.09, [0, z, SPIRE_Z], inlay, 8);
    }
    for (let k = 0; k < 4; k++) for (let n = 0; n < 3; n++) {
      const f = mix(from, to, (n + 0.6) / 3.2), { z, w } = at_(f), a = k * 1.571;
      const slit = shop.slab(g, [0.05, 0.3 - f * 0.14, 0.03], [Math.sin(a) * (w * 0.96), z, SPIRE_Z + Math.cos(a) * (w * 0.96)], hum, a);
      slit.castShadow = false;
    }
  });
  const spire = [shaft(0, 0.36), shaft(0.36, 0.7), shaft(0.7, 1)];
  const crown = new THREE.Group();
  crown.position.set(0, 0.8 + SPIRE, SPIRE_Z);
  root.add(crown);
  const star = shop.group(crown, (g) => {
    part(g, new THREE.OctahedronGeometry(0.2, 0).scale(0.75, 1.7, 0.75), hum, 0, 0.36, 0).castShadow = false;
    shop.drum(g, 0.1, 0.04, 0.1, [0, 0, 0], inlay, 6);
  });
  const rings = [[0.62, -0.75], [0.46, -1.7], [0.74, -3]].map(([r, y], k) => {
    const hoop = shop.group(crown, (g) => {
      part(g, new THREE.TorusGeometry(r, 0.035, 5, 28), inlay).rotation.x = Math.PI / 2;
      for (let n = 0; n < 4; n++) part(g, new THREE.OctahedronGeometry(0.075, 0), hum, Math.sin(n * 1.571) * r, 0, Math.cos(n * 1.571) * r);
    });
    hoop.position.y = y;
    return { hoop, y, k };
  });
  const beacon = shop.halo(crown, '#ffd27a', 5, [0, 0.36, 0]);

  let called = 0, age = 0, thread = 0;
  const spin = Math.sin(face), turn = Math.cos(face), stands = STANDS.map(([x, z]) => ({ x: at.x + x * turn + z * spin, z: at.z - x * spin + z * turn }));
  const spireAt = { x: at.x + SPIRE_Z * spin, z: at.z + SPIRE_Z * turn };

  return {
    root,
    armoury,
    suits,
    stands,
    tip: 0.8 + SPIRE,
    pool: '#ffc15a',
    call(strength) {
      called = strength;
    },
    courses: [
      { at: 0, body: dais },
      ...pillars.map((body, k) => ({ at: 0.22 + k * 0.12, body, drop: 1.2 })),
      { at: 0.7, body: tools },
      { at: 0.84, body: anvil, drop: 1.6 },
      ...racks.map((body, k) => ({ at: 1.2 + k * 0.3, body, drop: 0.8 })),
      { at: 2.05, body: plinth },
      ...spire.map((body, k) => ({ at: 2.26 + k * 0.22, body, drop: 1.4 })),
      { at: 2.88, body: crown, drop: 0.8 },
    ],
    update(dt, now, { progress, complete, alarm }) {
      age += dt;
      const dark = realm.nightF, ready = Number(complete), storm = Math.max(realm.weather.wet, called), throb = 0.5 + 0.5 * Math.sin(age * (3 + storm * 5));
      const power = ramp(progress, 2.2, 3) * 0.35 + ready * (0.45 + throb * 0.35) + storm * 0.6 * ready + alarm + called;
      hum.emissiveIntensity = 0.25 + power * (0.8 + dark * 0.8);
      inlay.emissiveIntensity = 0.3 + dark * 0.8 + called * 0.6;
      armoury.gild(dark);
      ember.emissiveIntensity = 0.7 + 0.35 * Math.sin(now / 240);
      beacon.material.opacity = star.parent.visible ? Math.min(0.85, power * (0.18 + dark * 0.4)) : 0;
      for (const { fire, halo } of pillarFires) {
        const strength = fire.root.parent.visible ? 0.5 + dark * 0.5 : 0;
        fire.burn(now, strength);
        halo.material.opacity = strength * (0.06 + dark * 0.4);
      }
      if (crown.visible) for (const { hoop, y, k } of rings) {
        hoop.rotation.y += dt * (0.5 + k * 0.25 + storm * 2.4 + ready) * (k % 2 ? -1 : 1);
        hoop.rotation.x = Math.sin(age * 0.7 + k) * 0.16;
        hoop.position.y = y + Math.sin(age * 1.1 + k * 2) * 0.09;
      }
      if (realm.reduced || !crown.visible) return;
      thread += dt * (ready * 7 + storm * 10);
      if (thread < 1) return;
      thread = 0;
      const a = realm.rr(0, Math.PI * 2), h = realm.rr(1.5, SPIRE);
      realm.emit(spireAt.x + Math.sin(a) * 0.5, h, spireAt.z + Math.cos(a) * 0.5, { n: 1, color: ['#fff4c8', '#ffce6a', livery.secondary], v: 0.05, vy: [1.2, 2.4], size: 0.05, life: [0.6, 1.2], grav: -1, glow: true, fall: true, spread: 0.1 });
    },
  };
}
