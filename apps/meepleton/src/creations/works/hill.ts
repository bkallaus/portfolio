import type * as Three from 'three';
import { easeStance, NEUTRAL } from '../../beasts/strut.ts';
import { carveTitan, type Stance, type Titan } from '../../beasts/titanModel.ts';
import { mix, ramp } from '../../beasts/track.ts';
import type { Point } from '../../realm.ts';
import { EARTH, STONE, TIMBER, type Vec, type Workshop } from '../craft.ts';
import type { Glimpse, Monument } from '../masonry.ts';

export const HILL_SIZE = 2.15;

export type Hill = Monument & { titan: Titan; stance: Stance; gleam(power: number): void; scaffold: Three.Group[] };

export function raiseHill(shop: Workshop, at: Point, face: number): Hill {
  const { realm, kit } = shop, { THREE } = realm, root = kit.show(new THREE.Group());
  root.position.set(at.x, 0, at.z);
  root.rotation.y = face;
  const titan = carveTitan(realm, kit, { stone: '#8c877c', pale: '#a8a192', dark: '#67635b', shade: '#2a2c34', bloom: ['#cdb9a0', '#c98f78', '#d8c98a'], crest: shop.crest });
  titan.root.position.set(at.x, 0.14, at.z);
  titan.root.rotation.y = face;
  titan.root.scale.setScalar(HILL_SIZE);
  for (const bird of titan.birds) bird.visible = false;
  titan.lids.visible = true;

  const pad = shop.group(root, (g) => {
    shop.drum(g, 1.72, 1.95, 0.14, [0, 0, 0], EARTH[0], 11);
    for (let k = 0; k < 15; k++) {
      const a = k * 0.42, r = k % 2 ? 1.55 : 0.9;
      shop.slab(g, [0.62, 0.07, 0.5], [Math.sin(a * 2.1) * r, 0.14, Math.cos(a * 2.1) * r], STONE[k % 4], a);
    }
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * Math.PI * 2;
      shop.rock(g, [0.2, 0.15, 0.2], [Math.sin(a) * 1.82, 0.08, Math.cos(a) * 1.82]);
    }
  });
  const yard = shop.group(root, (g) => {
    for (const [x, z, n] of [[-1.55, 1.35, 5], [1.62, -1.3, 4]] as const) for (let k = 0; k < n; k++) shop.slab(g, [0.3, 0.2, 0.24], [x + (k % 3) * 0.3 - 0.3 + (k > 2 ? 0.15 : 0), 0.1 + (k > 2 ? 0.2 : 0), z], STONE[(k + 1) % 4], k * 0.1);
    shop.banner(g, 1.75, 1.6, 2.1);
    shop.banner(g, -1.75, -1.6, 2.1);
  });

  const SIDE = 2.55, BACK = 1.85;
  const POSTS: [number, number][] = [[-SIDE, -1.05], [-SIDE, 1.15], [SIDE, -1.05], [SIDE, 1.15], [-0.8, -BACK], [0.8, -BACK]];
  const deck = (g: Three.Group, y: number, skip: number) => {
    const plank = (x: number, z: number, w: number, d: number) => {
      if (w > d) for (let k = 0; k < 3; k++) shop.slab(g, [w, 0.05, d / 3 - 0.02], [x, y, z + (k - 1) * d / 3], TIMBER[(k + skip) % 3]);
      else for (let k = 0; k < 3; k++) shop.slab(g, [w / 3 - 0.02, 0.05, d], [x + (k - 1) * w / 3, y, z], TIMBER[(k + skip) % 3]);
    };
    plank(0, -BACK + 0.1, SIDE * 2, 0.44);
    plank(-SIDE, -0.1, 0.44, 2.9);
    plank(SIDE, -0.1, 0.44, 2.9);
  };
  const tier = (low: number, high: number, turn: number) => shop.group(root, (g) => {
    for (const [x, z] of POSTS) shop.beam(g, [x, low, z], [x, high + 0.42, z], 0.09);
    for (const x of [-SIDE, SIDE]) {
      shop.beam(g, [x, low + 0.1, -1.05], [x, high - 0.1, 1.15], 0.045);
      shop.beam(g, [x, high + 0.34, -1.05], [x, high + 0.34, 1.15], 0.04);
    }
    shop.beam(g, [-SIDE, low + 0.1, -BACK], [-0.3, high - 0.1, -BACK], 0.045);
    shop.beam(g, [SIDE, low + 0.1, -BACK], [0.3, high - 0.1, -BACK], 0.045);
    deck(g, high, turn);
    const side = turn % 2 ? 1 : -1;
    shop.ladder(g, [side * (SIDE + 0.3), low, 0.8], [side * (SIDE + 0.2), high + 0.3, 0.1], [0, 0, 1]);
  });
  const lower = tier(0, 1.55, 0), middle = tier(1.6, 3.05, 1), upper = tier(3.1, 4.5, 0);

  const crane = (x: number, z: number, base: number, reach: number) => {
    const mount = new THREE.Group(), swing = new THREE.Group(), load = new THREE.Group();
    mount.position.set(x, base, z);
    root.add(mount);
    const mast = shop.group(mount, (g) => {
      shop.beam(g, [0, 0, 0], [0, 1.5, 0], 0.12);
      for (const a of [0.5, 2.6, 4.7]) shop.beam(g, [Math.sin(a) * 0.38, 0, Math.cos(a) * 0.38], [0, 0.75, 0], 0.05);
    });
    swing.position.y = 1.42;
    mast.add(swing);
    shop.group(swing, (g) => {
      shop.beam(g, [0, 0, -0.55], [0, 0.62, reach], 0.085);
      shop.beam(g, [0, 0, 0], [0, 0.75, 0], 0.07);
      shop.rope(g, [0, 0.75, 0], [0, 0.62, reach]);
      shop.rope(g, [0, 0.75, 0], [0, 0.03, -0.5]);
      shop.slab(g, [0.3, 0.26, 0.26], [0, -0.1, -0.55], STONE[2]);
    });
    load.position.set(0, 0.6, reach);
    swing.add(load);
    const line = shop.group(load, (g) => shop.rope(g, [0, 0, 0], [0, -1, 0]));
    const block = shop.group(load, (g) => {
      shop.slab(g, [0.42, 0.3, 0.34], [0, -0.16, 0], STONE[1]);
      shop.beam(g, [-0.24, -0.16, 0.18], [0.24, -0.16, 0.18], 0.025, '#b09a72');
      shop.beam(g, [0, 0.16, 0], [0, 0, 0], 0.025, '#b09a72');
    });
    return { mount, swing, line, block, pace: 0.33 + base * 0.03 };
  };
  const cranes = [crane(-2.15, 1.75, 0.05, 1.7), crane(SIDE, -1.5, 3.1, 1.6), crane(-SIDE, -1.5, 4.5, 1.7)];
  const LANTERNS: Vec[] = [[SIDE, 1.35, 1.22], [-SIDE, 1.35, 1.22], [SIDE, 2.85, 1.22], [-SIDE, 2.85, 1.22], [-0.8, 4.3, -BACK], [0.8, 4.3, -BACK]];
  const lanterns = shop.lamp('#ffd9a0', '#ff9a3c', 0.2), glows: Three.Sprite[] = [];
  const lights = shop.group(root, (g) => {
    for (const spot of LANTERNS) shop.slab(g, [0.12, 0.17, 0.12], spot, lanterns);
  });
  for (const spot of LANTERNS) glows.push(shop.halo(lights, '#ffb35a', 1.7, spot));

  const { feet, shins, thighs, pelvis, torso, arms, head } = titan.limbs;
  const stance: Stance = { ...NEUTRAL }, aim: Stance = { ...NEUTRAL };
  const gaze = shop.halo(head, '#7fe6ff', 1.5, [0, 0.2, 0.42]), heart = shop.halo(torso, '#5fd4ff', 1.9, [0, 0.6, 0.62]);
  const gleam = (power: number) => {
    const bright = power * (0.1 + realm.nightF * 0.5);
    gaze.material.opacity = Math.min(0.75, bright);
    heart.material.opacity = Math.min(0.6, bright * 0.8);
  };
  let waking = 0, age = 0, stamp = -1;

  const pose = (dt: number, awake: number) => {
    Object.assign(aim, NEUTRAL);
    const breath = Math.sin(age * 0.9);
    aim.leftHandX = 0.94;
    aim.rightHandX = -0.94;
    aim.leftHandY = aim.rightHandY = 0.6;
    aim.headPitch = mix(0.42, 0.08 + breath * 0.03, awake);
    aim.headYaw = Math.sin(age * 0.31) * 0.3 * awake;
    aim.chestPitch = mix(0.16, 0.1 + breath * 0.025, awake);
    easeStance(stance, aim, dt, null);
    titan.shape(stance);
  };
  pose(1, 0);

  return {
    root,
    titan,
    stance,
    gleam,
    scaffold: [lower, middle, upper, ...cranes.map((c) => c.mount), lights],
    pool: '#ffae5a',
    courses: [
      { at: 0, body: pad },
      { at: 0.12, body: yard },
      { at: 0.3, body: cranes[0].mount },
      { at: 0.42, body: feet[0], drop: 0 },
      { at: 0.66, body: feet[1], drop: 0 },
      { at: 0.86, body: shins[0] },
      { at: 0.94, body: shins[1] },
      { at: 1.02, body: lower },
      { at: 1.18, body: thighs[0] },
      { at: 1.26, body: thighs[1] },
      { at: 1.4, body: pelvis },
      { at: 1.5, body: middle },
      { at: 1.62, body: torso },
      { at: 1.72, body: cranes[1].mount },
      { at: 1.8, body: lights },
      ...arms.map((body, k) => ({ at: 1.84 + k * 0.02, body })),
      { at: 2.1, body: upper },
      { at: 2.25, body: cranes[2].mount },
      { at: 2.5, body: head },
    ],
    update(dt, now, { progress, complete, away, alarm }: Glimpse) {
      age += dt;
      for (const { swing, line, block, pace } of cranes) {
        if (!complete) swing.rotation.y = Math.sin(age * pace) * 0.9 + 0.4;
        const low = 0.55 + 0.45 * Math.sin(age * pace * 1.7);
        line.scale.y = low;
        block.position.y = -low;
      }
      const dark = realm.nightF;
      lanterns.emissiveIntensity = 0.15 + dark * 1.3;
      for (const glow of glows) glow.material.opacity = dark * 0.5;
      if (away) return;
      waking += (Number(complete) - waking) * Math.min(1, dt * 0.7);
      const pulse = complete ? 0.75 + 0.25 * Math.sin(age * 2) : ramp(progress, 1.6, 3) * (0.35 + 0.2 * Math.sin(age * 1.1));
      titan.kindle(Math.min(1.5, pulse * (0.7 + dark * 0.5) + alarm));
      titan.lids.visible = waking < 0.35;
      gleam((complete ? waking : 0) + alarm);
      if (progress >= 0.4 && (waking > 0.01 || now > stamp)) {
        stamp = now + 220;
        pose(waking > 0.01 ? dt : 1, waking);
      }
      if (progress > 2.55) titan.perch(age, 1);
      else for (const bird of titan.birds) bird.visible = false;
    },
  };
}
