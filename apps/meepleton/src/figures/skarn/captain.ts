import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set, skull } from '../kit.ts';
import { glow, rock, tube } from '../parts.ts';
import { arm, belt, cuirass, fist, furMantle, leg, onChest, onHead, pouch, rigOf, scales, shoulderPlate, trunk } from './body.ts';
import { boneHeap, headstone, mire, puddle, reeds, root, toadstools } from './ground.ts';
import { face } from './head.ts';
import { antler, bell, bend, bottle, candle, chain, coins, crescent, crown, DAGS, dagger, GLOW, goblet, IRON, keyring, lantern, lashing, orb, type Paint, paintOf, rope, skirt, STEEL } from './parts.ts';
import { banner, buckler, chest, heap, lens, perch, sword, toad, wisps } from './treasure.ts';

const { PI, sin, cos } = Math;
const SKIN = '#74823f';
const SCALE = 1.1;

function hookblade(paint: Paint): Piece[] {
  const spine: Vec[] = [[0, 0.3, 0], [0.05, 0.42, 0], [0.075, 0.56, 0], [0.05, 0.7, 0], [-0.03, 0.81, 0], [-0.14, 0.86, 0], [-0.24, 0.82, 0], [-0.285, 0.73, 0]];
  const edge: Vec[] = [[-0.03, 0.34, 0], [0.0, 0.45, 0], [0.012, 0.56, 0], [-0.012, 0.66, 0], [-0.058, 0.75, 0], [-0.142, 0.801, 0], [-0.226, 0.786, 0], [-0.284, 0.724, 0]];
  return [
    ...lens(STEEL, spine, [0.042, 0.06, 0.074, 0.077, 0.072, 0.056, 0.034, 0.002], 0.2, 5),
    ...lens('#c4ccc8', edge, [0.012, 0.018, 0.02, 0.02, 0.018, 0.015, 0.01, 0.001], 0.3, 5),
    ...lens(shade(paint.brass, 1.1), spine.map(([x, y, z]): Vec => [x + 0.03, y + 0.012, z]).slice(0, 6), [0.012, 0.016, 0.016, 0.013, 0.004], 0.9, 4),
    ...lens(STEEL, [[0.09, 0.5, 0], [0.15, 0.52, 0], [0.19, 0.58, 0], [0.185, 0.65, 0]], [0.034, 0.028, 0.017, 0.001], 0.24, 4),
    ...lens(STEEL, [[0.05, 0.39, 0], [0.1, 0.38, 0], [0.135, 0.41, 0], [0.14, 0.45, 0]], [0.026, 0.021, 0.012, 0.001], 0.24, 4),
    ...glow(...[[0.045, 0.46], [0.052, 0.545], [0.04, 0.63], [0.004, 0.715], [-0.062, 0.785], [-0.14, 0.832]].flatMap(([x, y], k) => [1, -1].flatMap((side) => [slab(GLOW, [x, y, side * 0.0165], [0.007, 0.04, 0.005], [0, 0, k * 0.28 + 0.5]), slab(GLOW, [x + 0.006, y + 0.004, side * 0.0165], [0.006, 0.022, 0.005], [0, 0, k * 0.28 - 0.7])]))),
    ...crescent(paint.shine, [0.012, 0.35, 0.02], 0.075, [0, 0, 0.4]),
    ...crescent(paint.shine, [0.012, 0.35, -0.02], 0.075, [0, 0, 0.4]),
    ...metal(tube(paint.brass, [0, 0.21, 0], [0, 0.32, 0], [0.022, 0.034, 0.028, 0.04]), tube(paint.brass, [0, -0.34, 0], [0, -0.26, 0], [0.004, 0.024, 0.03, 0.02]), blade(STEEL, [0, -0.38, 0], [0.03, 0.09, 0.03], [PI, 0, 0], 0.2)),
    tube('#4b2f22', [0, -0.27, 0], [0, 0.23, 0], [0.0175, 0.0185, 0.018]),
    ...lashing([0, -0.03, 0], [0, 0, 0], 0.046, 15, 0.0115, '#75281c'),
    ...lashing([0, 0.17, 0], [0, 0, 0], 0.05, 5, 0.011, '#ab915c'),
    ...skirt(0.2, { colors: ['#23405a', '#6e241e', paint.olive], outlines: DAGS, count: 5, size: [0.045, 0.17], radius: 0.028, flat: 1, tilt: 0.3 }),
    ...chain([[0.02, 0.24, 0.02], [0.07, 0.2, 0.03], [0.1, 0.13, 0.03]], 0.02, paint.shine),
    ...skull([0.1, 0.09, 0.03], [0, 0.2, 0.1], 0.62),
  ];
}

function headdress(paint: Paint): Piece[] {
  const bone = '#a5936a';
  const old = shade(bone, 0.82);
  const hang = (at: Vec, thing: Piece[]): Piece[] => [...bend('#6d5a3c', [at, [at[0], at[1] - 0.03, at[2]], [at[0], at[1] - 0.055, at[2]]], [0.003, 0.003], 1), ...set(thing, [at[0], at[1] - 0.075, at[2]])];
  return [
    ...set(
      [
        orb(bone, [0, 0.035, -0.01], [0.205, 0.15, 0.2]),
        tube(bone, [0, 0.03, 0.05], [0, -0.012, 0.225], [0.064, 0.066, 0.05, 0.042, 0.027], 0.8),
        ...pair(...bend(bone, [[0.012, 0.074, 0.1], [0.05, 0.088, 0.09], [0.098, 0.062, 0.03]], [0.013, 0.02, 0.011], 3), ...bend(bone, [[0.095, 0.03, 0.03], [0.09, -0.02, 0.07], [0.045, -0.032, 0.14]], [0.013, 0.014, 0.008], 3)),
        ...pair(orb('#15110d', [0.058, 0.04, 0.088], [0.056, 0.05, 0.046], [0, 0.5, 0.2])),
        ...glow(...pair(orb(GLOW, [0.061, 0.04, 0.113], [0.03, 0.024, 0.014], [0, 0.5, 0.2]))),
        ...pair(bead('#15110d', [0.015, 0.0, 0.222], [0.014, 0.022, 0.018], [1.1, 0, 0.2])),
        ...pair(...[0, 1, 2, 3, 4].map((k) => blade('#d8caa0', [0.046 - k * 0.005, -0.026 - k * 0.004, 0.12 + k * 0.022], [0.012, 0.04 - (k % 2) * 0.012, 0.01], [PI, 0, 0], 0.4))),
        ...pair(...bend('#5d4d33', [[0.02, 0.1, 0.075], [0.03, 0.11, 0.04], [0.02, 0.112, 0.0]], [0.003, 0.0035, 0.001], 2)),
        ...pair(...bend('#75281c', [[0.018, 0.062, 0.13], [0.018, 0.044, 0.17], [0.014, 0.026, 0.205]], [0.004, 0.006, 0.003], 2)),
      ],
      [0, 0.108, 0.02],
      [-0.12, 0, 0],
      0.95,
    ),
    ...pair(...antler([0.058, 0.17, -0.01], 1, 0.4, old, 0.04)),
    ...set(crescent(paint.shine, [0, 0, 0], 0.17, [0, 0, PI / 2]), [0, 0.275, 0.005], [-0.1, 0, 0]),
    ...metal(tube(paint.brass, [0, 0.17, 0.005], [0, 0.205, 0.004], [0.014, 0.01])),
    ...pair(...lashing([0.09, 0.215, -0.02], [0, 0, -0.8], 0.062, 4, 0.0105, '#75281c')),
    ...hang([0.272, 0.334, -0.01], bell([0, 0, 0], [0, 0, 0], 0.05, paint.shine)),
    ...hang([-0.272, 0.334, -0.01], keyring([0, 0, 0], [0, 0.3, 0], 0.06, paint.shine)),
    ...hang([-0.196, 0.318, -0.046], crescent(paint.shine, [0, 0, 0], 0.05)),
    ...hang([0.196, 0.318, -0.046], skull([0, 0, 0], [0, 0, 0], 0.5)),
    ...candle([0.296, 0.404, 0.028], 0.04, '#ff8a1c', 0.022),
    ...candle([-0.296, 0.404, 0.028], 0.05, '#ff8a1c', 0.022),
    ...skirt(0.1, { colors: ['#6b4a30', '#54391f'], outlines: DAGS, count: 9, size: [0.07, 0.15], radius: 0.1, flat: 0.95, tilt: 0.2, from: PI - 1.05, sweep: 2.1 }),
  ];
}

function king(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const swing: Vec = [-0.1, 0.15, 0.2];
  const grip: Vec = [-0.335, 0.74, 0.1];
  const lamp: Vec = [0.35, 0.68, 0.2];
  const rig = rigOf({
    hips: [0.01, 0.4, -0.02],
    spine: [0.2, 0.1, 0.04],
    head: [0.06, 0.06, 0.04],
    feet: [{ at: [-0.14, 0.075, -0.05], toe: -0.6 }, { at: [0.13, 0.125, 0.09], toe: 0.45 }],
    hands: [{ at: grip, turn: swing }, { at: lamp, turn: [0, 0.4, PI / 2 - 0.1] }],
    elbows: [[-0.8, -0.6, -0.1], [0.7, -0.9, 0]],
  });
  const panels: readonly [string, string, 'flame' | 'tower' | 'star' | 'crown', string][] = [['#6e241e', '#b08a3c', 'flame', '#c9a24a'], ['#23405a', '#b9b08c', 'star', '#cfc49a'], [paint.moss, paint.shine, 'crown', paint.shine], ['#1f5058', '#b9b08c', 'tower', '#cfc49a'], ['#7c5a22', '#54391f', 'flame', '#5a2018']];
  return [
    ...panels.flatMap(([field, trim, emblem, mark], k) => {
      const a = (k - 2) * 0.52;
      return banner({ field, trim, emblem, mark, at: [-sin(a) * 0.17 - 0.0, 0.36, -0.125 - cos(a) * 0.1], size: [0.3, 0.66 - Math.abs(k - 2) * 0.03, 0.26], turn: [0.24, a, (k - 2) * -0.14], flare: 1.75, sway: (k - 2) * -0.14 });
    }),
    ...set([...furMantle('#6b563c', 0, 1.15), ...furMantle('#7a6448', -0.01, 1.85), ...furMantle('#6b563c', -0.035, 2.35)], [0, 0.69, -0.075], [0.12, 0, 0]).filter((p) => p.at[2] < -0.03),
    ...leg(rig, 0, { skin: SKIN, cloth: '#5a4a3a', boots: '#4a3022', plate: paint.brass, buckle: paint.shine }),
    ...leg(rig, 1, { skin: SKIN, cloth: '#5a4a3a', boots: '#6e241e', plate: '#7f8886', buckle: paint.shine }),
    ...onChest(rig, [
      ...trunk(SKIN, '#4b3a2a'),
      ...cuirass('#9a7c36', paint.shine, 3),
      ...crescent('#d8caa0', [0, 0.14, 0.116], 0.1, [-0.05, 0, 0.5], false),
      ...scales(['#6b4a30', '#7d5a36', paint.olive], 2, -0.02, -0.05, { count: 13, size: [0.062, 0.07], grow: 0.03 }),
      ...skirt(-0.035, { colors: [paint.moss, paint.olive, '#54391f'], outlines: DAGS, count: 13, size: [0.072, 0.19], radius: 0.1, tilt: 0.26 }),
      ...belt('#3f2c1e', paint.shine, 0.012, 0.04),
      ...set(skull([0, 0, 0], [0, 0, 0], 0.95), [0, -0.005, 0.105]),
      ...buckler([-0.085, -0.075, 0.085], [-0.15, -0.6, 0.1], 0.1, ['#6e241e', paint.brass], 'flame', paint.shine),
      ...buckler([0.09, -0.075, 0.083], [-0.15, 0.65, -0.1], 0.1, ['#23405a', '#8d9494'], 'star', '#cfc49a'),
      ...keyring([0.108, -0.02, -0.01], [0, 1.4, 0], 0.09, paint.shine),
      ...pouch([-0.112, -0.02, 0.0], [0, -1.4, 0], 0.08, '#7a4e2c', paint.shine),
      ...bottle([-0.09, -0.06, -0.06], [0, 0, -0.1], 0.08),
      ...dagger([0.07, 0.01, 0.1], [0.1, 0, 2.4], 0.17, paint.shine, '#6e241e'),
      ...furMantle('#6b563c', 0.262, 1.12),
      ...metal(...around(9, (a, k) => k % 2 ? bead(paint.shine, [sin(a) * 0.1, 0.205 - cos(a) * 0.03, 0.09 + cos(a) * 0.022], [0.024, 0.024, 0.012]) : ring(paint.brass, [sin(a) * 0.1, 0.205 - cos(a) * 0.03, 0.09 + cos(a) * 0.022], [0.028, 0.028, 0.009]), -1.15, 2.3)),
      ...crown([0, 0.15, 0.126], [0.2, 0, 0], 0.055, paint.shine),
    ]),
    ...onHead(rig, [...face({ skin: SKIN, nose: 'hook', mouth: 'shout', brow: 0.5, warts: true, eyes: '#c98a00', ears: 1.2, droop: 0.05, hoops: paint.shine }), ...headdress(paint)], 1.18),
    ...arm(rig, 0, { skin: SKIN, cloth: '#6e241e', short: true, bracer: '#8b7a4a', pad: paint.brass }),
    ...arm(rig, 1, { skin: SKIN, cloth: '#23405a', short: true, bracer: '#54391f' }),
    ...shoulderPlate(rig, 0, ['#7f8886', paint.shine], 1.15),
    ...set(crown([0, 0, 0], [0, 0, 0], 0.13, paint.shine), [rig.shoulder[0][0] - 0.028, rig.shoulder[0][1] + 0.075, rig.shoulder[0][2]], [0, 0, 0.45]),
    ...shoulderPlate(rig, 1, [paint.brass, paint.shine], 1.1),
    ...set([...skull([0, 0, 0], [0, 0, 0], 1.55), ...pair(...bend('#a59266', [[0.036, 0.055, 0], [0.09, 0.08, -0.02], [0.105, 0.13, 0.0]], [0.017, 0.013, 0.002], 4))], [rig.shoulder[1][0] + 0.03, rig.shoulder[1][1] + 0.05, rig.shoulder[1][2] + 0.04], [0.0, 0.6, -0.3]),
    ...set(hookblade(paint), grip, swing, 0.98),
    ...fist(rig, 0, SKIN, 0.05),
    ...metal(tube(IRON, [lamp[0] - 0.06, lamp[1] - 0.004, lamp[2] + 0.02], [lamp[0] + 0.09, lamp[1] + 0.012, lamp[2] - 0.03], [0.009, 0.0095, 0.009])),
    ...fist(rig, 1, SKIN, 0.036),
    ...chain([[lamp[0] + 0.02, lamp[1] - 0.02, lamp[2] + 0.02], [lamp[0] + 0.025, lamp[1] - 0.07, lamp[2] + 0.035], [lamp[0] + 0.025, lamp[1] - 0.1, lamp[2] + 0.04]], 0.026, paint.shine),
    ...lantern([lamp[0] + 0.025, lamp[1] - 0.225, lamp[2] + 0.045], [0, 0.3, 0.03], 0.21, paint.brass),
    ...metal(...around(6, (a) => blade(paint.shine, [lamp[0] + 0.025 + sin(a) * 0.072, lamp[1] - 0.158, lamp[2] + 0.045 + cos(a) * 0.072], [0.016, 0.05, 0.012], [cos(a) * 0.5, 0, -sin(a) * 0.5], 0.3))),
    ...wisps([lamp[0] + 0.05, lamp[1] - 0.17, lamp[2] + 0.05], 0.4),
  ];
}

export function borrowedKing(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  return [
    ...mire(paint, 31, 0.98),
    ...heap(paint),
    ...puddle([-0.32, 0.26], 0.18, 0.4),
    ...headstone([-0.37, 0.04, -0.12], [-0.12, 0.5, 0.18], 0.3),
    ...headstone([0.3, 0.04, -0.29], [-0.2, -0.5, -0.2], 0.24, '#747a6c'),
    ...root([[0.46, 0.02, 0.02], [0.4, 0.12, 0.06], [0.36, 0.11, 0.17], [0.27, 0.08, 0.28], [0.14, 0.05, 0.42]], 0.044),
    ...toadstools([0.38, 0.07, 0.17], 1.3),
    ...toadstools([-0.4, 0.07, 0.1], 1.1),
    ...reeds([-0.3, 0.06, -0.31], 0.34, 2),
    ...boneHeap([-0.17, 0.07, 0.4], 0.3, 1.1),
    ...chest([0.28, 0.12, 0.21], [0.08, 0.5, -0.1], 0.17, IRON, paint.shine),
    ...buckler(perch(0.03, 0.33, 0.035), [-0.75, 0.05, 0.3], 0.22, ['#23405a', '#8d9494'], 'star', '#cfc49a'),
    ...buckler(perch(-0.25, 0.24, 0.035), [-0.8, -0.45, -0.2], 0.21, ['#6e241e', paint.brass], 'flame', paint.shine),
    ...buckler(perch(0.34, -0.06, 0.05), [-0.5, 1.5, 0.4], 0.19, ['#1f5058', '#b0a070'], 'tower', '#cfc49a'),
    ...buckler(perch(-0.05, -0.33, 0.04), [0.75, PI, 0.4], 0.2, ['#7c5a22', '#8d9494'], 'crown', paint.shine),
    ...crown(perch(-0.12, 0.385, 0.045), [0.35, 0.3, -0.25], 0.12, paint.shine),
    ...crown(perch(-0.33, 0.06, 0.05), [0.1, 0.4, 0.4], 0.11, '#b0b4a8', '#2a6f9c'),
    ...crown(perch(0.16, 0.34, 0.045), [0.5, 0, -0.4], 0.095, paint.shine),
    ...crown(perch(0.12, -0.24, 0.05), [-0.4, 0.2, -0.2], 0.12, paint.shine),
    ...crown(perch(0.0, 0.18, 0.045), [0.25, 0.4, 0.15], 0.1, '#b0b4a8', '#2a6f9c'),
    ...goblet(perch(-0.09, 0.27, 0.035), [0.3, 0, 1.1], 0.085, paint.shine),
    ...goblet(perch(0.26, -0.15, 0.035), [0, 0, -0.3], 0.09, '#b0b4a8'),
    ...goblet(perch(-0.2, -0.24, 0.035), [0.2, 0, 0.5], 0.09, paint.shine),
    ...sword([-0.29, 0.36, -0.1], [0.2, 0.4, PI + 0.42], 0.27, paint.shine),
    ...sword([0.25, 0.36, -0.2], [-0.25, -0.3, PI - 0.4], 0.27, '#b0b4a8', '#23405a'),
    ...toad([-0.33, 0.075, 0.3], [0, 0.5, 0], 0.12, paint.shine),
    ...coins([0.02, 0.08, 0.43], 0.09, 12, paint.shine, 3, 0.015),
    ...rope([[0.16, 0.19, 0.2], [0.21, 0.12, 0.33], [0.14, 0.08, 0.4]], 0.016),
    rock('#83867a', [-0.155, 0.135, -0.055], [0.23, 0.09, 0.2], 2.1, 7),
    rock('#74786c', [0.143, 0.185, 0.1], [0.21, 0.1, 0.19], 0.8, 7),
    rock('#83867a', [0.15, 0.13, 0.12], [0.27, 0.07, 0.23], 1.8, 7),
    ...set(king(livery), [0, 0.1, 0], [0, 0, 0], SCALE),
  ];
}
