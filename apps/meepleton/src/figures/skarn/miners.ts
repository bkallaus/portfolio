import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { pair, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { rock, tube } from '../parts.ts';
import { arm, belt, dress, fist, heldAt, jerkin, leg, onChest, onHead, openHand, pouch, rigOf, sash, trunk } from './body.ts';
import { boneHeap, headstone, hoard, mire, puddle, root, toadstools } from './ground.ts';
import { braid, brimHat, chinStrap, cowl, face, locks, pot } from './head.ts';
import { bell, bend, candle, chain, crescent, DAGS, IRON, keyring, LEATHER, lantern, lashing, orb, paintOf, patch, plank, rope, sack, skirt, STEEL } from './parts.ts';
import { crystals, pickaxe, shovel } from './treasure.ts';

const { PI, sin, cos } = Math;

function openGrave(): Piece[] {
  return [
    slab('#15110e', [0.0, 0.066, 0.16], [0.36, 0.02, 0.15], [0, -0.12, 0]),
    ...plank([0.0, 0.088, 0.16], [-PI / 2 + 0.16, 0, PI / 2 - 0.1], [0.12, 0.3, 0.022], '#5b4432', 3),
    ...plank([0.045, 0.108, 0.205], [-PI / 2 + 0.3, 0.12, PI / 2 + 0.22], [0.1, 0.24, 0.016], '#6f5540', 5),
    ...crescent('#a89a6c', [0.05, 0.122, 0.21], 0.05, [-PI / 2 + 0.3, 0.12, 0.5]),
    ...Array.from({ length: 15 }, (_, k) => orb(shade('#4f3d29', 0.85 + (k % 4) * 0.14), [-0.19 + sin(k * 2.4) * 0.05 + 0.02 * k * 0.3, 0.078 + (k % 3) * 0.016, 0.2 + cos(k * 2.4) * 0.045 - k * 0.004], [0.055, 0.042, 0.05], [0, k, 0])),
  ];
}

export function graveLanternDigger(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#828b66';
  const foot: Vec = [-0.205, 0.145, 0.11];
  const upright: Vec = [-0.04, 0.3, 0.05];
  const lamp: Vec = [0.26, 0.86, 0.14];
  const rig = rigOf({
    hips: [0.0, 0.4, -0.05],
    spine: [0.24, 0.1, -0.05],
    head: [-0.02, 0.18, -0.06],
    feet: [{ at: [-0.11, 0.078, -0.03], toe: -0.4 }, { at: [0.13, 0.078, -0.08], toe: 0.55 }],
    hands: [{ at: heldAt(foot, upright, 0.5), turn: upright }, { at: lamp, turn: [0, 0.4, PI / 2 - 0.15] }],
    elbows: [[-0.9, -0.3, -0.4], [0.9, -0.5, -0.2]],
  });
  return [
    ...mire(paint, 63),
    ...openGrave(),
    ...headstone([0.05, 0.045, -0.2], [-0.12, 0.2, 0.1], 0.25, '#767c70'),
    ...boneHeap([0.22, 0.075, 0.09], -0.6, 0.85),
    ...toadstools([0.24, 0.07, -0.08], 0.75),
    ...root([[-0.29, 0.02, -0.03], [-0.23, 0.08, -0.1], [-0.13, 0.08, -0.19], [-0.02, 0.04, -0.28]], 0.03),
    ...leg(rig, 0, { skin, cloth: '#4e4a44', boots: '#3f3026', buckle: paint.brass }),
    ...leg(rig, 1, { skin, cloth: '#4e4a44', boots: '#3f3026', patch: '#7c5a22', buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#8a7a54'),
      ...jerkin(['#5a4632', '#6b4a30', '#4a3828'], '#cdb988'),
      ...skirt(0.0, { colors: [paint.moss, shade(paint.moss, 0.82)], outlines: DAGS, count: 11, size: [0.084, 0.24], radius: 0.1, tilt: 0.24, from: 0.5, sweep: 5.28 }),
      ...pair(...bend(paint.olive, [[0.03, 0.03, 0.098], [0.045, 0.12, 0.104], [0.06, 0.22, 0.084], [0.062, 0.265, 0.02]], [0.017, 0.02, 0.018, 0.012], 3)),
      ...belt(LEATHER, paint.brass, 0.016, 0.036),
      ...keyring([-0.075, -0.02, 0.088], [0, -0.5, 0], 0.09, paint.shine),
      ...cowl('#5a4632', ['#6b4a30'], 0.262, 0.98),
      ...candle([0.095, 0.01, 0.06], 0.055, '#ff8a1c', 0.022),
      ...rope([[0.09, 0.0, -0.05], [0.13, -0.07, -0.04], [0.11, -0.12, 0.0], [0.09, -0.04, 0.02]], 0.015),
      ...pouch([0.07, -0.025, 0.09], [0, 0.6, 0], 0.07, '#8a5c34', paint.brass),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'long', mouth: 'smirk', brow: 0.12, old: true, ears: 1.12, droop: 0.12, hoops: paint.brass }),
      ...brimHat('#4a4436', '#7a2f20', [0, 0.085, -0.01], [-0.12, 0, 0.07], 0.32, 0.12),
      ...candle([-0.06, 0.1, 0.085], 0.05, '#ff8a1c', 0.026),
      ...candle([0.075, 0.095, 0.075], 0.035, '#ff8a1c', 0.026),
      ...candle([-0.005, 0.205, -0.015], 0.055, '#ff8a1c', 0.028),
      ...locks('#8f8a78', 11, (t) => [sin((t - 0.5) * 4) * 0.08, 0.05, -cos((t - 0.5) * 4) * 0.08 - 0.01], (t) => [sin((t - 0.5) * 4) * 0.035, -0.13, -cos((t - 0.5) * 3) * 0.03], 0.0125),
    ]),
    ...arm(rig, 0, { skin, cloth: paint.olive, wraps: '#a8986a' }),
    ...arm(rig, 1, { skin, cloth: paint.olive, wraps: '#a8986a' }),
    ...shovel(heldAt(foot, upright, 0.27), [upright[0] + PI, -upright[1], -upright[2]], 0.54),
    ...fist(rig, 0, skin, 0.046),
    ...metal(tube(IRON, [lamp[0] - 0.05, lamp[1] - 0.004, lamp[2] + 0.016], [lamp[0] + 0.08, lamp[1] + 0.006, lamp[2] - 0.026], [0.008, 0.0085, 0.008])),
    ...fist(rig, 1, skin, 0.034),
    ...chain([[lamp[0] + 0.0, lamp[1] - 0.02, lamp[2] + 0.02], [lamp[0] + 0.004, lamp[1] - 0.075, lamp[2] + 0.024]], 0.022, paint.brass),
    ...lantern([lamp[0] + 0.004, lamp[1] - 0.185, lamp[2] + 0.024], [0, 0.4, 0.04], 0.18, '#7a7a68'),
  ];
}

export function barrowPicker(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#6c7f4e';
  const at: Vec = [-0.19, 0.57, 0.14];
  const turn: Vec = [-0.62, 0.35, 0.32];
  const prize: Vec = [0.24, 0.72, 0.24];
  const rig = rigOf({
    hips: [0.01, 0.43, -0.02],
    spine: [0.26, 0.15, 0.06],
    head: [-0.04, 0.38, -0.1],
    feet: [{ at: [-0.12, 0.078, -0.06], toe: -0.5 }, { at: [0.12, 0.17, 0.08], toe: 0.35 }],
    hands: [{ at, turn }, { at: prize, turn: [-0.5, 0.4, -0.2], open: 0.75 }],
    elbows: [[-0.9, -0.6, -0.3], [0.8, -0.8, 0]],
  });
  const gems = ['#7a1f8c', '#1f7a9c', '#a01f3a'];
  return [
    ...mire(paint, 68),
    rock('#6a6f66', [0.13, 0.115, 0.08], [0.24, 0.1, 0.2], 0.9, 7),
    rock('#7d8278', [0.2, 0.09, 0.16], [0.16, 0.07, 0.13], 2.4, 6),
    ...crystals([0.25, 0.09, 0.03], [0, 0.3, -0.25], 0.13, '#176a4e'),
    ...crystals([0.09, 0.09, 0.22], [0.2, 1.3, 0.1], 0.09, '#176a4e'),
    ...sack([-0.17, 0.15, -0.14], [0.1, -0.5, 0.15], 0.17, '#8f7a4c', ['#75281c', paint.olive]),
    ...crystals([-0.17, 0.235, -0.14], [0, 0, 0.1], 0.07, gems[0]),
    ...hoard([-0.13, 0.07, 0.2], paint, 2, 0.75),
    ...puddle([-0.02, 0.17], 0.13, 0.3),
    ...boneHeap([0.06, 0.075, -0.22], 2.5, 0.8),
    ...toadstools([-0.24, 0.07, 0.07], 0.7),
    ...leg(rig, 0, { skin, cloth: '#5f4a5a', boots: '#4a3626', plate: '#8b7a4a', buckle: paint.shine }),
    ...leg(rig, 1, { skin, cloth: '#5f4a5a', boots: '#4a3626', plate: IRON, buckle: paint.shine }),
    ...onChest(rig, [
      ...trunk(skin, '#a08a58'),
      ...dress('#a08a58', '#8a7648', 0.07, 0.125),
      ...jerkin(['#5c3a26', '#6b4a30', paint.olive], '#cdb988').slice(0, 70),
      ...belt('#3f2c1e', paint.shine, 0.02, 0.036),
      ...sash('#75281c', paint.shine, 1),
      ...metal(tube(STEEL, [-0.1, -0.09, 0.05], [-0.095, 0.01, 0.06], [0.008, 0.008])),
      ...bell([0.095, -0.04, 0.05], [0, 0, -0.1], 0.05, paint.shine),
      ...pouch([0.06, -0.03, 0.085], [0, 0.6, 0], 0.075, '#8a5c34', paint.brass),
      ...patch('#75281c', [-0.05, -0.03, 0.105], [-0.4, -0.4, 0.1], [0.05, 0.05]),
      ...skirt(0.262, { colors: [paint.olive, paint.moss], outlines: DAGS, count: 11, size: [0.076, 0.06], radius: 0.094, tilt: 0.55 }),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'hook', mouth: 'grin', lashes: true, brow: 0.05, ears: 1.1, droop: -0.05, hoops: paint.shine, slim: 0.92 }),
      ...pot([0, 0.1, -0.012], [-0.24, 0, 0.06], 0.74, '#8a7a4c'),
      ...lashing([0, 0.112, 0.064], [0.2, 0, 0], 0.05, 3, 0.01),
      ...candle([0, 0.1, 0.092], 0.07, '#ff8a1c', 0.032),
      ...chinStrap(),
      ...braid('#23201f', [[-0.05, 0.02, -0.085], [-0.09, -0.05, -0.12], [-0.1, -0.15, -0.1], [-0.12, -0.24, -0.06]], 0.042, paint.shine),
      ...locks('#23201f', 7, (t) => [(t - 0.5) * 0.13, 0.054, 0.064 - Math.abs(t - 0.5) * 0.08], (t) => [(t - 0.5) * 0.07, -0.026, 0.016], 0.0105),
    ]),
    ...arm(rig, 0, { skin, cloth: '#a08a58', short: true, bracer: '#5c3a26' }),
    ...arm(rig, 1, { skin, cloth: '#a08a58', short: true, wraps: '#75281c' }),
    ...pickaxe(heldAt(at, turn, 0.13), turn, 0.44, '#8d9494'),
    ...fist(rig, 0, skin, 0.046),
    ...openHand(rig, 1, skin),
    ...set(crystals([0, 0, 0], [0.2, 0, 0.15], 0.13, '#176a4e').slice(0, 5), [prize[0] + 0.005, prize[1] + 0.03, prize[2] + 0.03], [0, 0, 0]),
  ];
}
