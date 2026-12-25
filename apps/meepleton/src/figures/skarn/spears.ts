import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { arm, belt, fist, furMantle, heldAt, jerkin, leg, onChest, onHead, openHand, pouch, rigOf, sash, scales, shoulderPlate, trunk } from './body.ts';
import { boneHeap, crate, flotsam, headstone, hoard, mire, puddle, reeds, root, toadstools } from './ground.ts';
import { bigHelm, braid, cowl, face, hood, locks } from './head.ts';
import { bell, bend, chain, DAGS, dagger, fork, goblet, IRON, keyring, knife, LEATHER, lantern, lashing, paintOf, sack, skirt, STEEL, spoon, TONGUE } from './parts.ts';

const { PI, sin, cos } = Math;

function knifeFork(): Piece[] {
  return [
    tube('#6b4a30', [0, -0.52, 0], [0, 0.34, 0], [0.013, 0.0145, 0.014, 0.0155, 0.014]),
    ...metal(
      tube(IRON, [0, 0.27, 0], [0, 0.4, 0], [0.021, 0.019, 0.015]),
      ...bend(IRON, [[-0.1, 0.47, 0], [-0.07, 0.42, 0], [0, 0.4, 0], [0.07, 0.42, 0], [0.1, 0.47, 0]], [0.011, 0.014, 0.017, 0.014, 0.011], 4),
      ...[-0.1, 0, 0.1].map((x) => blade(STEEL, [x, x ? 0.57 : 0.55, 0], [0.026, x ? 0.26 : 0.34, 0.026], [0, 0, 0], 0.7)),
      ring(IRON, [0, -0.52, 0], [0.036, 0.036, 0.02], [PI / 2, 0, 0]),
    ),
    ...knife([0.034, 0.3, 0], [0, 0, -0.42], 0.17),
    ...knife([-0.034, 0.27, 0], [0, 0, 0.5], 0.15, '#a3a9a4'),
    ...knife([0, 0.22, 0.028], [0.5, 0, 0], 0.14, '#7d8686'),
    ...lashing([0, 0.285, 0], [0, 0, 0], 0.066, 6, 0.0115),
    ...lashing([-0.05, 0.408, 0], [0, 0, 1.3], 0.04, 4, 0.009),
    ...lashing([0.05, 0.408, 0], [0, 0, -1.3], 0.04, 4, 0.009),
    ...lashing([0, -0.09, 0], [0, 0, 0], 0.04, 8, 0.01, '#7a5a34'),
  ];
}

export function pitchforkLurker(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#828a4c';
  const at: Vec = [-0.02, 0.5, 0.17];
  const turn: Vec = [0.55, 0.05, -1.12];
  const back = heldAt(at, turn, -0.2);
  const front = heldAt(at, turn, 0.12);
  const ochre = '#7c5a22';
  const rig = rigOf({
    hips: [-0.04, 0.35, -0.03],
    spine: [0.55, 0.25, 0.02],
    head: [-0.02, 0.24, 0.1],
    feet: [{ at: [-0.19, 0.078, -0.12], toe: -0.7 }, { at: [0.13, 0.078, 0.1], toe: 0.5 }],
    hands: [{ at: back, turn }, { at: front, turn }],
    elbows: [[-0.9, 0.5, -0.5], [0.8, -0.7, 0.1]],
  });
  return [
    ...mire(paint, 13),
    ...root([[-0.28, 0.02, 0.02], [-0.2, 0.09, 0.1], [-0.12, 0.1, 0.2], [0.0, 0.05, 0.27]], 0.036),
    ...puddle([0.0, 0.05], 0.2, 2),
    ...toadstools([-0.16, 0.07, 0.19], 0.85),
    ...headstone([0.17, 0.045, -0.17], [-0.25, -0.4, -0.25], 0.22, '#777c70'),
    ...hoard([-0.02, 0.07, -0.22], paint, 1, 0.7),
    ...leg(rig, 0, { skin, cloth: '#5a4a38', boots: '#57402d', buckle: paint.brass }),
    ...leg(rig, 1, { skin, cloth: '#5a4a38', wraps: '#a8986a', patch: ochre }),
    ...onChest(rig, [
      ...trunk(skin, '#4d4030'),
      ...jerkin([paint.olive, '#6b4a30', paint.moss, '#7d5a36'], '#d6c690'),
      ...skirt(0.0, { colors: [paint.moss, '#6b4a30', paint.olive, ochre], outlines: DAGS, count: 13, size: [0.064, 0.13], radius: 0.09, tilt: 0.25 }),
      ...belt(LEATHER, paint.brass),
      ...cowl(ochre, ['#8f6a2c']),
      ...bend(LEATHER, [[0.07, 0.24, -0.06], [0.1, 0.2, 0.05], [0.05, 0.11, 0.094], [-0.07, 0.06, 0.075], [-0.1, 0.08, -0.02]], [0.012, 0.012], 2),
      ...pouch([0.098, -0.01, 0.045], [0, 0.95, 0], 0.07, '#8a5c34', paint.brass),
      ...sack([-0.015, 0.16, -0.17], [-0.45, 0, 0.12], 0.25, '#8f7a4c', ['#75281c', paint.olive], [...goblet([0.05, 0.6, 0.02], [0.3, 0, 0.5], 0.36, paint.shine), ...spoon([-0.16, 0.68, 0], [0, 0.3, 0.4], 0.5, '#a9a48c'), ...fork([0.02, 0.7, -0.1], [-0.2, 0, -0.1], 0.5)]),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'long', mouth: 'grin', brow: 0.45, warts: true, ears: 1.1, droop: -0.1, hoops: paint.shine }),
      ...hood({ cloth: ochre, trim: paint.pale, patches: [paint.olive, '#75281c'], fat: 0.086, peak: [[0, 0.07, -0.04], [0.01, 0.17, -0.06], [0.05, 0.26, -0.085], [0.12, 0.31, -0.1], [0.19, 0.29, -0.1], [0.22, 0.22, -0.095]], charm: [...metal(ring(IRON, [0, -0.008, 0], [0.022, 0.022, 0.006])), ...spoon([0.004, -0.06, 0], [Math.PI, 0, 0.1], 0.12)] }),
    ]),
    ...arm(rig, 0, { skin, cloth: '#8a7a52', wraps: '#a8986a' }),
    ...arm(rig, 1, { skin, cloth: '#8a7a52', short: true, bracer: '#5c3a26' }),
    ...set(knifeFork(), at, turn),
    ...fist(rig, 0, skin, 0.048),
    ...fist(rig, 1, skin, 0.048),
  ];
}

function lampPost(brass: string, cloth: string): Piece[] {
  const iron = '#4d5554';
  return [
    ...metal(
      tube(iron, [0, 0, 0], [0, 0.86, 0], [0.024, 0.021, 0.018, 0.0165, 0.016]),
      ...around(6, (a) => tube(shade(iron, 1.25), [sin(a) * 0.017, 0.12, cos(a) * 0.017], [sin(a) * 0.0145, 0.8, cos(a) * 0.0145], [0.004, 0.004])),
      ...[0.04, 0.1, 0.36, 0.82].map((y, k) => tube(k % 2 ? brass : iron, [0, y - 0.02, 0], [0, y + 0.02, 0], [0.022, 0.034 - k * 0.002, 0.022])),
      ...[-1, 1].flatMap((s) => bend(iron, [[0, 0.82, 0], [s * 0.07, 0.79, 0], [s * 0.1, 0.84, 0], [s * 0.07, 0.88, 0]], [0.009, 0.009, 0.007, 0.003], 3)),
      tube(STEEL, [0, 1.12, 0], [0, 1.18, 0], [0.012, 0.02, 0.012]),
      blade(STEEL, [0, 1.28, 0], [0.066, 0.24, 0.024], undefined, 0.3),
      ...[-1, 1].map((s) => blade(STEEL, [s * 0.045, 1.17, 0], [0.026, 0.1, 0.016], [0, 0, -s * 1.1], 0.3)),
    ),
    ...lantern([0, 0.98, 0], [0, 0.3, 0], 0.26, brass),
    ...skirt(0.8, { colors: [cloth, shade(cloth, 0.8)], outlines: DAGS, count: 3, size: [0.05, 0.16], radius: 0.022, flat: 1, tilt: 0.12, from: -0.8, sweep: 1.6 }),
    ...lashing([0, 0.77, 0], [0, 0, 0], 0.052, 4, 0.01),
  ];
}

export function lampPostLookout(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#6f8450';
  const foot: Vec = [-0.225, 0.07, 0.1];
  const turn: Vec = [0.03, 0, 0.05];
  const grip = heldAt(foot, turn, 0.52);
  const rig = rigOf({
    hips: [0.0, 0.44, -0.02],
    spine: [0.26, 0.18, -0.1],
    head: [-0.02, 0.28, -0.06],
    feet: [{ at: [-0.1, 0.078, -0.03], toe: -0.4 }, { at: [0.13, 0.225, 0.08], toe: 0.4 }],
    hands: [{ at: grip, turn }, { at: [0.165, 0.895, 0.215], turn: [1.15, 0.1, 1.25], open: 0.25 }],
    elbows: [[-0.8, -0.6, -0.4], [1, 0.1, -0.1]],
  });
  return [
    ...mire(paint, 17),
    ...crate([0.14, 0.05, 0.06], [0, 0.35, 0], 0.17, '#7a5836'),
    ...hoard([-0.06, 0.07, 0.22], paint, 4, 0.8),
    ...boneHeap([0.02, 0.07, -0.21], 1.2),
    ...reeds([0.21, 0.06, -0.13], 0.26, 3),
    ...flotsam([-0.17, 0.07, -0.16], -0.5),
    ...toadstools([0.05, 0.07, 0.26], 0.65),
    ...leg(rig, 0, { skin, cloth: '#6b5a72', boots: '#4f3a2c', buckle: paint.shine }),
    ...leg(rig, 1, { skin, cloth: '#6b5a72', boots: '#6b4a30', patch: paint.olive, buckle: paint.shine }),
    ...onChest(rig, [
      ...trunk(skin, '#5a4a38'),
      ...scales([STEEL, '#7c8484', '#9a9478', paint.brass], 5, 0.215, 0.05, { count: 13, size: [0.05, 0.052], shine: true, outline: TONGUE }),
      ...skirt(0.0, { colors: [paint.olive, paint.moss], outlines: DAGS, count: 12, size: [0.072, 0.15], radius: 0.093, tilt: 0.28 }),
      ...belt(LEATHER, paint.brass),
      ...sash('#75281c', paint.shine, -1),
      ...furMantle('#7a6448', 0.24, 0.95),
      ...dagger([0.1, -0.03, 0.04], [0.3, 0, 2.7], 0.18, paint.brass),
      ...keyring([-0.09, -0.025, 0.05], [0, -0.8, 0], 0.075, paint.shine),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'snub', mouth: 'smirk', lashes: true, brow: 0.15, ears: 1.12, droop: 0.05, hoops: paint.shine, slim: 0.9 }),
      ...bigHelm('#7f8886', paint.brass, [0, 0.112, -0.008], [-0.2, 0, -0.1], 0.84, ['#75281c', '#5a1f18', '#8a3a24', '#75281c']),
      ...locks('#c9a53e', 7, (t) => [sin((t - 0.5) * 3) * 0.07, 0.03, -cos((t - 0.5) * 3) * 0.08 - 0.01], (t) => [sin((t - 0.5) * 3) * 0.02, -0.1, -0.02], 0.016),
      ...braid('#b08c30', [[0.08, 0.02, -0.02], [0.12, -0.05, -0.03], [0.11, -0.13, -0.02], [0.12, -0.2, 0.0]], 0.034, '#75281c'),
      ...braid('#b08c30', [[-0.08, 0.02, -0.02], [-0.115, -0.05, -0.02], [-0.11, -0.13, 0.01], [-0.1, -0.2, 0.03]], 0.034, '#75281c'),
    ]),
    ...arm(rig, 0, { skin, cloth: '#a08a58', short: true, bracer: '#5c3a26' }),
    ...arm(rig, 1, { skin, cloth: '#a08a58', short: true, wraps: '#b8a676' }),
    ...shoulderPlate(rig, 0, ['#7f8886', paint.brass], 0.94),
    ...set(lampPost(paint.brass, paint.olive), foot, turn, 0.98),
    ...chain([heldAt(foot, turn, 0.83), [-0.17, 0.79, 0.14], [-0.14, 0.72, 0.13]], 0.022, '#8b7a4a'),
    ...fist(rig, 0, skin, 0.054),
    ...openHand(rig, 1, skin),
    ...set(bell([0, 0, 0], [0, 0, 0], 0.05, paint.shine), [-0.14, 0.695, 0.13]),
  ];
}
