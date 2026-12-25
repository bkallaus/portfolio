import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { ball, bead, type Piece, ring, slab } from '../../avatars/piece.ts';
import { limb, metal, set } from '../kit.ts';
import { arm, belt, cuirass, fist, furMantle, heldAt, jerkin, leg, onChest, onHead, pouch, rigOf, sash, shoulderPlate, trunk } from './body.ts';
import { boneHeap, flotsam, headstone, hoard, mire, puddle, reeds, root, toadstools } from './ground.ts';
import { braid, chinStrap, cowl, face, hood, locks, pot, tipBell } from './head.ts';
import { bend, chain, cleaver, crescent, DAGS, dagger, IRON, keyring, LEATHER, lashing, locate, type Paint, paintOf, plank, rope, skirt, WOOD } from './parts.ts';

const SKIN = '#7c8a45';

function door(paint: Paint): Piece[] {
  const boards = [-0.108, -0.036, 0.036, 0.108];
  return [
    ...boards.flatMap((x, k) => plank([x, k % 2 ? 0.008 : -0.006, 0], [0, 0, 0.01 * (k - 1.5)], [0.07, 0.6 - (k % 2) * 0.03, 0.026], ['#7d5836', '#8c6540', '#6f4d30', '#86603a'][k], k * 1.9)),
    ...[0.2, -0.2].flatMap((y) => [
      slab('#5d4029', [0, y, -0.02], [0.28, 0.05, 0.022]),
      ...metal(
        slab(IRON, [-0.03, y, 0.017], [0.23, 0.034, 0.012]),
        slab(shade(IRON, 0.8), [-0.142, y, 0.012], [0.026, 0.08, 0.034]),
        ...[1, -1].flatMap((s) => bend(IRON, [[0.08, y, 0.018], [0.108, y + s * 0.02, 0.018], [0.1, y + s * 0.044, 0.018]], [0.009, 0.008, 0.003], 2)),
        ...[-0.11, -0.05, 0.01, 0.06].map((x) => bead(shade(IRON, 1.35), [x, y, 0.026], [0.016, 0.016, 0.012])),
      ),
    ]),
    ...metal(slab(paint.brass, [0.112, -0.03, 0.018], [0.036, 0.09, 0.012]), bead(paint.shine, [0.112, -0.012, 0.036], [0.034, 0.034, 0.034]), slab('#1c1714', [0.112, -0.052, 0.026], [0.009, 0.022, 0.006])),
    ...crescent(paint.shine, [-0.004, 0.0, 0.024], 0.17, [0, 0, 0.5]),
    ...metal(ring(IRON, [0, 0.115, 0.03], [0.07, 0.07, 0.014], [0.2, 0, 0]), bead(paint.brass, [0, 0.148, 0.026], [0.036, 0.03, 0.026])),
    slab(LEATHER, [0, 0.02, -0.052], [0.03, 0.17, 0.012]),
  ];
}

export function doorThief(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const rig = rigOf({
    hips: [-0.01, 0.4, -0.03],
    spine: [0.42, -0.1, 0.02],
    head: [0.08, 0.02, 0.06],
    feet: [{ at: [-0.135, 0.078, -0.07], toe: -0.7 }, { at: [0.1, 0.078, 0.06], toe: 0.25 }],
    hands: [{ at: [-0.31, 0.69, 0.1], turn: [0.25, 0, 0.35] }, { at: [0.215, 0.45, 0.14], turn: [0, 0.35, -0.08] }],
  });
  return [
    ...mire(paint, 1),
    ...puddle([-0.03, 0.2], 0.18),
    ...root([[-0.29, 0.03, 0.06], [-0.2, 0.1, 0.12], [-0.08, 0.075, 0.13], [0.03, 0.06, 0.16]], 0.034),
    ...toadstools([-0.21, 0.07, 0.14], 1),
    ...flotsam([0.18, 0.07, -0.18], 0.6),
    ...hoard([0.02, 0.075, -0.22], paint, 2),
    ...leg(rig, 0, { skin: SKIN, cloth: '#6d5a3c', wraps: '#b8a676', patch: '#75281c' }),
    ...leg(rig, 1, { skin: SKIN, cloth: '#6d5a3c', boots: LEATHER, buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(SKIN, '#5b4a34'),
      ...jerkin(['#7a4e2c', paint.olive, '#94683c', '#5c3a26', '#75281c'], '#d6c690'),
      ...skirt(0.0, { colors: [paint.olive, paint.moss, '#7a4e2c'], outlines: DAGS, count: 13, size: [0.062, 0.13], radius: 0.09, tilt: 0.24 }),
      ...belt(LEATHER, paint.brass),
      ...sash('#4f3320', paint.brass),
      ...pouch([-0.098, -0.01, 0.045], [0, -0.9, 0], 0.07, '#8a5c34', paint.brass),
      ...keyring([0.075, -0.012, 0.09], [0, 0.4, 0], 0.075, paint.shine),
      ...cowl(paint.moss, [paint.olive]),
    ]),
    ...onHead(rig, [
      ...face({ skin: SKIN, nose: 'hook', mouth: 'grin', warts: true, brow: 0.35, hoops: paint.shine }),
      ...hood({ cloth: paint.moss, trim: paint.pale, patches: ['#75281c', '#7a4e2c', '#b59a5a'], peak: [[0, 0.07, -0.04], [0, 0.16, -0.07], [-0.02, 0.22, -0.13], [-0.05, 0.2, -0.21], [-0.075, 0.12, -0.245]], charm: tipBell(paint.shine) }),
    ]),
    ...arm(rig, 0, { skin: SKIN, cloth: '#8d7a4e', short: true, wraps: '#b8a676' }),
    ...arm(rig, 1, { skin: SKIN, cloth: '#8d7a4e', bracer: '#5c3a26' }),
    ...cleaver([-0.31, 0.69, 0.1], [0.25, 0, 0.35], 0.36),
    ...fist(rig, 0, SKIN),
    ...set(door(paint), [0.235, 0.43, 0.205], [-0.06, 0.32, -0.1]),
    ...fist(rig, 1, SKIN),
  ];
}

const ELM = '#76824a';

const spikedBall = (color: string): Piece[] => metal(ball(color, [0, 0, 0], [0.12, 0.12, 0.12]), ...[[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0.6, 0.6, 0.5], [-0.6, 0.6, 0.5], [0.6, -0.6, 0.5], [-0.6, -0.6, 0.5], [0.6, 0.6, -0.5], [-0.6, 0.6, -0.5]].map(([x, y, z]) => limb(shade(color, 1.35), [x * 0.052, y * 0.052, z * 0.052], [x * 0.1, y * 0.1, z * 0.1], 0.026, 0.003)));

export function gravestoneSentry(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const swing: [number, number, number] = [0.3, 0, 0.9];
  const grip: [number, number, number] = [-0.26, 0.8, 0.04];
  const rig = rigOf({
    hips: [-0.05, 0.39, -0.08],
    spine: [0.32, 0.25, -0.05],
    head: [0.12, 0.05, -0.1],
    feet: [{ at: [-0.17, 0.078, -0.12], toe: -0.75 }, { at: [0.05, 0.078, -0.02], toe: 0.15 }],
    hands: [{ at: grip, turn: swing }, { at: [0.2, 0.55, 0.15], turn: [0, 0, 1.45] }],
  });
  const end = heldAt(grip, swing, 0.17);
  const stone = '#8a8f86';
  return [
    ...mire(paint, 4),
    ...boneHeap([-0.12, 0.075, 0.17], 0.4),
    ...reeds([-0.24, 0.06, 0.05], 0.24, 1),
    ...toadstools([0.02, 0.07, 0.25], 0.8),
    ...boneHeap([0.19, 0.075, -0.16], 2.2, 0.8),
    ...leg(rig, 0, { skin: ELM, cloth: '#7a5a48', boots: '#59412f', plate: IRON }),
    ...leg(rig, 1, { skin: ELM, cloth: '#7a5a48', boots: '#6b4a30', plate: '#8b7a4a' }),
    ...onChest(rig, [
      ...trunk(ELM, '#54412f'),
      ...cuirass('#77828a', paint.brass, 4),
      ...skirt(-0.02, { colors: ['#6e241e', '#571c1a', '#7d3226'], outlines: DAGS, count: 13, size: [0.066, 0.13], radius: 0.098, tilt: 0.26 }),
      ...belt('#5c3c24', paint.shine, 0.016),
      ...furMantle('#8a7352', 0.245, 0.9),
      ...pouch([0.1, -0.015, 0.03], [0, 1.1, 0], 0.068, '#7a5a34', paint.brass),
      ...dagger([-0.1, -0.02, 0.05], [0.2, 0, 2.8], 0.16, paint.brass),
    ]),
    ...onHead(rig, [
      ...face({ skin: ELM, nose: 'long', mouth: 'smirk', lashes: true, brow: 0.22, ears: 1.08, droop: 0.12, hoops: paint.shine, slim: 0.92 }),
      ...locks('#7e3515', 13, (t) => [Math.sin((t - 0.5) * 4.6) * 0.082, 0.05, -Math.cos((t - 0.5) * 4.6) * 0.09 - 0.005], (t) => [Math.sin((t - 0.5) * 4.6) * 0.03, -0.12, -Math.cos((t - 0.5) * 3) * 0.045], 0.016),
      ...braid('#8a3c18', [[0.09, 0.0, 0.0], [0.115, -0.06, 0.05], [0.1, -0.13, 0.09], [0.085, -0.19, 0.1]], 0.034, paint.shine),
      ...braid('#8a3c18', [[-0.09, 0.0, 0.0], [-0.11, -0.06, 0.045], [-0.1, -0.12, 0.08], [-0.09, -0.18, 0.085]], 0.034, paint.shine),
      ...pot([0, 0.1, -0.014], [-0.14, 0, 0.1], 0.86),
      ...chinStrap(),
    ]),
    ...arm(rig, 0, { skin: ELM, cloth: '#a08a58', short: true, bracer: '#5c3a26' }),
    ...arm(rig, 1, { skin: ELM, cloth: '#a08a58', short: true, wraps: '#c0ae80', pad: IRON }),
    ...shoulderPlate(rig, 0, ['#8b7a4a', paint.shine], 0.95, true),
    ...plank(grip, swing, [0.032, 0.34, 0.032], WOOD, 2),
    ...lashing(heldAt(grip, swing, -0.07), swing, 0.052, 4),
    ...metal(ring(IRON, end, [0.045, 0.045, 0.014], [0, 0.4, 0])),
    ...chain([end, [end[0] - 0.03, end[1] + 0.05, 0.1], [end[0] + 0.02, end[1] + 0.09, 0.12], [end[0] + 0.1, end[1] + 0.12, 0.1]], 0.03),
    ...set(spikedBall('#5f6668'), [end[0] + 0.15, end[1] + 0.13, 0.09], [0.4, 0.5, 0.2]),
    ...fist(rig, 0, ELM),
    ...headstone([0.12, 0.045, 0.16], [-0.1, 0.22, -0.07], 0.47, stone),
    ...rope([[-0.19, 0.17, 0.02], [-0.1, 0.165, 0.063], [0, 0.155, 0.068], [0.1, 0.165, 0.063], [0.19, 0.17, 0.02]].map((p) => locate(p as unknown as readonly [number, number, number], [0.12, 0.045, 0.16], [-0.1, 0.22, -0.07])), 0.02),
    ...fist(rig, 1, ELM, 0.07),
  ];
}
