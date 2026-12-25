import type * as Three from 'three';
import { loft } from '../../beasts/kit.ts';
import { mix, ramp } from '../../beasts/track.ts';
import type { Point } from '../../realm.ts';
import { type Fire, STONE, type Vec, type Workshop } from '../craft.ts';
import type { Monument } from '../masonry.ts';

export type Horn = Monument & { blow(strength: number): void; mouth: Vec };

const MENHIRS = 9, GAP = 0.62;
const LENGTH = 4.3, CURVE = 1.25;

const along = (f: number) => ({ z: mix(-2, LENGTH - 2, f), y: 0.95 + CURVE * f * f * 1.35 - 0.35 * Math.sin(f * Math.PI), r: 0.07 + 0.2 * f + 0.62 * f ** 5 });

export function raiseHorn(shop: Workshop, at: Point, face: number): Horn {
  const { realm, kit, livery } = shop, { THREE, part } = realm, root = kit.show(new THREE.Group());
  root.position.set(at.x, 0, at.z);
  root.rotation.y = face;
  const runes = shop.lamp('#bfeaff', '#2f8fff', 0.2), veins = shop.lamp('#a9dcff', '#2a7fe8', 0.1), bronze = shop.lamp('#b07a3a', '#5a2c08', 0.25), throat = shop.light('#0c1830');
  const outer = kit.own(new THREE.MeshBasicMaterial({ color: '#2f86ff', transparent: true, opacity: 0.88 })), inner = shop.light('#dff6ff');

  const pad = shop.group(root, (g) => {
    shop.drum(g, 1.95, 2.1, 0.1, [0, 0, 0], '#5b5650', 16);
    shop.drum(g, 1.45, 1.55, 0.09, [0, 0.08, 0], '#6d6860', 16);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      shop.slab(g, [0.42, 0.05, 0.2], [Math.sin(a) * 1.78, 0.1, Math.cos(a) * 1.78], STONE[k % 4], a);
    }
  });
  const coil = shop.group(root, (g) => {
    for (let k = 0; k < 26; k++) {
      const a = k * 0.42, r = 0.3 + k * 0.042;
      const scale = shop.slab(g, [0.19, 0.02, 0.07 + k * 0.002], [Math.sin(a) * r, 0.18, Math.cos(a) * r], veins, a + 0.1);
      scale.castShadow = false;
    }
  });

  const menhirs = Array.from({ length: MENHIRS }, (_, k) => {
    const a = GAP + (k / (MENHIRS - 1)) * (Math.PI * 2 - GAP * 2), tall = 1.7 + 0.75 * realm.hash(k, 1, 61) + (k % 4 === 0 ? 0.5 : 0);
    const stone = new THREE.Group();
    stone.position.set(Math.sin(a) * 1.92, 0, Math.cos(a) * 1.92);
    stone.rotation.y = a + Math.PI;
    root.add(stone);
    return { stone, tall, k };
  });
  for (const { stone, tall, k } of menhirs) shop.group(stone, (g) => {
    const lean = (realm.hash(k, 2, 62) - 0.5) * 0.2, wide = 0.3 + realm.hash(k, 3, 63) * 0.06;
    part(g, loft(realm, [{ z: 0, w: wide * 1.12, h: 0.2 }, { z: tall * 0.35, w: wide, h: 0.17, x: lean * 0.3 }, { z: tall * 0.82, w: wide * 0.8, h: 0.14, x: lean * 0.8 }, { z: tall, w: wide * 0.42, h: 0.09, x: lean }], { sides: 7, boxy: 0.55 }).rotateX(-Math.PI / 2), STONE[k % 4]);
    shop.rock(g, [0.2, 0.08, 0.16], [0.2, 0.05, 0.12], '#5f7a48');
    for (let n = 0; n < 4; n++) {
      const y = tall * (0.3 + n * 0.13), x = lean * (y / tall);
      for (const [dx, dy, w, h] of [[0, 0, 0.035, 0.15], [n % 2 ? 0.05 : -0.05, 0.05, 0.1, 0.03]]) {
        const mark = shop.slab(g, [w, h, 0.05], [x + dx, y + dy, 0.165 - n * 0.008], runes);
        mark.rotation.z = n % 3 ? 0.25 : -0.3;
        mark.castShadow = false;
      }
    }
  });
  const gate = shop.group(root, (g) => {
    for (const s of [-1, 1]) {
      shop.slab(g, [0.42, 2.6, 0.36], [s * 0.82, 1.3, -1.92], STONE[1]);
      shop.rock(g, [0.3, 0.12, 0.28], [s * 0.86, 0.1, -1.92], '#5f7a48');
    }
    shop.slab(g, [2.5, 0.38, 0.46], [0, 2.78, -1.92], STONE[0]).rotation.z = 0.02;
    shop.crest(g, 0, 2.78, -1.68, 0.36, runes, 0.05);
    shop.banner(g, 1.35, -2.02, 2.2);
    shop.banner(g, -1.35, -2.02, 2.2);
  });

  const fires: { fire: Fire; halo: Three.Sprite; x: number; z: number }[] = [];
  const braziers = Array.from({ length: 6 }, (_, k) => {
    const a = GAP * 0.9 + ((k + 0.5) / 6) * (Math.PI * 2 - GAP * 1.8), x = Math.sin(a) * 2.28, z = Math.cos(a) * 2.28, bowl = new THREE.Group();
    bowl.position.set(x, 0, z);
    root.add(bowl);
    shop.group(bowl, (g) => {
      for (const b of [0, 2.1, 4.2]) shop.beam(g, [Math.sin(b) * 0.26, 0, Math.cos(b) * 0.26], [Math.sin(b) * 0.1, 0.95, Math.cos(b) * 0.1], 0.045, '#38343c');
      shop.drum(g, 0.34, 0.17, 0.2, [0, 0.9, 0], '#38343c', 9);
      shop.drum(g, 0.36, 0.36, 0.045, [0, 1.08, 0], livery.primary, 9);
      shop.drum(g, 0.27, 0.27, 0.03, [0, 1.1, 0], runes, 8);
    });
    fires.push({ fire: shop.fire(bowl, [0, 1.1, 0], 0.85, outer, inner), halo: shop.halo(bowl, '#3f8fff', 3, [0, 1.45, 0]), x, z });
    return bowl;
  });

  const cradle = shop.group(root, (g) => {
    for (const f of [0.22, 0.56, 0.8]) {
      const { z, y, r } = along(f), top = y - r * 0.7;
      for (const s of [-1, 1]) shop.beam(g, [s * (0.36 + top * 0.2), 0.14, z], [s * r * 0.85, top + 0.1, z], 0.13, '#4d3a30');
      shop.beam(g, [-r, top - 0.02, z], [r, top - 0.02, z], 0.11, '#4d3a30');
      shop.beam(g, [-0.34 - top * 0.1, top * 0.45, z], [0.34 + top * 0.1, top * 0.45, z], 0.06, '#5d4636');
    }
  });
  const length = (from: number, to: number, paint: string, n: number) => shop.group(root, (g) => {
    const rings = Array.from({ length: n + 1 }, (_, k) => {
      const { z, y, r } = along(mix(from, to, k / n));
      return { z, y, w: r, h: r };
    });
    shop.swept(g, rings, paint, 12);
    for (const f of [from, to]) {
      const { z, y, r } = along(f);
      shop.swept(g, [{ z: z - 0.05, y, w: r + 0.035, h: r + 0.035 }, { z: z + 0.05, y, w: r + 0.045, h: r + 0.045 }], bronze, 12);
    }
    for (let k = 1; k < n * 2; k++) {
      const { z, y, r } = along(mix(from, to, k / (n * 2)));
      for (const s of [-1, 1]) {
        const mark = shop.slab(g, [0.03, 0.09 + r * 0.16, 0.05], [s * (r + 0.006), y + (k % 2) * 0.06, z], runes);
        mark.castShadow = false;
      }
    }
  });
  const pipe = length(0, 0.42, '#cdbb93', 4), belly = length(0.42, 0.78, '#c3ae82', 4), bell = length(0.78, 1, '#bda576', 5);
  shop.group(bell, (g) => {
    const { z, y, r } = along(1);
    const dark = part(g, new THREE.CircleGeometry(r * 0.93, 14), throat, 0, y, z + 0.052);
    dark.castShadow = false;
    shop.crest(g, 0, y + r + 0.3, z - 0.1, 0.42, bronze, 0.08);
    for (const s of [-1, 1]) for (const lift of [0.2, 0.75]) {
      const a = s * (0.6 + lift), spike = part(g, new THREE.ConeGeometry(0.06, 0.34, 5).translate(0, 0.17, 0), bronze, Math.sin(a) * r, y + Math.cos(a) * r, z - 0.06);
      spike.rotation.z = -a;
    }
  });
  const end = along(1), breath = shop.halo(bell, '#4f9dff', 3.4, [0, end.y, end.z + 0.3]);

  let blast = 0, spark = 0;
  return {
    root,
    pool: '#3f8fff',
    mouth: [0, end.y, end.z],
    courses: [
      { at: 0, body: pad },
      ...menhirs.map(({ stone }, k) => ({ at: 0.14 + (((k * 4) % MENHIRS) / MENHIRS) * 0.68, body: stone, drop: 1.6 })),
      { at: 0.88, body: gate, drop: 1.2 },
      { at: 1.02, body: coil },
      ...braziers.map((body, k) => ({ at: 1.2 + k * 0.13, body, drop: 0.5 })),
      { at: 2.06, body: cradle },
      { at: 2.3, body: pipe, drop: 1.4 },
      { at: 2.6, body: belly, drop: 1.6 },
      { at: 2.88, body: bell, drop: 1.8 },
    ],
    blow(strength) {
      blast = strength;
    },
    update(dt, now, { progress, complete, alarm }) {
      const dark = realm.nightF, ready = Number(complete), wave = 0.5 + 0.5 * Math.sin(now / 620);
      const lit = ramp(progress, 0.9, 1.1) * 0.3 + ramp(progress, 1.9, 2) * 0.25 + ready * (0.35 + wave * 0.4) + alarm + blast;
      runes.emissiveIntensity = 0.12 + lit * (0.7 + dark * 0.9);
      veins.emissiveIntensity = 0.1 + lit * (0.5 + dark * 0.8);
      bronze.emissiveIntensity = 0.22 + dark * 0.2 + blast * 0.8;
      throat.color.setRGB(0.05 + blast * 0.6, 0.09 + ready * 0.12 * wave + blast * 0.85, 0.2 + ready * 0.35 * wave + blast);
      breath.material.opacity = ready * wave * 0.22 * (0.5 + dark) + blast * 0.8;
      for (const { fire, halo } of fires) {
        const strength = halo.parent.visible ? (0.62 + dark * 0.38) * (complete ? 1.15 : 1) + blast * 0.7 : 0;
        fire.burn(now, strength);
        halo.material.opacity = strength * (0.12 + dark * 0.42);
      }
      spark += dt * (complete ? 5 : 2.4) * Number(progress > 1.2);
      if (spark < 1 || realm.reduced) return;
      spark = 0;
      const { fire, x, z } = realm.pick(fires);
      if (fire.root.visible) realm.emit(at.x + x * Math.cos(face) + z * Math.sin(face), 1.3, at.z - x * Math.sin(face) + z * Math.cos(face), { n: 1, color: ['#8fd0ff', '#dff6ff', '#3f8fff'], v: 0.1, vy: [0.5, 1.1], size: 0.05, life: [0.8, 1.6], grav: -0.2, glow: true, fall: true });
    },
  };
}
