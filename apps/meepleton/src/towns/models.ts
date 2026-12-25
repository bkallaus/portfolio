import type * as Three from 'three';
import type { Clan, Frame, Realm } from '../realm.ts';
import { type Bench, openBench } from './bench.ts';
import { type Style, styleOf } from './styles.ts';

type Model = (b: Frame, style: Style, bench: Bench) => void;

const IRON = '#565b60';
const STEEL = '#b9bec4';
const STRAW = '#d3b264';
const WOOD = '#6b4a33';
const EMBER = '#ff8a3a';

const round = (temper: Clan['temper']) => temper === 'grasping' || temper === 'patient';

function banner({ box, drum, gem }: Bench, to: Three.Object3D, clan: Clan, x: number, z: number, h: number): void {
  drum(to, WOOD, 0.014, 0.02, h, x, 0, z, 5);
  box(to, WOOD, 0.26, 0.02, 0.02, x, h * 0.9, z);
  box(to, clan.livery.primary, 0.22, h * 0.44, 0.014, x, h * 0.46, z + 0.014);
  box(to, clan.livery.secondary, 0.22, 0.03, 0.018, x, h * 0.5, z + 0.014);
  gem(to, clan.livery.metal, 0.045, x, h * 0.7, z + 0.026);
}

function brazier({ drum, cone, realm }: Bench, to: Three.Object3D, x: number, z: number, h = 0.3): void {
  drum(to, IRON, 0.018, 0.03, h, x, 0, z, 5);
  drum(to, IRON, 0.09, 0.05, 0.07, x, h, z, 8);
  cone(to, realm.glow(EMBER, '#e0561c', 0.9), 0.06, 0.16, x, h + 0.05, z, 5);
}

function dummy({ box, drum, ball }: Bench, to: Three.Object3D, clan: Clan, x: number, z: number, turn = 0): void {
  drum(to, WOOD, 0.022, 0.026, 0.5, x, 0, z, 5);
  box(to, WOOD, 0.34, 0.03, 0.03, x, 0.33, z, { y: turn });
  ball(to, STRAW, 0.18, 0.26, 0.15, x, 0.3, z);
  ball(to, STRAW, 0.12, 0.13, 0.12, x, 0.52, z);
  drum(to, clan.livery.primary, 0.075, 0.08, 0.035, x, 0.25, z, 8);
}

function target({ drum }: Bench, to: Three.Object3D, clan: Clan, x: number, z: number): void {
  for (const side of [-1, 1]) drum(to, WOOD, 0.015, 0.02, 0.42, x + side * 0.1, 0, z - 0.05, 4, { x: 0.18 });
  const rings = [[0.17, STRAW], [0.12, '#ece6d6'], [0.075, clan.livery.primary], [0.03, STRAW]] as const;
  for (const [k, [r, paint]] of rings.entries()) drum(to, paint, r, r, 0.03, x, 0.28, z + k * 0.012, 14, { x: Math.PI / 2 });
}

function cutLogs({ drum }: Bench, to: Three.Object3D, x: number, z: number, rows = 3, turn = 0): void {
  for (let row = 0; row < rows; row++)
    for (let k = 0; k < rows - row; k++) {
      const off = (k - (rows - row - 1) / 2) * 0.13;
      drum(to, k % 2 ? '#7a5a40' : '#6f4f38', 0.062, 0.062, 0.6, x + Math.cos(turn) * 0.3 + Math.sin(turn) * off, 0.06 + row * 0.11, z - Math.sin(turn) * 0.3 + Math.cos(turn) * off, 7, { z: Math.PI / 2, y: turn });
    }
}

function heap({ ball }: Bench, to: Three.Object3D, paints: readonly string[], x: number, z: number, size: number): void {
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4;
    const out = size * 0.42 * Math.sqrt(k / 9);
    ball(to, paints[k % paints.length], size * 0.42, size * 0.36, size * 0.4, x + Math.sin(a) * out, size * (0.16 + (k < 3 ? 0.22 : 0)), z + Math.cos(a) * out);
  }
}

function windows(b: Frame, style: Style, { realm }: Bench, w: number, d: number, y: number): void {
  const { mason } = realm;
  b.frame = style.frame;
  if (round(b.clan.temper)) {
    mason.window(b, 0.11, 0.13, w * 0.24, y, d * 0.45);
    if (b.size === 2) mason.window(b, 0.11, 0.13, -w * 0.24, y, d * 0.45);
    return;
  }
  mason.window(b, 0.12, 0.14, w * 0.32, y, d / 2);
  if (b.size === 2) mason.window(b, 0.12, 0.14, -w * 0.32, y, d / 2);
  for (const side of [-1, 1]) mason.window(b, 0.12, 0.14, (side * w) / 2, y, 0, true);
}

function vent(b: Frame, { realm }: Bench, x: number, y: number, z: number): void {
  b.chimney = new realm.THREE.Vector3(x, y, z);
}

const cottage: Model = (b, style, bench) => {
  const { realm, box } = bench;
  const { mason } = realm;
  const humble = !b.tileRoof && b.id % 5 < 3;
  b.tent = humble;
  const base = style.floor(b, 0.88, 0.82);
  const [w, d, h, rise] = humble ? [0.62, 0.58, 0.26, 0.4] : [0.72, 0.62, 0.4, 0.52];
  b.R.position.y = base + h;
  style.shell(b, { w, d, h, rise, y: base });
  mason.door(b, 0.17, humble ? 0.24 : 0.29, d / 2 + 0.01, false, base);
  if (!humble) {
    windows(b, style, bench, w, d, base + 0.18);
    box(b.D, style.trim, 0.1, h + rise * 0.8 + 0.1, 0.1, -w * 0.36, base, -d * 0.36);
    style.crest(b.D, 0, base + h * 0.98, d / 2 + 0.05, 0.12);
  }
  vent(b, bench, humble ? 0 : -w * 0.36, base + h + rise, humble ? 0 : -d * 0.36);
  const side = b.id % 3;
  if (side === 0) mason.barrel(b.D, -0.42, 0.3);
  else if (side === 1) mason.crate(b.D, 0.42, 0.3);
  else mason.sack(b.D, -0.43, 0.26);
  mason.path(b, 0.43, 2);
  b.wallH = base + h;
  b.roofTop = base + h + rise * 1.3;
};

const house: Model = (b, style, bench) => {
  const { realm } = bench;
  const { mason } = realm;
  const base = style.floor(b, 1.66, 1.42);
  b.R.position.y = base + 0.62;
  style.shell(b, { w: 1.16, d: 0.94, h: 0.62, rise: 0.66, y: base, z: -0.08 });
  style.shell(b, { w: 0.56, d: 0.5, h: 0.42, rise: 0.4, x: -0.42, y: base, z: 0.42, roof: b.clan.roofs[1] });
  style.tower(b, { x: 0.6, z: 0.36, r: 0.19, h: 1.1 });
  mason.door(b, 0.24, 0.36, 0.4, false, base);
  windows(b, style, bench, 1.16, 0.78, base + 0.26);
  vent(b, bench, 0.1, base + 1.3, -0.1);
  style.crest(b.D, 0.05, base + 0.5, 0.43, 0.15);
  banner(bench, b.D, b.clan, 0.34, 0.68, 0.95);
  mason.barrel(b.D, -0.82, 0.1);
  mason.crate(b.D, -0.84, -0.16);
  mason.path(b, 0.66, 2);
  b.wallH = base + 0.62;
  b.roofTop = base + 1.6;
};

const hall: Model = (b, style, bench) => {
  const { realm, box } = bench;
  const { mason } = realm;
  const base = style.floor(b, 1.9, 1.78);
  b.R.position.y = base + 0.86;
  style.shell(b, { w: 1.2, d: 1.16, h: 0.86, rise: 0.84, y: base, z: -0.14 });
  style.shell(b, { w: 0.62, d: 0.44, h: 0.6, rise: 0.4, y: base, z: 0.5, roof: b.clan.roofs[1] });
  for (const side of [-1, 1]) {
    style.tower(b, { x: side * 0.72, z: 0.4, r: 0.18, h: 1.12 });
    style.tower(b, { x: side * 0.7, z: -0.66, r: 0.17, h: 1.32 });
    banner(bench, b.D, b.clan, side * 0.46, 0.8, 1.05);
    brazier(bench, b.D, side * 0.24, 0.88);
  }
  style.tower(b, { x: 0, z: -0.62, r: 0.25, h: 1.72, rise: 0.7 });
  mason.door(b, 0.3, 0.42, 0.71, true, base);
  windows(b, style, bench, 1.2, 0.86, base + 0.42);
  style.crest(b.D, 0, base + 0.56, 0.75, 0.26);
  box(b.D, b.clan.livery.primary, 0.32, 0.02, 0.24, 0, 0, 0.92);
  b.glowSpots = [[-0.24, 0.88, 2.2, '#ff9a4a'], [0.24, 0.88, 2.2, '#ff9a4a']];
  b.wallH = base + 0.86;
  b.roofTop = 2.75;
};

const tavern: Model = (b, style, bench) => {
  const { realm, box, drum, hoop } = bench;
  const { mason } = realm;
  const base = style.floor(b, 1.76, 1.6);
  b.R.position.y = base + 0.54;
  style.shell(b, { w: 1.34, d: 0.94, h: 0.54, rise: 0.62, y: base, z: -0.14 });
  style.shell(b, { w: 0.5, d: 0.44, h: 0.4, rise: 0.34, x: 0.36, y: base, z: 0.4, roof: b.clan.roofs[2] });
  mason.door(b, 0.27, 0.38, round(b.clan.temper) ? 0.33 : 0.35, false, base);
  windows(b, style, bench, 1.34, 0.66, base + 0.22);
  vent(b, bench, -0.4, base + 1.1, -0.3);
  drum(b.D, '#8a6242', 0.17, 0.17, 0.36, -0.62, 0.22, 0.86, 12, { x: -Math.PI / 2 });
  for (const z of [0.56, 0.78]) drum(b.D, IRON, 0.18, 0.18, 0.03, -0.62, 0.22, z, 12, { x: -Math.PI / 2 });
  for (const x of [-0.74, -0.5]) box(b.D, WOOD, 0.05, 0.1, 0.34, x, 0, 0.68);
  drum(b.D, '#8a6242', 0.17, 0.17, 0.035, 0.62, 0.2, 0.82, 10);
  drum(b.D, WOOD, 0.035, 0.05, 0.2, 0.62, 0, 0.82, 6);
  for (const [x, z] of [[0.55, 0.78], [0.69, 0.87]] as const) {
    drum(b.D, '#c9a46c', 0.03, 0.03, 0.06, x, 0.235, z, 7);
    drum(b.D, '#f3ead4', 0.032, 0.032, 0.016, x, 0.29, z, 7);
  }
  drum(b.D, WOOD, 0.018, 0.024, 0.86, -0.24, 0, 0.8, 5);
  box(b.D, WOOD, 0.26, 0.025, 0.025, -0.14, 0.82, 0.8);
  drum(b.D, '#c9a46c', 0.07, 0.07, 0.15, -0.07, 0.6, 0.8, 9);
  drum(b.D, '#f3ead4', 0.078, 0.072, 0.04, -0.07, 0.74, 0.8, 9);
  hoop(b.D, '#c9a46c', 0.045, 0.012, 0.02, 0.68, 0.8);
  b.glowSpots = [[0, 0.7, 2.6, '#ff9a5a']];
  b.wallH = base + 0.54;
  b.roofTop = base + 1.35;
};

const barracks: Model = (b, style, bench) => {
  const { realm } = bench;
  const { mason } = realm;
  const base = style.floor(b, 1.86, 1.1);
  b.W.children[b.W.children.length - 1].position.z = 0;
  b.R.position.y = base + 0.5;
  style.shell(b, { w: 1.6, d: 0.74, h: 0.5, rise: 0.5, y: base, z: -0.36 });
  mason.door(b, 0.28, 0.38, 0.03, true, base);
  for (const side of [-1, 1]) {
    mason.window(b, 0.12, 0.13, side * 0.46, base + 0.22, round(b.clan.temper) ? -0.02 : 0.01);
    dummy(bench, b.D, b.clan, side * 0.48, 0.56, side * 0.2);
  }
  mason.rack(b.D, 0.02, 0.86);
  style.crest(b.D, 0, base + 0.44, 0.05, 0.2);
  style.fence(b.D, -0.92, 0.3, -0.92, 0.92);
  style.fence(b.D, 0.92, 0.3, 0.92, 0.92);
  banner(bench, b.D, b.clan, -0.82, 0.12, 1.15);
  banner(bench, b.D, b.clan, 0.82, 0.12, 1.15);
  b.wallH = base + 0.5;
  b.roofTop = base + 1.2;
};

const smithy: Model = (b, style, bench) => {
  const { realm, box, drum } = bench;
  const { mason } = realm;
  const base = style.floor(b, 0.94, 0.9);
  b.R.position.y = base + 0.4;
  style.shell(b, { w: 0.62, d: 0.44, h: 0.4, rise: 0.38, y: base, z: -0.2 });
  box(b.D, '#4c484c', 0.24, 1.08, 0.24, -0.26, 0, -0.3);
  box(b.D, '#5f5a5e', 0.29, 0.06, 0.29, -0.26, 1.08, -0.3);
  box(b.D, '#4c484c', 0.28, 0.2, 0.2, -0.28, base, 0.18);
  box(b.D, realm.glow(EMBER, '#e0561c', 1), 0.2, 0.04, 0.12, -0.28, base + 0.18, 0.2);
  drum(b.D, WOOD, 0.075, 0.085, 0.13, 0.14, base, 0.28, 8);
  box(b.D, IRON, 0.22, 0.05, 0.09, 0.14, base + 0.18, 0.28);
  box(b.D, IRON, 0.09, 0.07, 0.07, 0.14, base + 0.12, 0.28);
  for (const x of [0.32, 0.4]) box(b.D, STEEL, 0.02, 0.36, 0.05, x, base, 0.05, { x: -0.12 });
  mason.barrel(b.D, 0.4, -0.22);
  heap(bench, b.D, ['#7a5a48', '#5f5350', '#8d6a4c'], 0.4, 0.38, 0.17);
  mason.door(b, 0.16, 0.26, 0.03, false, base);
  vent(b, bench, -0.26, 1.2, -0.3);
  b.glowSpots = [[-0.28, 0.24, 2.4, '#ff8a3a']];
  b.wallH = base + 0.4;
  b.roofTop = 1.2;
};

const range: Model = (b, style, bench) => {
  const { realm, box } = bench;
  const { mason } = realm;
  box(b.W, '#8a7550', 1.86, 0.03, 1.86);
  for (let k = 0; k < 3; k++) box(b.W, '#a08a60', 0.34, 0.035, 1.5, -0.56 + k * 0.56, 0, 0);
  b.R.position.y = 0.4;
  style.shell(b, { w: 0.66, d: 0.36, h: 0.34, rise: 0.28, x: -0.58, z: 0.7, y: 0.03 });
  for (let k = 0; k < 3; k++) target(bench, b.D, b.clan, -0.56 + k * 0.56, -0.74);
  style.fence(b.D, -0.94, -0.94, 0.94, -0.94);
  style.fence(b.D, -0.94, -0.94, -0.94, 0.4);
  style.fence(b.D, 0.94, -0.94, 0.94, 0.94);
  mason.rack(b.D, 0.56, 0.74);
  mason.crate(b.D, 0.2, 0.82, 0, 0.14);
  banner(bench, b.D, b.clan, 0.86, 0.86, 1);
  b.wallH = 0.36;
  b.roofTop = 0.9;
};

const infirmary: Model = (b, style, bench) => {
  const { realm, box, ball } = bench;
  const { mason } = realm;
  const base = style.floor(b, 0.94, 0.88);
  b.R.position.y = base + 0.4;
  style.shell(b, { w: 0.76, d: 0.54, h: 0.4, rise: 0.4, y: base, z: -0.12, roof: b.clan.livery.secondary });
  mason.door(b, 0.17, 0.28, 0.17, false, base);
  windows(b, style, bench, 0.76, 0.3, base + 0.18);
  box(b.D, '#ece6d6', 0.3, 0.05, 0.16, 0.3, 0.12, 0.38);
  for (const x of [0.17, 0.43]) box(b.D, WOOD, 0.03, 0.13, 0.15, x, 0, 0.38);
  box(b.D, '#ece6d6', 0.2, 0.2, 0.02, 0, base + 0.42, 0.18);
  box(b.D, '#a8483a', 0.05, 0.15, 0.025, 0, base + 0.445, 0.185);
  box(b.D, '#a8483a', 0.15, 0.05, 0.025, 0, base + 0.495, 0.185);
  for (let k = 0; k < 4; k++) ball(b.D, k % 2 ? '#7f9a58' : '#a9b86a', 0.11, 0.13, 0.1, -0.42 + k * 0.08, 0.07, 0.36 + (k % 2) * 0.07);
  vent(b, bench, 0, base + 0.86, -0.12);
  b.wallH = base + 0.4;
  b.roofTop = base + 0.95;
};

const granary: Model = (b, style, bench) => {
  const { realm, box } = bench;
  const { mason } = realm;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(b.W, style.trim, 0.09, 0.18, 0.09, sx * 0.3, 0, sz * 0.26);
    box(b.W, style.open, 0.17, 0.035, 0.17, sx * 0.3, 0.16, sz * 0.26);
  }
  box(b.W, WOOD, 0.86, 0.045, 0.78, 0, 0.19);
  b.R.position.y = 0.78;
  style.shell(b, { w: 0.72, d: 0.64, h: 0.55, rise: 0.42, y: 0.23 });
  mason.door(b, 0.18, 0.26, 0.34, false, 0.24);
  for (let k = 0; k < 3; k++) box(b.D, WOOD, 0.22, 0.035, 0.07, 0, 0.03 + k * 0.065, 0.56 - k * 0.07);
  mason.sack(b.D, -0.36, 0.42);
  mason.sack(b.D, -0.25, 0.47);
  box(b.D, STRAW, 0.22, 0.13, 0.16, 0.36, 0, 0.42);
  b.wallH = 0.78;
  b.roofTop = 1.35;
};

const warpit: Model = (b, style, bench) => {
  const { drum, cone, ball, hoop } = bench;
  drum(b.W, '#4a4149', 0.95, 0.99, 0.1, 0, 0, 0, 12);
  drum(b.W, '#6b523c', 0.7, 0.7, 0.03, 0, 0.09, 0, 12);
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    if (k === 0) continue;
    cone(b.W, k % 2 ? '#57525c' : '#6d6771', 0.15, 0.5 + (k % 3) * 0.16, Math.sin(a) * 0.82, 0.05, Math.cos(a) * 0.82, 5, { x: Math.cos(a) * -0.16, z: Math.sin(a) * 0.16 });
  }
  const skull = bench.group(b.D, 0, 0.1, -0.5);
  ball(skull, '#e2d3ae', 0.46, 0.34, 0.56, 0, 0.26, 0.04);
  ball(skull, '#d6c59c', 0.28, 0.2, 0.44, 0, 0.17, 0.36);
  for (const side of [-1, 1]) {
    ball(skull, '#2a2024', 0.1, 0.09, 0.08, side * 0.13, 0.3, 0.27);
    cone(skull, '#cdb98c', 0.06, 0.5, side * 0.17, 0.36, -0.1, 6, { x: -0.7, z: side * -0.55 });
    for (let k = 0; k < 3; k++) cone(skull, '#efe6cc', 0.018, 0.07, side * 0.09, 0.14, 0.3 + k * 0.09, 4, { x: Math.PI });
    brazier(bench, b.D, side * 0.62, 0.36, 0.42);
    hoop(b.D, IRON, 0.07, 0.014, side * 0.36, 0.13, 0.5, { x: Math.PI / 2 });
    banner(bench, b.D, b.clan, side * 0.4, 0.92, 1.05);
  }
  style.crest(b.D, 0, 0.72, -0.5, 0.2);
  b.glowSpots = [[-0.62, 0.36, 2.6, '#ff8a3a'], [0.62, 0.36, 2.6, '#ff8a3a']];
  b.wallH = 0.6;
  b.roofTop = 1.1;
};

const hoard: Model = (b, style, bench) => {
  const { realm, ball, hoop, cone, box, drum, gem } = bench;
  const { mason } = realm;
  drum(b.W, '#5f4c38', 0.94, 1, 0.05, 0, 0, 0, 13);
  b.R.position.y = 0.38;
  style.shell(b, { w: 0.86, d: 0.7, h: 0.36, rise: 0.5, x: -0.36, y: 0.03, z: -0.46 });
  const gold = realm.glow('#d9b048', '#7a5a10', 0.35);
  for (let k = 0; k < 26; k++) {
    const a = k * 2.4;
    const out = 0.4 * Math.sqrt(k / 26);
    ball(b.D, k % 4 ? '#c79a45' : gold, 0.2, 0.13, 0.19, 0.4 + Math.sin(a) * out, 0.07 + Math.max(0, 0.3 - out) * 0.75, 0.22 + Math.cos(a) * out);
  }
  drum(b.D, STEEL, 0.13, 0.13, 0.025, 0.22, 0.24, 0.44, 12, { x: 1.1, z: 0.3 });
  drum(b.D, '#9b3038', 0.12, 0.12, 0.025, 0.66, 0.18, 0.3, 12, { x: 0.9, z: -0.6 });
  box(b.D, STEEL, 0.03, 0.42, 0.06, 0.42, 0.22, 0.16, { z: 0.25 });
  gem(b.D, '#5fb0c8', 0.06, 0.5, 0.34, 0.3);
  mason.crate(b.D, -0.2, 0.44, 0, 0.2);
  mason.barrel(b.D, -0.44, 0.4);
  for (let k = 0; k < 5; k++) hoop(b.D, '#ddd2b4', 0.52 - k * 0.03, 0.035, 0.4, 0, -0.32 + k * 0.28, undefined, Math.PI * 0.62);
  for (const side of [-1, 1]) cone(b.D, '#ddd2b4', 0.05, 0.62, side * 0.86, 0, 0.76, 5, { z: side * 0.35 });
  banner(bench, b.D, b.clan, -0.82, 0.3, 1.1);
  style.crest(b.D, -0.36, 0.42, -0.06, 0.18);
  b.wallH = 0.4;
  b.roofTop = 1.1;
};

const belfry: Model = (b, style, bench) => {
  const { drum, ball, box, hoop } = bench;
  style.floor(b, 0.94, 0.94);
  drum(b.W, style.wall, 0.27, 0.38, 1.15, 0, 0.05, 0, 11);
  for (const y of [0.4, 0.82]) drum(b.W, '#a5a095', 0.35 - y * 0.06, 0.36 - y * 0.06, 0.05, 0, y, 0, 11);
  drum(b.W, '#6f6c66', 0.35, 0.29, 0.09, 0, 1.18, 0, 11);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b.W, style.trim, 0.05, 0.46, 0.05, sx * 0.2, 1.26, sz * 0.2);
  b.R.position.y = 1.7;
  bench.dome(b.R, '#66804c', 0.78, 0.32, 0.78);
  bench.cone(b.R, b.clan.roofs[0], 0.15, 0.34, 0, 0.26, 0, 9);
  drum(b.D, '#b08a48', 0.055, 0.15, 0.2, 0, 1.34, 0, 12);
  drum(b.D, '#8d6c34', 0.16, 0.16, 0.03, 0, 1.33, 0, 12);
  ball(b.D, IRON, 0.05, 0.07, 0.05, 0, 1.3, 0);
  hoop(b.D, IRON, 0.04, 0.012, 0, 1.56, 0);
  bench.realm.mason.door(b, 0.17, 0.3, 0.37, false, 0.06);
  for (let k = 0; k < 6; k++) ball(b.D, k % 2 ? '#7f9a58' : '#66804c', 0.14, 0.16, 0.08, Math.sin(k * 1.05 + 1.2) * 0.34, 0.12 + k * 0.16, Math.cos(k * 1.05 + 1.2) * 0.34);
  b.wallH = 1.2;
  b.roofTop = 2.2;
};

const chapel: Model = (b, style, bench) => {
  const { realm, box, dome, drum } = bench;
  const { mason } = realm;
  const base = style.floor(b, 1.7, 1.86);
  b.R.position.y = base + 0.72;
  style.shell(b, { w: 0.86, d: 1.44, h: 0.72, rise: 0.72, y: base });
  style.shell(b, { w: 0.5, d: 1.5, h: 0.5, rise: 0.42, y: base, turn: Math.PI / 2, z: -0.16, roof: b.clan.roofs[1] });
  style.tower(b, { x: 0, z: -0.16, r: 0.24, h: 1.42, rise: 0.62 });
  for (const side of [-1, 1]) {
    style.tower(b, { x: side * 0.46, z: 0.7, r: 0.12, h: 1.02, rise: 0.36 });
    for (const z of [0.36, -0.56]) mason.window(b, 0.1, 0.26, side * 0.43, base + 0.28, z, true);
  }
  mason.door(b, 0.26, 0.4, 0.74, true, base);
  const glass = realm.glow('#8fb6e8', '#3d57a3', 0.5);
  drum(b.D, '#c79a45', 0.15, 0.15, 0.03, 0, base + 0.66, 0.74, 16, { x: Math.PI / 2 });
  drum(b.D, glass, 0.12, 0.12, 0.035, 0, base + 0.66, 0.745, 16, { x: Math.PI / 2 });
  dome(b.D, '#ece6d6', 0.3, 0.1, 0.3, 0.64, 0.1, 0.72);
  for (let k = 0; k < 2; k++) box(b.D, '#ece6d6', 0.44 - k * 0.08, 0.05, 0.1, 0, k * 0.05, 0.94 - k * 0.08);
  b.glowSpots = [[0, 0.95, 3, '#ffd98a']];
  b.wallH = base + 0.72;
  b.roofTop = 2.3;
};

const mine: Model = (b, style, bench) => {
  const { realm, rock, box, drum } = bench;
  const { mason } = realm;
  for (let k = 0; k < 11; k++) {
    const a = Math.PI * 0.62 + (k / 10) * Math.PI * 0.76 + (k % 2) * 0.1;
    rock(b.W, ['#6f6a62', '#7d776d', '#5c5751'][k % 3], 0.66, 0.66 + (k % 3) * 0.2, 0.6, Math.sin(a) * 0.62, 0.2, Math.cos(a) * 0.62, k * 1.3);
  }
  rock(b.W, '#7d776d', 1.15, 1.15, 0.85, -0.12, 0.36, -0.5, 0.5);
  rock(b.W, '#6f6a62', 0.8, 0.95, 0.7, 0.4, 0.3, -0.56, 2.1);
  box(b.D, '#1f1a1c', 0.42, 0.46, 0.1, -0.1, 0, -0.08);
  for (const side of [-1, 1]) box(b.D, style.trim, 0.07, 0.52, 0.09, -0.1 + side * 0.24, 0, -0.02);
  box(b.D, style.trim, 0.64, 0.08, 0.11, -0.1, 0.5, -0.02);
  style.crest(b.D, -0.1, 0.56, 0.02, 0.17);
  for (const side of [-1, 1]) box(b.D, IRON, 0.025, 0.025, 0.86, -0.1 + side * 0.1, 0.02, 0.4);
  for (let k = 0; k < 4; k++) box(b.D, WOOD, 0.32, 0.02, 0.05, -0.1, 0, 0.12 + k * 0.2);
  box(b.D, WOOD, 0.26, 0.15, 0.32, -0.1, 0.08, 0.46);
  heap(bench, b.D, ['#8d6a4c', '#7a5a48', '#a37b52'], -0.1, 0.46, 0.2);
  heap(bench, b.D, ['#8d6a4c', '#6f625c', '#a37b52'], 0.58, 0.5, 0.34);
  drum(b.D, IRON, 0.05, 0.05, 0.02, 0.36, 0.24, 0.8, 8);
  mason.barrel(b.D, -0.68, 0.46);
  banner(bench, b.D, b.clan, 0.42, 0.86, 1.2);
  b.wallH = 0.6;
  b.roofTop = 1.05;
};

const farmstead: Model = (b, style, bench) => {
  const { realm, box, ball } = bench;
  const { mason } = realm;
  box(b.W, '#7a5a3a', 1.86, 0.035, 1.86);
  for (let k = 0; k < 4; k++) {
    box(b.W, '#5e4229', 0.12, 0.05, 1.5, 0.2 + k * 0.21, 0.02, -0.06);
    for (let n = 0; n < 6; n++) ball(b.D, ['#d3b264', '#c2a552', '#9aa650'][(k + n) % 3], 0.12, 0.27, 0.12, 0.2 + k * 0.21, 0.16, -0.7 + n * 0.25);
  }
  b.R.position.y = 0.45;
  style.shell(b, { w: 0.74, d: 0.82, h: 0.42, rise: 0.46, x: -0.46, y: 0.03, z: -0.36 });
  box(b.D, '#3a2c24', 0.26, 0.3, 0.03, -0.46, 0.03, round(b.clan.temper) ? 0.08 : 0.07);
  for (const [x, z] of [[-0.74, 0.52], [-0.5, 0.62], [-0.64, 0.56]] as const) box(b.D, STRAW, 0.24, 0.16, 0.18, x, x === -0.64 ? 0.16 : 0, z, { y: x });
  mason.sack(b.D, -0.2, 0.36);
  style.fence(b.D, 0.04, -0.92, 0.94, -0.92);
  style.fence(b.D, 0.94, -0.92, 0.94, 0.84);
  banner(bench, b.D, b.clan, -0.06, 0.86, 1.2);
  b.wallH = 0.45;
  b.roofTop = 1.05;
};

const lodge: Model = (b, style, bench) => {
  const { realm, box, drum } = bench;
  const { mason } = realm;
  box(b.W, '#77664a', 1.8, 0.03, 1.8);
  b.R.position.y = 0.41;
  style.shell(b, { w: 0.84, d: 0.62, h: 0.38, rise: 0.42, x: -0.38, y: 0.03, z: -0.5 });
  box(b.D, '#3a2c24', 0.18, 0.27, 0.03, -0.38, 0.03, -0.18);
  cutLogs(bench, b.D, 0.3, -0.52, 3);
  cutLogs(bench, b.D, 0.32, 0.12, 2);
  for (const x of [-0.62, -0.2]) for (const lean of [-1, 1]) box(b.D, WOOD, 0.035, 0.3, 0.035, x, 0, 0.36 - lean * 0.08, { x: lean * 0.4 });
  drum(b.D, '#8a6242', 0.055, 0.055, 0.72, -0.05, 0.27, 0.36, 7, { z: Math.PI / 2 });
  drum(b.D, '#7a5a40', 0.11, 0.13, 0.16, 0.4, 0, 0.6, 9);
  box(b.D, WOOD, 0.02, 0.24, 0.03, 0.42, 0.14, 0.6, { z: -0.5 });
  box(b.D, STEEL, 0.09, 0.06, 0.025, 0.52, 0.32, 0.6, { z: -0.5 });
  mason.barrel(b.D, -0.8, 0.1);
  banner(bench, b.D, b.clan, 0.82, 0.8, 1.2);
  b.wallH = 0.41;
  b.roofTop = 0.95;
};

const watch: Model = (b, style, bench) => {
  const { drum, box } = bench;
  style.floor(b, 0.9, 0.9);
  b.R.position.y = 1.5;
  style.tower(b, { x: 0, z: 0, r: 0.27, h: 1.5, rise: 0.02 });
  drum(b.D, IRON, 0.17, 0.1, 0.1, 0, 1.62, 0, 9);
  for (let k = 0; k < 4; k++) box(b.D, WOOD, 0.04, 0.03, 0.26, 0, 1.7, 0, { y: (k * Math.PI) / 4 });
  for (let k = 0; k < 6; k++) box(b.D, WOOD, 0.16, 0.02, 0.03, 0, 0.16 + k * 0.2, 0.33);
  banner(bench, b.D, b.clan, 0.36, 0.3, 1.1);
  b.wallH = 1.5;
  b.roofTop = 1.85;
};

export const MODELS: Record<string, Model> = { cottage, house, hall, tavern, barracks, smithy, range, infirmary, granary, warpit, hoard, belfry, chapel, mine, farmstead, lodge, watch };

export const BEACON_HEIGHT = 1.72;

export function openDraughtsman(realm: Realm) {
  const bench = openBench(realm);
  const styles = new Map<Clan, Style>();
  const styleFor = (clan: Clan) => {
    let style = styles.get(clan);
    if (!style) {
      style = styleOf(bench, clan);
      styles.set(clan, style);
    }
    return style;
  };
  return {
    draw: (type: string) => (b: Frame) => {
      const { here } = realm;
      b.clan = here;
      MODELS[type](b, styleFor(here), bench);
    },
  };
}
