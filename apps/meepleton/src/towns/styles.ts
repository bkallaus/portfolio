import type * as Three from 'three';
import type { Clan, Frame } from '../realm.ts';
import type { Bench } from './bench.ts';

export type Shell = { w: number; d: number; h: number; rise: number; x?: number; y?: number; z?: number; turn?: number; roof?: string };
export type Tower = { x: number; z: number; r: number; h: number; rise?: number };

export type Style = {
  floor(b: Frame, w: number, d: number): number;
  shell(b: Frame, shell: Shell): void;
  tower(b: Frame, tower: Tower): void;
  crest(to: Three.Object3D, x: number, y: number, z: number, size: number): void;
  fence(to: Three.Object3D, x0: number, z0: number, x1: number, z1: number): void;
  wall: string;
  trim: string;
  frame: string;
  open: string;
};

const HALF_TURN = Math.PI / 2;

const spanOf = (x0: number, z0: number, x1: number, z1: number) => ({ long: Math.hypot(x1 - x0, z1 - z0), turn: -Math.atan2(z1 - z0, x1 - x0), x: (x0 + x1) / 2, z: (z0 + z1) / 2 });

function basalt(bench: Bench, clan: Clan): Style {
  const { realm, box, drum, cone, gem } = bench;
  const { mason } = realm;
  const [stone, slab, beam, plank, horn] = ['#57525c', '#6d6771', '#33292c', '#6b4a3c', '#e2c99a'];
  const fork = (to: Three.Object3D, x: number, y: number, z: number, size: number) => {
    for (const side of [-1, 1]) cone(to, horn, size * 0.13, size, x, y, z, 5, { z: side * -0.62 });
  };
  return {
    wall: plank, trim: beam, frame: beam, open: stone,
    floor(b, w, d) {
      box(b.W, stone, w, 0.1, d);
      box(b.W, slab, w - 0.06, 0.03, d - 0.06, 0, 0.09);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b.W, slab, 0.12, 0.17, 0.12, (sx * (w - 0.1)) / 2, 0, (sz * (d - 0.1)) / 2, { y: 0.3 });
      return 0.12;
    },
    shell(b, { w, d, h, rise, x = 0, y = 0, z = 0, turn = 0, roof }) {
      const at = bench.group(b.W, x, y, z, turn);
      box(at, plank, w, h, d);
      box(at, stone, w + 0.03, h * 0.34, d + 0.03);
      for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) box(at, beam, 0.07, h, 0.07, (sx * w) / 2, 0, (sz * d) / 2);
      for (const sz of [-1, 1]) box(at, beam, w + 0.04, 0.06, 0.05, 0, h - 0.06, (sz * d) / 2);
      const top = bench.group(b.R, x, y + h - b.R.position.y - 0.02, z, turn);
      const steep = rise * 1.35;
      const cover = mason.gable(top, w / 2 + 0.13, d / 2 + 0.16, steep, roof ?? clan.roofs[0], plank);
      for (const end of [-1, 1]) fork(cover, 0, steep + 0.02, end * (d / 2 + 0.13), 0.13 + rise * 0.24);
    },
    tower(b, { x, z, r, h, rise = 0.55 }) {
      drum(b.W, stone, r * 0.86, r * 1.18, h, x, 0, z, 6);
      drum(b.W, slab, r * 1.1, r * 0.92, 0.09, x, h, z, 6);
      for (let k = 0; k < 6; k++) cone(b.R, k % 2 ? beam : stone, r * 0.2, 0.2, x + Math.sin((k * Math.PI) / 3) * r * 0.92, h + 0.08 - b.R.position.y, z + Math.cos((k * Math.PI) / 3) * r * 0.92, 4);
      cone(b.R, clan.roofs[0], r * 0.86, rise, x, h + 0.06 - b.R.position.y, z, 6);
      fork(b.R, x, h + rise - 0.04 - b.R.position.y, z, 0.16);
    },
    crest(to, x, y, z, size) {
      cone(to, '#e2743a', size * 0.42, size, x, y, z, 5);
      cone(to, '#f2b04a', size * 0.24, size * 0.62, x, y, z + size * 0.16, 5);
      gem(to, clan.livery.metal, size * 0.3, x, y, z);
    },
    fence(to, x0, z0, x1, z1) {
      const { long, turn, x, z } = spanOf(x0, z0, x1, z1);
      box(to, stone, long, 0.16, 0.1, x, 0, z, { y: turn });
      const posts = Math.max(1, Math.round(long / 0.3));
      for (let k = 0; k <= posts; k++) cone(to, k % 2 ? beam : slab, 0.055, 0.3, x0 + ((x1 - x0) * k) / posts, 0.05, z0 + ((z1 - z0) * k) / posts, 4);
    },
  };
}

function hide(bench: Bench, clan: Clan): Style {
  const { realm, box, drum, cone, ball, hoop } = bench;
  const { mason } = realm;
  const [bone, pole, mud, cord] = ['#ddd2b4', '#5b4632', '#5f4c38', '#8d7a4e'];
  const skins = ['#8d7550', '#7b6a48', '#98835c'];
  const skin = (seed: number) => mason.hide(skins[Math.floor(realm.hash(seed, 4, 77) * skins.length)]);
  const tusk = (to: Three.Object3D, x: number, z: number, h: number, tilt: number) => {
    cone(to, bone, h * 0.12, h, x, 0, z, 5, { z: tilt });
  };
  return {
    wall: '#8d7550', trim: pole, frame: pole, open: mud,
    floor(b, w, d) {
      const pad = drum(b.W, mud, 0.5, 0.54, 0.05, 0, 0, 0, 11);
      pad.scale.set(w, 1, d);
      return 0.04;
    },
    shell(b, { w, d, h, rise, x = 0, y = 0, z = 0, turn = 0, roof }) {
      const at = bench.group(b.W, x, y, z, turn);
      const coat = skin(b.id + Math.round(x * 10));
      const round = drum(at, coat, 0.47, 0.52, h, 0, 0, 0, 14);
      round.scale.set(w, 1, d);
      const belt = drum(at, cord, 0.5, 0.5, 0.035, 0, h * 0.62, 0, 14);
      belt.scale.set(w, 1, d);
      const top = bench.group(b.R, x, y + h - b.R.position.y - 0.03, z, turn);
      realm.spire(top, w * 0.58, d * 0.58, rise * 1.05, coat, 0.05);
      const patch = drum(top, roof ?? clan.roofs[0], 0.36, 0.45, rise * 0.17, 0, rise * 0.24, 0, 12);
      patch.scale.set(w, 1, d);
      for (let k = 0; k < 5; k++) drum(top, pole, 0.012, 0.018, 0.34, 0.05, rise * 0.86, 0, 4, { x: Math.sin(k * 1.257 + 0.5) * 0.46, z: Math.cos(k * 1.257 + 0.5) * 0.46 });
      for (const side of [-1, 1]) hoop(at, bone, h * 1.15, 0.03, side * w * 0.36, 0, d * 0.4, { y: side * 0.5 }, HALF_TURN * 0.9);
    },
    tower(b, { x, z, r, h, rise = 0.4 }) {
      for (let k = 0; k < 4; k++) drum(b.W, pole, 0.025, 0.035, h + 0.1, x + (k % 2 ? r : -r) * 0.8, 0, z + (k < 2 ? r : -r) * 0.8, 5, { x: k < 2 ? -0.09 : 0.09, z: k % 2 ? 0.09 : -0.09 });
      drum(b.W, cord, r * 1.15, r * 1.05, 0.07, x, h * 0.86, z, 8);
      cone(b.R, clan.roofs[0], r * 1.25, rise, x, h + 0.12 - b.R.position.y, z, 7);
      ball(b.R, bone, 0.13, 0.12, 0.15, x, h + rise + 0.12 - b.R.position.y, z);
    },
    crest(to, x, y, z, size) {
      hoop(to, clan.livery.metal, size * 0.42, size * 0.1, x, y + size * 0.4, z, { z: 0.6 }, Math.PI * 1.3);
      ball(to, bone, size * 0.34, size * 0.32, size * 0.3, x, y + size * 0.36, z);
    },
    fence(to, x0, z0, x1, z1) {
      const { long } = spanOf(x0, z0, x1, z1);
      const posts = Math.max(1, Math.round(long / 0.24));
      for (let k = 0; k <= posts; k++) tusk(to, x0 + ((x1 - x0) * k) / posts, z0 + ((z1 - z0) * k) / posts, 0.26 + (k % 3) * 0.07, (k % 2 ? 1 : -1) * 0.16);
      const { turn, x, z } = spanOf(x0, z0, x1, z1);
      box(to, pole, long, 0.03, 0.03, x, 0.13, z, { y: turn });
    },
  };
}

function moss(bench: Bench, clan: Clan): Style {
  const { box, drum, dome, ball, cone } = bench;
  const [stone, pale, dark, turf, bright, wood] = ['#8d897f', '#a5a095', '#6f6c66', '#66804c', '#7f9a58', '#5d4a38'];
  return {
    wall: stone, trim: wood, frame: wood, open: pale,
    floor(b, w, d) {
      const pad = drum(b.W, dark, 0.5, 0.53, 0.07, 0, 0, 0, 12);
      pad.scale.set(w, 1, d);
      for (let k = 0; k < 5; k++) ball(b.W, k % 2 ? turf : bright, 0.16, 0.08, 0.12, Math.sin(k * 1.4 + b.id) * w * 0.49, 0.05, Math.cos(k * 1.4 + b.id) * d * 0.49);
      return 0.06;
    },
    shell(b, { w, d, h, rise, x = 0, y = 0, z = 0, turn = 0, roof }) {
      const at = bench.group(b.W, x, y, z, turn);
      const round = drum(at, stone, 0.47, 0.51, h, 0, 0, 0, 14);
      round.scale.set(w, 1, d);
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4 + b.id;
        ball(at, k % 3 ? pale : dark, 0.13, 0.09, 0.1, Math.sin(a) * w * 0.48, h * (0.2 + ((k * 0.37) % 0.7)), Math.cos(a) * d * 0.48);
      }
      const top = bench.group(b.R, x, y + h - b.R.position.y - 0.03, z, turn);
      const eave = drum(top, wood, 0.56, 0.57, 0.05, 0, 0, 0, 14);
      eave.scale.set(w, 1, d);
      dome(top, turf, w * 1.14, rise * 0.82, d * 1.14, 0, 0.04, 0);
      dome(top, roof ?? clan.roofs[1], w * 0.52, rise * 0.44, d * 0.52, 0, rise * 0.52, 0);
      for (let k = 0; k < 7; k++) {
        const a = k * 1.9 + b.id * 0.7;
        ball(top, k % 2 ? bright : '#8aa35f', 0.15, 0.08, 0.14, Math.sin(a) * w * 0.4, rise * 0.48, Math.cos(a) * d * 0.4);
      }
    },
    tower(b, { x, z, r, h, rise = 0.4 }) {
      drum(b.W, stone, r * 0.95, r * 1.16, h, x, 0, z, 11);
      for (const y of [0.25, 0.62]) drum(b.W, pale, r * 1.12, r * 1.12, 0.05, x, h * y, z, 11);
      drum(b.W, dark, r * 1.2, r * 1.02, 0.1, x, h, z, 11);
      dome(b.R, turf, r * 2.3, rise * 0.8, r * 2.3, x, h + 0.1 - b.R.position.y, z);
      cone(b.R, clan.roofs[0], r * 0.6, rise * 0.7, x, h + rise * 0.62 - b.R.position.y, z, 9);
    },
    crest(to, x, y, z, size) {
      drum(to, clan.livery.metal, size * 0.22, size * 0.3, size * 0.8, x, y, z, 7);
      for (const side of [-1, 0, 1]) box(to, clan.livery.metal, size * 0.14, size * 0.2, size * 0.5, x + side * size * 0.2, y + size * 0.8, z);
    },
    fence(to, x0, z0, x1, z1) {
      const { long, turn, x, z } = spanOf(x0, z0, x1, z1);
      box(to, dark, long, 0.14, 0.13, x, 0, z, { y: turn });
      const stones = Math.max(1, Math.round(long / 0.19));
      for (let k = 0; k <= stones; k++) ball(to, k % 3 ? stone : bright, 0.2, 0.15, 0.17, x0 + ((x1 - x0) * k) / stones, 0.15, z0 + ((z1 - z0) * k) / stones);
    },
  };
}

function limestone(bench: Bench, clan: Clan): Style {
  const { realm, box, drum, dome, gem, hoop } = bench;
  const { mason } = realm;
  const [pale, bright, shaded, gold] = ['#ddd5c2', '#ece6d6', '#bdb5a3', '#c79a45'];
  const finial = (to: Three.Object3D, x: number, y: number, z: number, size: number) => {
    drum(to, gold, size * 0.1, size * 0.16, size, x, y, z, 5);
    gem(to, gold, size * 0.34, x, y + size, z);
  };
  return {
    wall: pale, trim: shaded, frame: shaded, open: bright,
    floor(b, w, d) {
      box(b.W, shaded, w, 0.06, d);
      box(b.W, bright, w - 0.1, 0.06, d - 0.1, 0, 0.05);
      return 0.1;
    },
    shell(b, { w, d, h, rise, x = 0, y = 0, z = 0, turn = 0, roof }) {
      const at = bench.group(b.W, x, y, z, turn);
      box(at, pale, w, h, d);
      box(at, shaded, w + 0.04, h * 0.16, d + 0.04);
      box(at, gold, w + 0.05, 0.035, d + 0.05, 0, h - 0.08);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        box(at, bright, 0.09, h, 0.09, (sx * w) / 2, 0, (sz * d) / 2);
        box(at, shaded, 0.12, 0.04, 0.12, (sx * w) / 2, h - 0.03, (sz * d) / 2);
      }
      const top = bench.group(b.R, x, y + h - b.R.position.y, z, turn);
      mason.gable(top, w / 2 + 0.09, d / 2 + 0.08, rise * 0.82, roof ?? clan.roofs[0], pale);
      finial(top, 0, rise * 0.82, d / 2 + 0.05, 0.14);
    },
    tower(b, { x, z, r, h, rise = 0.5 }) {
      drum(b.W, pale, r * 0.96, r * 1.08, h, x, 0, z, 12);
      drum(b.W, shaded, r * 1.12, r * 1.16, 0.12, x, 0, z, 12);
      drum(b.W, gold, r * 1.02, r * 1.02, 0.04, x, h * 0.7, z, 12);
      drum(b.W, bright, r * 1.18, r * 1.02, 0.09, x, h, z, 12);
      dome(b.R, gold, r * 2.05, rise * 0.62, r * 2.05, x, h + 0.09 - b.R.position.y, z);
      finial(b.R, x, h + 0.08 + rise * 0.6 - b.R.position.y, z, 0.2);
    },
    crest(to, x, y, z, size) {
      hoop(to, gold, size * 0.44, size * 0.06, x, y + size * 0.5, z);
      for (let k = 0; k < 8; k++) box(to, gold, size * 0.09, size * (k % 2 ? 0.4 : 0.58), size * 0.07, x, y + size * 0.5, z, { z: (k * Math.PI) / 4 });
      gem(to, clan.livery.primary, size * 0.17, x, y + size * 0.5, z + size * 0.05);
    },
    fence(to, x0, z0, x1, z1) {
      const { long, turn, x, z } = spanOf(x0, z0, x1, z1);
      box(to, shaded, long, 0.05, 0.12, x, 0, z, { y: turn });
      box(to, bright, long, 0.045, 0.11, x, 0.25, z, { y: turn });
      const posts = Math.max(1, Math.round(long / 0.2));
      for (let k = 0; k <= posts; k++) drum(to, pale, 0.03, 0.036, 0.22, x0 + ((x1 - x0) * k) / posts, 0.04, z0 + ((z1 - z0) * k) / posts, 6);
    },
  };
}

const MAKERS: Record<Clan['temper'], (bench: Bench, clan: Clan) => Style> = { proud: basalt, grasping: hide, patient: moss, devout: limestone };

export const styleOf = (bench: Bench, clan: Clan): Style => MAKERS[clan.temper](bench, clan);

