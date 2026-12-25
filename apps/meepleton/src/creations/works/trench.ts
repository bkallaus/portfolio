
import { mix, ramp } from '../../beasts/track.ts';
import type { Point } from '../../realm.ts';
import { EARTH, STONE, TIMBER, type Workshop } from '../craft.ts';
import type { Monument } from '../masonry.ts';
import { openHollow } from './hollow.ts';

export type Trench = Monument & { open(strength: number): void; tapping(): number };

const LONG = 1.75, WIDE = 1.2, DEPTH = 2.4, TAP = 3.4;
const BONE = '#d8ceb2', AGED = '#b3a582';
const KNOCKS = [0, 0.32, 0.64, 1.5];

const RIM: [number, number][] = Array.from({ length: 18 }, (_, k) => {
  const a = (k / 18) * Math.PI * 2, wobble = 1 + Math.sin(k * 5.3) * 0.055;
  return [Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62 * LONG * wobble, Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * WIDE * wobble];
});

export function digTrench(shop: Workshop, at: Point, face: number): Trench {
  const { realm, kit } = shop, { THREE, part } = realm, root = kit.show(new THREE.Group());
  root.position.set(at.x, 0, at.z);
  root.rotation.y = face;
  const green = shop.lamp('#b8ff9a', '#3fe05a', 0.5), bile = shop.light('#4dff6a'), sockets = shop.light('#0d1a0c');
  const outer = kit.own(new THREE.MeshBasicMaterial({ color: '#3fe060', transparent: true, opacity: 0.88 })), inner = shop.light('#e6ffd8');

  const hollow = openHollow(realm, kit, RIM, DEPTH), pit = new THREE.Group();
  pit.add(hollow.root);
  root.add(pit);
  shop.group(pit, (g) => {
    RIM.forEach(([x, z], k) => {
      const out = 1.16 + realm.hash(k, 1, 73) * 0.12, big = 0.2 + realm.hash(k, 2, 74) * 0.14;
      shop.rock(g, [big * 1.15, big * 0.62, big], [x * out, 0.05, z * out * 1.06], EARTH[k % 3]);
    });
  });
  const heaps = shop.group(root, (g) => {
    for (const [x, z, big] of [[-1.7, -1.35, 0.62], [-1.05, -1.62, 0.42], [1.75, -1.25, 0.5]]) shop.rock(g, [big, big * 0.7, big * 0.9], [x, 0.1, z], EARTH[big > 0.5 ? 1 : 0]);
    for (const [x, z, a] of [[-1.5, -1.1, 0.4], [1.6, -1, 1.9], [-0.9, -1.4, 2.6]]) {
      const shovel = new THREE.Group();
      shovel.position.set(x, 0.2, z);
      shovel.rotation.set(0.2, a, 0.25);
      g.add(shovel);
      shop.beam(shovel, [0, 0.1, 0], [0, 0.72, 0], 0.03);
      shop.slab(shovel, [0.13, 0.17, 0.025], [0, 0.04, 0], '#6f747a');
    }
    shop.banner(g, 1.85, 1.35, 2);
    shop.banner(g, -1.85, 1.35, 2);
  });
  const shoring = shop.group(root, (g) => {
    for (const x of [-1.5, -0.75, 0, 0.75, 1.5]) for (const s of [-1, 1]) shop.beam(g, [x, -0.7, s * 1.17], [x, 0.4, s * 1.25], 0.11, TIMBER[2]);
    for (const x of [-1.2, 1.2]) shop.beam(g, [x, 0.3, -1.35], [x, 0.3, 1.35], 0.11, TIMBER[0]);
    for (const s of [-1, 1]) shop.beam(g, [-1.65, 0.24, s * 1.24], [1.65, 0.24, s * 1.24], 0.07, TIMBER[1]);
  });
  for (const mesh of shoring.children) mesh.renderOrder = 3;
  const ladders = shop.group(root, (g) => {
    shop.ladder(g, [1.02, -1.5, 0.35], [1.42, 0.55, 0.35], [0, 0, 1]);
    shop.ladder(g, [-1.02, -1.6, -0.25], [-1.42, 0.5, -0.25], [0, 0, 1]);
  });
  for (const mesh of ladders.children) mesh.renderOrder = 3;

  const lanterns = [[-2.05, 0.55], [-0.6, 1.75], [0.6, -1.75], [2.05, 0.3], [-1.15, -1.65], [1.35, 1.65]].map(([x, z], k) => {
    const post = new THREE.Group(), swing = new THREE.Group(), tall = 1.15 + (k % 3) * 0.24, inward = Math.atan2(-x, -z);
    post.position.set(x, 0, z);
    post.rotation.y = inward;
    root.add(post);
    const frame = shop.group(post, (g) => {
      shop.beam(g, [0, 0, 0], [0, tall, 0], 0.07, '#3e3631');
      shop.beam(g, [0, tall - 0.05, -0.08], [0, tall + 0.08, 0.42], 0.05, '#3e3631');
      shop.rock(g, [0.14, 0.1, 0.14], [0, 0.02, 0], STONE[2]);
    });
    swing.position.set(0, tall + 0.06, 0.38);
    frame.add(swing);
    shop.group(swing, (g) => {
      shop.drum(g, 0.1, 0.075, 0.16, [0, -0.36, 0], green, 6);
      shop.drum(g, 0.02, 0.12, 0.08, [0, -0.2, 0], '#2e2a2c', 6);
      shop.drum(g, 0.09, 0.09, 0.03, [0, -0.39, 0], '#2e2a2c', 6);
      shop.beam(g, [0, -0.13, 0], [0, 0, 0], 0.015, '#2e2a2c');
    });
    return { post, swing, halo: shop.halo(swing, '#48ff70', 2.3, [0, -0.28, 0]), k };
  });
  const bones = shop.group(root, (g) => {
    for (let k = 0; k < 6; k++) {
      const rib = part(g, new THREE.TorusGeometry(0.5 - Math.abs(k - 2.5) * 0.05, 0.035, 5, 10, Math.PI * 0.62), k % 2 ? BONE : AGED, -1.95, 0.02, -0.75 + k * 0.24);
      rib.rotation.z = 0.35;
    }
    for (let k = 0; k < 7; k++) {
      const x = 1.35 + realm.hash(k, 1, 75) * 0.75, z = -0.7 + realm.hash(k, 2, 76) * 1.3, bone = shop.drum(g, 0.03, 0.03, 0.34, [x, 0.06, z], k % 2 ? BONE : AGED, 5);
      bone.rotation.set(Math.PI / 2, 0, k * 1.3);
    }
  });

  const grave = new THREE.Group(), giant = new THREE.Group(), cranium = new THREE.Group(), jaw = new THREE.Group();
  giant.position.set(0, -0.78, -0.05);
  giant.scale.setScalar(1.22);
  cranium.rotation.x = -0.62;
  giant.add(cranium);
  grave.add(giant);
  root.add(grave);
  shop.group(cranium, (g) => {
    part(g, new THREE.SphereGeometry(0.78, 14, 10).scale(0.98, 0.92, 1.04), BONE, 0, 0.2, -0.08);
    shop.rock(g, [0.62, 0.16, 0.24], [0, 0.18, 0.62], AGED);
    shop.rock(g, [0.42, 0.24, 0.3], [0, -0.32, 0.55], BONE);
    for (const s of [-1, 1]) {
      const socket = part(g, new THREE.SphereGeometry(0.2, 10, 8).scale(1.05, 1.1, 0.6), sockets, s * 0.28, -0.03, 0.66);
      socket.castShadow = false;
      shop.rock(g, [0.18, 0.1, 0.2], [s * 0.46, -0.22, 0.52], AGED);
      shop.tusk(g, [[s * 0.55, 0.4, -0.1], [s * 1.05, 0.52, -0.15], [s * 1.38, 0.95, -0.05], [s * 1.3, 1.5, 0.15]], 0.19, AGED);
    }
    part(g, new THREE.ConeGeometry(0.09, 0.2, 3), sockets, 0, -0.18, 0.82).rotation.x = Math.PI;
    for (let k = -3; k <= 3; k++) shop.slab(g, [0.085, 0.17, 0.09], [k * 0.105, -0.52, 0.74 - Math.abs(k) * 0.035], k % 2 ? BONE : AGED);
    for (let k = 0; k < 5; k++) shop.slab(g, [0.03, 0.02, 0.3 - k * 0.03], [0.24 + (k % 2) * 0.05, 0.98 - k * 0.06, 0.02 + k * 0.17], '#8d8063', 0.4 - (k % 2) * 0.9);
  });
  const eyes = [-1, 1].map((s) => {
    const eye = part(cranium, kit.own(new THREE.OctahedronGeometry(0.1, 1)), bile, s * 0.28, -0.03, 0.76);
    eye.castShadow = false;
    return eye;
  });
  jaw.position.set(0, -0.55, 0.3);
  cranium.add(jaw);
  shop.group(jaw, (g) => {
    shop.rock(g, [0.42, 0.13, 0.36], [0, -0.16, 0.18], AGED);
    for (let k = -2; k <= 2; k++) shop.slab(g, [0.08, 0.14, 0.08], [k * 0.11, 0, 0.47 - Math.abs(k) * 0.03], BONE);
  });
  giant.traverse((o) => { o.renderOrder = 3; });
  const chains = shop.group(root, (g) => {
    for (const s of [-1, 1]) {
      shop.beam(g, [s * 2.35, 0, -0.95], [s * 2.05, 3, -0.3], 0.14, TIMBER[0]);
      shop.beam(g, [s * 2.35, 0, 0.75], [s * 2.05, 3, 0.06], 0.14, TIMBER[2]);
      for (let k = 0; k < 8; k++) {
        const link = part(g, new THREE.TorusGeometry(0.075, 0.02, 4, 8).scale(0.7, 1.25, 1), '#4a4650', s * mix(1.75, 1.25, k / 7.5), mix(2.85, 0.75, k / 7.5), -0.12);
        link.rotation.y = k % 2 ? 1.2 : 0;
      }
    }
    shop.beam(g, [-2.3, 3, -0.12], [2.3, 3, -0.12], 0.16, TIMBER[1]);
    shop.crest(g, 0, 3, 0, 0.5, green, 0.05);
  });
  const fires = [-1, 1].map((s) => ({ fire: shop.fire(chains, [s * 2.15, 3.12, -0.12], 0.6, outer, inner), halo: shop.halo(chains, '#48ff70', 2.6, [s * 2.15, 3.4, -0.12]) }));

  let opened = 0, clock = 0, knock = 0;
  return {
    root,
    pool: '#3fdc5a',
    courses: [
      { at: 0, body: pit },
      { at: 0.25, body: heaps },
      { at: 0.55, body: shoring },
      { at: 0.85, body: ladders },
      ...lanterns.map(({ post }, k) => ({ at: 1.04 + k * 0.15, body: post, drop: 0.4 })),
      { at: 1.6, body: bones },
      { at: 2.1, body: grave },
      { at: 2.55, body: chains, drop: 1 },
    ],
    open(strength) {
      opened = strength;
    },
    tapping: () => knock,
    update(dt, now, { progress, complete, away, alarm }) {
      const dark = realm.nightF, was = clock, heard = progress > 2.1 && !away;
      clock = (clock + dt) % TAP;
      knock = Math.max(0, knock - dt * 2.6);
      if (heard) for (const beat of KNOCKS) if (was < beat && clock >= beat) {
        knock = complete ? 1 : 0.6;
        realm.ripple(at.x, at.z, complete ? 3.4 : 2.4, 0.7);
        if (!realm.reduced) realm.emit(at.x, 0.12, at.z, { n: complete ? 8 : 4, color: ['#5a4433', '#6b523c', '#8f877b'], spread: 1.3, v: 0.2, vy: [0.7, 1.5], size: 0.05, life: [0.3, 0.6], grav: 7 });
      }
      const seep = ramp(progress, 1, 2) * 0.35 + ramp(progress, 2, 3) * 0.25 + alarm * 0.5 + opened;
      hollow.tint(1 - dark, Math.min(1.3, seep * (0.75 + 0.25 * Math.sin(now / 700)) + knock * 0.5));
      green.emissiveIntensity = 0.45 + dark * 0.9 + knock * 0.4 + opened;
      for (const { post, swing, halo, k } of lanterns) {
        swing.rotation.x = Math.sin(now / 900 + k * 1.7) * 0.1 + knock * Math.sin(now / 40 + k) * 0.12;
        halo.material.opacity = post.visible ? (0.12 + dark * 0.55) * (0.85 + 0.15 * Math.sin(now / 130 + k * 3)) + knock * 0.2 : 0;
      }
      const stare = complete && !away ? 0.7 + 0.3 * Math.sin(now / 500) + knock * 0.5 : knock * 0.8 + opened;
      for (const eye of eyes) eye.scale.setScalar(Math.max(0.01, stare));
      bile.color.setRGB(0.25 + knock * 0.4, 1, 0.38 + knock * 0.3);
      jaw.rotation.x = knock * 0.16 + opened * 0.5;
      giant.position.y = -0.95 + ramp(progress, 2.1, 3) * 0.85 + knock * 0.035;
      for (const { fire, halo } of fires) {
        const strength = chains.visible ? 0.65 + dark * 0.35 + knock * 0.3 + opened : 0;
        fire.burn(now, strength);
        halo.material.opacity = strength * (0.1 + dark * 0.35);
      }
      if (realm.reduced || progress < 1.1 || !realm.chance(dt * (1.6 + seep * 7))) return;
      realm.emit(at.x, 0.1, at.z, { n: 1, color: ['#7dff8a', '#c8ffb8', '#3fdc5a'], spread: 1, v: 0.08, vy: [0.35, 0.9], size: 0.055, life: [1, 2], grav: -0.1, glow: true, fall: true });
    },
  };
}
