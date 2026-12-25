import type { Livery } from '../../avatars/livery.ts';
import { bead, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, metal, set } from '../kit.ts';
import { glow, tube } from '../parts.ts';
import { arm, belt, dress, fist, heldAt, leg, onChest, onHead, pouch, rigOf, trunk } from './body.ts';
import { boneHeap, hoard, lostCrown, mire, root, toadstools } from './ground.ts';
import { beard, cowl, face, hood, locks, moustache, spectacles, tipBell } from './head.ts';
import { bell, bend, candle, chain, coin, coins, crescent, crown, DAGS, fork, goblet, IRON, key, keyring, LEATHER, lantern, orb, paintOf, patch, sack, skirt, spoon } from './parts.ts';
import { buckler, coffer, sword } from './treasure.ts';

const { PI, sin, cos } = Math;

export function hoardingGrandmother(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#8d9474';
  const foot: Vec = [-0.2, 0.075, 0.2];
  const stand: Vec = [-0.08, 0, 0.04];
  const rig = rigOf({
    hips: [0.02, 0.335, -0.03],
    spine: [0.72, 0.0, -0.02],
    head: [-0.04, 0.02, 0.06],
    feet: [{ at: [-0.075, 0.078, 0.0], toe: -0.25 }, { at: [0.11, 0.078, 0.05], toe: 0.3 }],
    hands: [{ at: heldAt(foot, stand, 0.4), turn: stand }, { at: [0.17, 0.66, 0.06], turn: [0.7, 0, -0.5] }],
    elbows: [[-0.8, -0.6, -0.3], [1, -0.4, 0.2]],
  });
  const loot = [
    ...crown([0.05, 0.56, 0.04], [0.3, 0, -0.3], 0.3, paint.shine),
    ...goblet([-0.17, 0.58, 0], [0.2, 0, 0.5], 0.28, '#b0b4a8'),
    ...spoon([0.2, 0.7, -0.05], [0, 0.4, -0.45], 0.5, '#b0a070'),
    ...fork([-0.02, 0.76, -0.08], [-0.15, 0, 0.1], 0.5),
    ...sword([0.12, 0.62, -0.14], [-0.3, 0.3, -0.35], 0.5, paint.shine),
  ];
  return [
    ...mire(paint, 85),
    ...boneHeap([0.19, 0.075, 0.17], -0.5, 0.8),
    ...hoard([-0.03, 0.07, 0.24], paint, 6, 0.7),
    ...lostCrown([0.21, 0.105, -0.02], [0.3, 0.2, -0.35], paint, 0.085),
    ...toadstools([-0.23, 0.07, 0.05], 0.7),
    ...root([[0.28, 0.02, -0.08], [0.2, 0.08, -0.16], [0.08, 0.09, -0.24], [-0.08, 0.04, -0.28]], 0.03),
    ...leg(rig, 0, { skin, cloth: '#5a4a42', boots: '#5a3a28', buckle: paint.brass }),
    ...leg(rig, 1, { skin, cloth: '#5a4a42', boots: '#5a3a28', buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#5a4a30'),
      ...dress('#4a3a56', '#a8986a', 0.21, 0.16, 0.52),
      ...skirt(0.0, { colors: ['#8a7a52', '#7a6a46'], outlines: DAGS, count: 6, size: [0.07, 0.17], radius: 0.112, tilt: 0.5, from: -0.75, sweep: 1.5 }),
      ...belt(LEATHER, paint.shine, 0.018),
      ...cowl(paint.olive, [paint.moss, '#7c5a22'], 0.27, 1.05),
      ...metal(ring(paint.shine, [0, 0.2, 0.13], [0.05, 0.05, 0.012], [0.4, 0, 0])),
      ...glow(gem('#38a512', [0, 0.2, 0.134], [0.022, 0.03, 0.014], [0.4, 0, 0])),
      ...keyring([-0.085, -0.02, 0.085], [0, -0.7, 0], 0.09, paint.shine),
      ...keyring([0.095, -0.03, 0.075], [0, 0.8, 0], 0.075, '#8a8f8a'),
      ...bell([0.045, -0.05, 0.122], [0, 0, 0.05], 0.045, paint.shine),
      ...sack([0.0, 0.2, -0.205], [-0.62, 0, 0.1], 0.38, '#8f7a4c', ['#75281c', paint.olive, '#23405a'], loot),
      ...[-1, 1].flatMap((s) => bend('#ab915c', [[s * 0.06, 0.32, -0.12], [s * 0.095, 0.28, 0.0], [s * 0.09, 0.2, 0.11], [s * 0.1, 0.06, 0.03], [s * 0.08, 0.05, -0.11]], [0.01, 0.01], 3)),
      ...lantern([0.17, 0.1, -0.13], [0.62, 0, 0], 0.12, paint.brass),
      ...bell([-0.19, 0.12, -0.12], [0.62, 0, 0], 0.075, paint.brass),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'hook', mouth: 'smirk', old: true, warts: true, brow: 0.0, ears: 1.15, droop: 0.32, hoops: paint.shine, slim: 0.92 }),
      ...spectacles(paint.shine),
      ...locks('#a8a18e', 15, (t) => [sin((t - 0.5) * 3.6) * 0.078, 0.062 + 0.02 * cos((t - 0.5) * 3), 0.05 - Math.abs(t - 0.5) * 0.16], (t) => [-sin((t - 0.5) * 3.6) * 0.05, 0.05, -0.09 + Math.abs(t - 0.5) * 0.04], 0.0145),
      orb('#a8a18e', [0, 0.13, -0.05], [0.1, 0.09, 0.1]),
      orb('#969080', [0, 0.172, -0.055], [0.066, 0.056, 0.066]),
      ...metal(ring(paint.shine, [0, 0.152, -0.053], [0.076, 0.076, 0.014], [PI / 2, 0, 0])),
      ...fork([0.055, 0.15, -0.05], [0, 0.3, -0.9], 0.15, paint.shine),
      ...spoon([-0.055, 0.155, -0.05], [0, 0, 0.95], 0.14, '#b0b4a8'),
      ...key([0.01, 0.2, -0.04], [0.3, 0.6, 0.35], 0.08, paint.brass),
    ]),
    ...arm(rig, 0, { skin, cloth: '#4a3a56', wraps: '#a8986a' }),
    ...arm(rig, 1, { skin, cloth: '#4a3a56', wraps: '#a8986a' }),
    ...set(
      [
        ...metal(tube(paint.brass, [0, 0, 0], [0, 0.44, 0], [0.009, 0.0125, 0.011, 0.0125, 0.011]), ...[0.06, 0.2, 0.44].map((y) => ring(paint.shine, [0, y, 0], [0.04, 0.04, 0.014], [PI / 2, 0, 0])), tube(paint.shine, [0, 0.44, 0], [0, 0.5, 0], [0.012, 0.026, 0.034]), ...around(5, (a) => bend(paint.shine, [[sin(a) * 0.026, 0.49, cos(a) * 0.026], [sin(a) * 0.048, 0.54, cos(a) * 0.048], [sin(a) * 0.012, 0.6, cos(a) * 0.012]], [0.006, 0.007, 0.004], 3)).flat()),
        ...metal(orb('#8c2430', [0, 0.54, 0], [0.058, 0.058, 0.058])),
        ...crescent(paint.shine, [0, 0.635, 0], 0.075, [0, 0, PI / 2]),
      ],
      foot,
      stand,
    ),
    ...fist(rig, 0, skin, 0.042),
    ...fist(rig, 1, skin, 0.034),
  ];
}

function scales(paint: ReturnType<typeof paintOf>): Piece[] {
  const pan = (x: number, y: number): Piece[] => [
    { form: 'turned', color: paint.brass, at: [x, y, 0], size: [1, 0.026, 1], metal: true, shape: [[0.012, -0.5], [0.04, -0.1], [0.052, 0.5]] },
    ...around(3, (a) => tube(paint.shine, [x + sin(a) * 0.048, y + 0.012, cos(a) * 0.048], [x, y + 0.11, 0], [0.0022, 0.0022])),
  ];
  return [
    ...metal(tube(paint.shine, [0, -0.02, 0], [0, 0.07, 0], [0.005, 0.0065, 0.005]), ring(paint.shine, [0, -0.03, 0], [0.034, 0.034, 0.007]), tube(paint.brass, [-0.1, 0.045, 0], [0.1, 0.082, 0], [0.004, 0.0075, 0.004]), orb(paint.shine, [0, 0.08, 0], [0.02, 0.026, 0.02])),
    ...pan(-0.098, -0.07),
    ...pan(0.098, -0.035),
    ...coins([-0.098, -0.062, 0], 0.024, 6, paint.shine, 1, 0.02),
    ...coins([0.098, -0.027, 0], 0.02, 3, '#b0b4a8', 2, 0.01),
  ];
}

export function coinCounter(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#7f8a70';
  const pinch: Vec = [-0.19, 0.6, 0.2];
  const balance: Vec = [0.23, 0.56, 0.17];
  const rig = rigOf({
    hips: [0, 0.32, -0.06],
    spine: [0.34, -0.05, 0.02],
    head: [0.1, -0.3, 0.05],
    feet: [{ at: [-0.13, 0.085, 0.17], toe: -0.35 }, { at: [0.12, 0.085, 0.13], toe: 0.45 }],
    hands: [{ at: pinch, turn: [0.3, 0.2, 0.2] }, { at: balance, turn: [0, 0.2, 0] }],
  });
  const ledger = [
    slab('#5c2a1e', [0, 0, 0], [0.17, 0.018, 0.12]),
    ...[-1, 1].flatMap((s) => [slab('#ddd0a4', [s * 0.041, 0.013, 0], [0.076, 0.014, 0.108], [0, 0, s * 0.08]), ...[0, 1, 2, 3, 4].map((k) => slab('#5a4630', [s * 0.041 + 0.004 * (k % 2), 0.022, -0.036 + k * 0.017], [0.052 - (k % 3) * 0.009, 0.0022, 0.0035], [0, 0, s * 0.08]))]),
  ];
  return [
    ...mire(paint, 91),
    ...coffer([0, 0.055, -0.08], [0, 0, 0], 0.42, IRON, paint.shine),
    ...buckler([-0.24, 0.14, -0.13], [-0.25, -0.6, 0.3], 0.19, ['#23405a', '#8d9494'], 'star', '#cfc49a'),
    ...sack([0.22, 0.14, -0.13], [0, 0.3, -0.12], 0.2, '#8f7a4c', ['#75281c', paint.olive], crown([0.0, 0.58, 0.02], [0.2, 0, 0.2], 0.4, paint.shine, '#a83232', 5)),
    ...hoard([0.0, 0.07, 0.2], paint, 8, 0.75),
    ...[0, 1, 2, 3].flatMap((k) => coin([-0.225, 0.079 + k * 0.0075, 0.03], [0.03 * sin(k * 2), 0, 0.04 * cos(k * 3)], paint.shine, 0.04)),
    ...[0, 1, 2].flatMap((k) => coin([-0.235, 0.079 + k * 0.0075, 0.085], [0.03 * sin(k), 0, 0.03], '#b0b4a8', 0.04)),
    ...set(ledger, [0.21, 0.092, 0.06], [0.1, 0.5, 0.05]),
    ...candle([-0.17, 0.215, -0.11], 0.07, '#ff8a1c', 0.032),
    ...leg(rig, 0, { skin, cloth: '#5b5340', boots: '#6e241e', buckle: paint.shine }),
    ...leg(rig, 1, { skin, cloth: '#5b5340', boots: '#6e241e', patch: paint.olive, buckle: paint.shine }),
    ...onChest(rig, [
      ...trunk(skin, '#6a5a3e', 1),
      ...dress('#5a3a24', '#b89a4c', 0.075, 0.14),
      ...[0.2, 0.165, 0.13, 0.095, 0.06].flatMap((y) => metal(bead(paint.shine, [0.03, y, 0.088], [0.015, 0.015, 0.012]))),
      ...skirt(0.0, { colors: ['#5a3a24', '#4a2f1d'], outlines: DAGS, count: 9, size: [0.09, 0.2], radius: 0.11, tilt: 0.55, from: 0.9, sweep: 4.5 }),
      ...belt('#3f2c1e', paint.shine, 0.016, 0.034),
      ...cowl(paint.moss, ['#b89a4c', paint.olive], 0.262, 0.98),
      ...chain([[-0.09, 0.2, 0.075], [-0.05, 0.12, 0.11], [0.05, 0.12, 0.112], [0.09, 0.2, 0.075]], 0.036, paint.shine),
      ...crescent(paint.shine, [0, 0.082, 0.122], 0.065, [0, 0, 0.5]),
      ...keyring([-0.1, -0.02, 0.05], [0, -1, 0], 0.085, paint.shine),
      ...pouch([0.095, -0.01, 0.05], [0, 0.95, 0], 0.08, '#8a5c34', paint.shine),
      ...patch(paint.olive, [0.07, 0.12, -0.083], [0, 2.6, 0.1], [0.08, 0.08]),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'long', mouth: 'grin', old: true, warts: true, brow: 0.05, brows: '#b0a996', ears: 1.18, droop: 0.28, hoops: paint.shine }),
      ...spectacles(paint.shine),
      ...beard('#aba491', 0.25, 0.064),
      ...moustache('#b8b19e'),
      ...hood({ cloth: '#5a3a24', trim: '#b89a4c', patches: [], fat: 0.084, peak: [[0, 0.07, -0.04], [0.01, 0.15, -0.06], [0.06, 0.2, -0.085], [0.13, 0.18, -0.1], [0.165, 0.1, -0.095], [0.17, 0.03, -0.09]], charm: tipBell(paint.shine) }),
    ]),
    ...arm(rig, 0, { skin, cloth: '#5a3a24', wraps: '#b89a4c' }),
    ...arm(rig, 1, { skin, cloth: '#5a3a24', wraps: '#b89a4c' }),
    ...fist(rig, 0, skin, 0.03),
    ...coin([pinch[0] + 0.004, pinch[1] + 0.055, pinch[2] + 0.02], [PI / 2 - 0.2, 0, 0.2], paint.shine, 0.058),
    ...set(scales(paint), [balance[0], balance[1] - 0.06, balance[2] + 0.01], [0, 0.15, 0]),
    ...fist(rig, 1, skin, 0.03),
  ];
}
