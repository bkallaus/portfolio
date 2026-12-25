import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import { tube } from '../parts.ts';
import { arm, belt, dress, fist, heldAt, jerkin, leg, onChest, onHead, plumage, pouch, rigOf, trunk } from './body.ts';
import { flotsam, mire, puddle, reeds, root, stump, toadstool, toadstools } from './ground.ts';
import { beard, cowl, face, hood, locks, moustache, tipBell } from './head.ts';
import { bend, crescent, DAGS, keyring, LEATHER, lantern, lashing, orb, paintOf, patch, rope, skirt, WOOD, wire } from './parts.ts';
import { hatchet, toad } from './treasure.ts';

const { PI, sin, cos } = Math;
const LEAVES = ['#4f5c28', '#66732f', '#7a5a26', '#3f4a24', '#8a5226'];

const halfLog = (at: Vec, turn: Vec, long: number, fat: number): Piece[] =>
  set([tube(shade(WOOD, 0.8), [0, -long / 2, 0], [0, long / 2, 0], [fat, fat * 0.96]), slab('#b99a66', [0, 0, fat * 0.62], [fat * 1.5, long * 0.96, fat * 0.5]), ...[-0.4, 0, 0.35].map((x) => slab('#9a7a48', [x * fat, 0, fat * 0.88], [fat * 0.08, long * 0.9, 0.003]))], at, turn);

export function bogOakHewer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#7f8c5a';
  const at: Vec = [-0.04, 0.5, 0.24];
  const turn: Vec = [0.1, 0.45, 0.72];
  const rig = rigOf({
    hips: [-0.01, 0.4, -0.04],
    spine: [0.24, 0.02, 0.05],
    head: [0.04, 0.08, -0.08],
    feet: [{ at: [-0.15, 0.078, 0.02], toe: -0.5 }, { at: [0.14, 0.078, -0.02], toe: 0.5 }],
    hands: [{ at: heldAt(at, turn, 0.07), turn }, { at: heldAt(at, turn, -0.11), turn }],
    elbows: [[-1, -0.3, 0], [1, -0.5, 0]],
  });
  return [
    ...mire(paint, 52),
    ...stump([0.03, 0.05, 0.19], 0.17, 0.1),
    ...halfLog([0.0, 0.235, 0.19], [0.05, 0.6, 0.12], 0.17, 0.038),
    ...halfLog([0.065, 0.235, 0.2], [0.0, -2.4, -0.16], 0.17, 0.038),
    ...halfLog([-0.18, 0.095, 0.16], [0.1, 0.4, PI / 2], 0.17, 0.034),
    ...halfLog([0.2, 0.09, 0.08], [0.3, 1.4, PI / 2], 0.16, 0.032),
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => slab('#b99a66', [sin(k * 2.4) * 0.12 + 0.03, 0.082, 0.2 + cos(k * 2.4) * 0.07], [0.026, 0.006, 0.013], [0.2, k, 0.2])),
    ...root([[-0.28, 0.02, -0.1], [-0.2, 0.11, -0.16], [-0.06, 0.12, -0.22], [0.12, 0.09, -0.21], [0.25, 0.03, -0.14]], 0.042),
    ...toadstools([-0.2, 0.08, -0.06], 0.9),
    ...toadstool([0.07, 0.12, -0.2], 0.05, 0.05, 0.4),
    ...leg(rig, 0, { skin, cloth: '#6a5236', boots: '#4a3626', patch: paint.olive, buckle: paint.brass }),
    ...leg(rig, 1, { skin, cloth: '#6a5236', wraps: '#b8a676' }),
    ...onChest(rig, [
      ...trunk(skin, '#5a4a30'),
      ...jerkin([paint.moss, '#6b4a30', paint.olive, '#7d5a36'], '#d6c690'),
      ...skirt(0.0, { colors: LEAVES, outlines: DAGS, count: 15, size: [0.056, 0.14], radius: 0.09, tilt: 0.28 }),
      ...belt(LEATHER, paint.brass),
      ...plumage(LEAVES, 3, 0.262, PI * 1.98, 0.075),
      ...rope([[0.09, 0.02, 0.04], [0.13, -0.05, 0.05], [0.12, -0.11, 0.03], [0.1, -0.05, 0.0], [0.1, 0.01, 0.0]], 0.014),
      ...pouch([-0.098, -0.012, 0.04], [0, -0.95, 0], 0.07, '#8a5c34', paint.brass),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'hook', mouth: 'shout', brow: 0.42, brows: '#6d3a1a', ears: 1.05, droop: 0.02 }),
      ...beard('#7e451e', 0.13, 0.058),
      ...moustache('#8f5226'),
      ...hood({ cloth: paint.moss, trim: '#7a5a26', patches: ['#6b4a30', paint.olive], fat: 0.08, peak: [[0, 0.07, -0.045], [-0.01, 0.13, -0.085], [-0.04, 0.15, -0.15], [-0.075, 0.1, -0.2], [-0.085, 0.03, -0.205]], charm: tipBell(paint.shine) }),
    ]),
    ...arm(rig, 0, { skin, cloth: '#8d7a4e', short: true, bracer: '#5c3a26' }),
    ...arm(rig, 1, { skin, cloth: '#8d7a4e', short: true, wraps: '#b8a676' }),
    ...hatchet(heldAt(at, turn, 0.12), turn, 0.6, '#828a88'),
    ...lashing(heldAt(at, turn, 0.27), turn, 0.05, 5, 0.01, '#75281c'),
    ...fist(rig, 0, skin, 0.046),
    ...fist(rig, 1, skin, 0.046),
  ];
}

function bundle(paint: ReturnType<typeof paintOf>): Piece[] {
  const branches = Array.from({ length: 18 }, (_, k) => {
    const a = k * 2.4;
    const r = 0.092 * Math.sqrt((k + 0.5) / 18);
    const [x, z] = [sin(a) * r * 1.25, cos(a) * r];
    const long = 0.25 + 0.05 * sin(k * 1.9);
    return wire(['#5d4a36', '#6f5840', '#4c3b2b', '#7a6448'][k % 4], [[x * 1.15, -long, z], [x + 0.012 * sin(k), 0, z], [x * 1.3 + 0.03 * sin(k * 2.2), long, z * 1.2 + 0.02 * cos(k * 1.4)]], 0.028, 1);
  }).flat();
  const twigs = Array.from({ length: 10 }, (_, k) => {
    const a = k * 2.1;
    const from: Vec = [sin(a) * 0.09, 0.14 + 0.05 * sin(k), cos(a) * 0.07];
    return bend('#6f5840', [from, [from[0] * 1.6, from[1] + 0.07, from[2] * 1.5], [from[0] * 1.9 + 0.02 * sin(k * 3), from[1] + 0.13, from[2] * 1.6]], [0.008, 0.006, 0.0015], 1);
  }).flat();
  return [
    ...branches,
    ...twigs,
    ...[-0.12, 0.1].flatMap((y) => lashing([0, y, 0], [0, 0, 0], 0.26, 3, 0.017)),
    ...toadstool([0.09, 0.02, -0.085], 0.045, 0.06, 0.5),
    ...toadstool([0.06, -0.05, -0.1], 0.03, 0.044, 0.2),
    ...toadstool([-0.09, 0.05, -0.08], 0.035, 0.05, -0.5),
    ...lantern([0.14, 0.1, -0.02], [0, 0, 0], 0.13, paint.brass),
    ...Array.from({ length: 9 }, (_, k) => orb(['#5f6c2e', '#4a5626', '#74803a'][k % 3], [-0.09 + k * 0.022, 0.05 + 0.03 * sin(k * 2), -0.1 + 0.01 * cos(k)], [0.04, 0.026, 0.03])),
    ...toad([-0.02, 0.24, 0.01], [0, 2.7, 0], 0.08),
  ];
}

export function rootGatherer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#8c9366';
  const staff: Vec = [0.24, 0.07, 0.17];
  const lean: Vec = [-0.05, 0, -0.03];
  const chop: Vec = [0.9, 0.3, 0.35];
  const grip: Vec = [-0.24, 0.42, 0.13];
  const rig = rigOf({
    hips: [-0.01, 0.365, -0.03],
    spine: [0.62, 0.05, -0.02],
    head: [0.0, 0.08, 0.06],
    feet: [{ at: [-0.09, 0.078, -0.1], toe: -0.35 }, { at: [0.09, 0.078, 0.09], toe: 0.2 }],
    hands: [{ at: grip, turn: chop }, { at: heldAt(staff, lean, 0.5), turn: lean }],
  });
  return [
    ...mire(paint, 57),
    ...root([[0.29, 0.03, 0.0], [0.2, 0.1, -0.04], [0.16, 0.13, -0.15], [0.05, 0.08, -0.26]], 0.04),
    ...puddle([-0.1, 0.19], 0.17, 0.9),
    ...reeds([-0.22, 0.06, 0.05], 0.25, 6),
    ...toadstools([-0.17, 0.07, -0.17], 1),
    ...flotsam([0.02, 0.07, 0.24], 1.3, '#6f5840'),
    ...leg(rig, 0, { skin, cloth: '#54463a', wraps: '#a8986a' }),
    ...leg(rig, 1, { skin, cloth: '#54463a', boots: '#4a3626' }),
    ...onChest(rig, [
      ...trunk(skin, '#5a4a30'),
      ...dress('#6a3a2a', '#8a7a52', 0.19, 0.155, 0.45),
      ...skirt(0.0, { colors: [paint.olive, paint.moss], outlines: DAGS, count: 7, size: [0.066, 0.15], radius: 0.1, tilt: 0.42, from: -0.9, sweep: 1.8 }),
      ...belt(LEATHER, paint.brass),
      ...cowl(paint.olive, ['#7a5a26', paint.moss], 0.262, 0.95),
      ...crescent(paint.shine, [0.0, 0.22, 0.1], 0.045, [0.2, 0, 0.5]),
      ...keyring([0.1, -0.02, 0.03], [0, 1.1, 0], 0.065, paint.shine),
      ...patch('#7c5a22', [-0.08, -0.08, 0.12], [-0.45, -0.5, 0.1], [0.07, 0.07], '#d6c690', 0.3),
      ...set(bundle(paint), [0.0, 0.2, -0.17], [-0.2, 0, 0.42]),
      ...[-1, 1].flatMap((s) => bend('#ab915c', [[s * 0.05, 0.12, -0.12], [s * 0.085, 0.262, -0.02], [s * 0.095, 0.19, 0.085], [s * 0.1, 0.08, 0.02]], [0.0095, 0.0095], 3)),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'long', mouth: 'purse', lashes: true, brow: 0.05, old: true, ears: 1.1, droop: 0.25, hoops: paint.brass, slim: 0.92 }),
      { form: 'turned', color: '#7a5a26', at: [0, 0.066, -0.014], size: [0.182, 0.125, 0.192], shape: [[0.5, -0.5], [0.515, -0.2], [0.48, 0.12], [0.36, 0.38], [0.12, 0.5]] },
      ...skirt(0.03, { colors: ['#7a5a26', '#94702f'], outlines: DAGS, count: 7, size: [0.06, 0.15], radius: 0.092, flat: 1, tilt: 0.05, from: PI - 1.25, sweep: 2.5 }),
      ...bend('#94702f', Array.from({ length: 13 }, (_, k): Vec => [sin(k * 0.5236) * 0.094, 0.036 + cos(k * 0.5236) * 0.012, -0.014 + cos(k * 0.5236) * 0.096]), [0.011, 0.011], 1),
      ...locks('#a39a84', 9, (t) => [(t - 0.5) * 0.15, 0.05, 0.06 - Math.abs(t - 0.5) * 0.09], (t) => [(t - 0.5) * 0.06, -0.03 - 0.07 * Math.abs(t - 0.5) * 2, 0.016], 0.0115),
    ]),
    ...arm(rig, 0, { skin, cloth: '#6a3a2a', wraps: '#a8986a' }),
    ...arm(rig, 1, { skin, cloth: '#6a3a2a', wraps: '#a8986a' }),
    ...hatchet(heldAt(grip, chop, 0.07), chop, 0.27),
    ...fist(rig, 0, skin, 0.042),
    ...set(bend('#6f5840', [[0, 0, 0], [0.012, 0.2, 0], [-0.008, 0.42, 0.005], [0.01, 0.6, 0], [0.06, 0.7, 0.0], [0.03, 0.76, 0.01], [-0.02, 0.72, 0.01]], [0.013, 0.015, 0.016, 0.017, 0.016, 0.012, 0.005], 4), staff, lean),
    ...lashing(heldAt(staff, lean, 0.58), lean, 0.048, 4, 0.01, '#75281c'),
    ...fist(rig, 1, skin, 0.046),
  ];
}
