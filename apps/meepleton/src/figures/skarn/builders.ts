import type { Livery } from '../../avatars/livery.ts';
import { pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { apron, arm, belt, dress, fist, heldAt, jerkin, leg, onChest, onHead, pouch, rigOf, trunk } from './body.ts';
import { barrel, crate, flotsam, mire, puddle, reeds, root, stump, toadstools } from './ground.ts';
import { bandana, braid, face, goggles, locks, moustache, pot } from './head.ts';
import { bell, bend, bottle, chain, crescent, DAGS, fork, GLOW, girdle, IRON, lantern, type Paint, paintOf, patch, plank, skirt, spoon, STEEL, wire } from './parts.ts';
import { cog, handsaw, mallet, wrench } from './treasure.ts';

const { PI, sin, cos } = Math;

function scrapPack(paint: Paint): Piece[] {
  return [
    ...plank([-0.075, 0.1, 0], [0, 0, 0.04], [0.026, 0.42, 0.026], '#6b4a30', 1),
    ...plank([0.075, 0.1, 0], [0, 0, -0.04], [0.026, 0.42, 0.026], '#6b4a30', 2),
    ...[-0.06, 0.1, 0.27].map((y) => slab('#7d5a36', [0, y, 0], [0.2, 0.026, 0.024])),
    ...crate([0, -0.05, -0.075], [0, 0.1, 0.03], 0.15, '#7d5836'),
    ...cog([0.05, 0.16, -0.05], [0.1, 0.2, 0.3], 0.17, paint.brass, 10),
    ...cog([-0.075, 0.18, -0.045], [0, -0.3, 0], 0.11, STEEL, 8),
    ...pot([-0.03, 0.3, -0.06], [PI - 0.4, 0, 0.3], 0.55, '#5a5f60'),
    ...metal(tube(paint.brass, [0.07, 0.2, -0.02], [0.13, 0.42, -0.05], [0.012, 0.012, 0.016, 0.026, 0.05])),
    ...lantern([-0.13, 0.13, -0.03], [0, 0, 0.1], 0.12, paint.brass),
    ...wire(IRON, [[-0.1, 0.24, 0], [-0.13, 0.23, -0.02], [-0.13, 0.205, -0.03]], 0.008),
    ...fork([-0.09, 0.36, -0.02], [0.1, 0, 0.3], 0.15),
    ...spoon([0.02, 0.4, -0.02], [0, 0.4, -0.15], 0.16, '#b0a070'),
    ...bend('#ab915c', [[-0.1, 0.05, 0.02], [-0.09, 0.04, -0.13], [0, 0.03, -0.157], [0.09, 0.04, -0.13], [0.1, 0.06, 0.02]], [0.007, 0.007], 2),
    ...bend('#94794a', [[-0.1, 0.0, 0.02], [-0.09, -0.02, -0.13], [0, -0.03, -0.159], [0.09, -0.02, -0.13], [0.1, 0.0, 0.02]], [0.007, 0.007], 2),
    ...bell([0.13, 0.08, -0.03], [0, 0, -0.1], 0.06, paint.shine),
  ];
}

function gizmo(paint: Paint): Piece[] {
  return [
    ...metal(tube(paint.brass, [0, -0.04, 0], [0, 0.05, 0], [0.026, 0.036, 0.036, 0.026]), ring(paint.shine, [0, 0.005, 0], [0.082, 0.082, 0.014], [PI / 2, 0, 0]), ...bend(IRON, [[0.02, 0.05, 0], [0.05, 0.09, 0], [0.03, 0.13, 0], [-0.01, 0.12, 0]], [0.006, 0.006, 0.006], 3), tube(STEEL, [-0.02, 0.04, 0], [-0.035, 0.11, 0], [0.007, 0.007, 0.012])),
    ...cog([0, 0.01, 0.045], [0, 0, 0.2], 0.075, STEEL, 8),
    ...cog([0.045, 0.045, 0.02], [0, 0.5, 0], 0.055, paint.shine, 7),
    ...bottle([-0.035, 0.14, 0], [0, 0, 0.25], 0.055),
  ];
}

export function scrapTinkerer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#869053';
  const grip: Vec = [-0.27, 0.71, 0.13];
  const swing: Vec = [0.25, 0.4, 0.4];
  const gadget: Vec = [0.2, 0.56, 0.23];
  const rig = rigOf({
    hips: [0, 0.385, -0.02],
    spine: [0.32, 0.08, 0.03],
    head: [0.1, 0.14, -0.08],
    feet: [{ at: [-0.12, 0.078, 0.05], toe: -0.45 }, { at: [0.13, 0.078, -0.04], toe: 0.6 }],
    hands: [{ at: grip, turn: swing }, { at: gadget, turn: [0.1, 0.2, -0.05] }],
  });
  return [
    ...mire(paint, 41),
    ...crate([0.17, 0.045, 0.16], [0, 0.4, 0], 0.13, '#6f5034'),
    ...cog([0.17, 0.195, 0.16], [PI / 2 - 0.1, 0, 0.2], 0.13, paint.brass, 9),
    ...cog([-0.16, 0.1, 0.19], [-0.9, 0.3, 0.3], 0.13, '#8f5230', 9),
    ...bottle([0.02, 0.09, 0.24], [0.1, 0, 1.45], 0.075),
    ...puddle([-0.04, 0.2], 0.13, 2),
    ...flotsam([-0.18, 0.07, -0.15], 0.8),
    ...toadstools([0.19, 0.07, -0.16], 0.9),
    ...leg(rig, 0, { skin, cloth: '#5b5340', boots: '#4f3a2c', patch: '#7c5a22', buckle: paint.brass }),
    ...leg(rig, 1, { skin, cloth: '#5b5340', boots: '#4f3a2c', buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#8c7c56'),
      { form: 'turned', color: '#98875e', at: [0, 0.12, 0], size: [1, 0.24, 0.83], shape: [[0.09, -0.5], [0.086, -0.3], [0.094, 0], [0.104, 0.25], [0.094, 0.42], [0.058, 0.5]] },
      ...skirt(0.01, { colors: ['#98875e', '#87774f'], outlines: DAGS, count: 12, size: [0.06, 0.09], radius: 0.09, tilt: 0.25 }),
      ...apron('#6b4428', '#cdb988', [paint.olive, '#75281c']),
      ...belt('#3f2c1e', paint.brass, 0.018),
      ...pouch([0.096, -0.02, 0.04], [0, 1, 0], 0.075, '#8a5c34', paint.brass),
      ...pouch([-0.1, -0.015, 0.03], [0, -1.1, 0], 0.065, '#5c3a26', paint.brass),
      ...wrench([-0.05, -0.03, 0.095], [0.1, 0, 2.9], 0.12),
      ...fork([0.026, 0.14, 0.108], [0, 0, 0.15], 0.1),
      ...crescent(paint.shine, [-0.03, 0.14, 0.1], 0.045, [-0.1, -0.2, 0.5]),
      ...set(scrapPack(paint), [0, 0.12, -0.135], [-0.12, 0, 0]),
      ...pair(...bend('#3f2c1e', [[0.06, 0.24, -0.09], [0.075, 0.262, 0.0], [0.074, 0.2, 0.082], [0.09, 0.09, 0.04], [0.08, 0.08, -0.08]], [0.012, 0.012], 2)),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'bent', mouth: 'grin', ears: 1.08, droop: -0.05, warts: true, old: true }),
      ...goggles(0.016, 0.085, paint.brass, GLOW),
      ...moustache('#9a9078'),
      ...locks('#8a8068', 13, (t) => [sin((t - 0.5) * 3.6) * 0.074, 0.05 + 0.03 * cos((t - 0.5) * 3), -cos((t - 0.5) * 3.6) * 0.07], (t) => [sin((t - 0.5) * 3.6) * 0.075, 0.035 + 0.03 * sin(t * 17), -cos((t - 0.5) * 3) * 0.05], 0.014),
    ]),
    ...arm(rig, 0, { skin, cloth: '#98875e', short: true, wraps: '#6b4428' }),
    ...arm(rig, 1, { skin, cloth: '#98875e', short: true, bracer: '#54391f' }),
    ...wrench(heldAt(grip, swing, 0.04), swing, 0.27),
    ...fist(rig, 0, skin, 0.044),
    ...set(gizmo(paint), gadget, [0.1, 0.2, -0.05], 1.05),
    ...fist(rig, 1, skin, 0.066),
    ...chain([[0.23, 0.55, 0.23], [0.26, 0.48, 0.2], [0.18, 0.42, 0.12]], 0.018, paint.brass),
  ];
}

export function crookedCarpenter(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#75824c';
  const grip: Vec = [-0.25, 0.47, 0.14];
  const swing: Vec = [0.15, 0, 0.24];
  const load: Vec = [0.17, 0.74, 0.02];
  const lay: Vec = [PI / 2 - 0.22, 0.16, 0];
  const rig = rigOf({
    hips: [0.01, 0.385, -0.02],
    spine: [0.3, -0.1, 0.05],
    head: [0.04, -0.12, 0.1],
    feet: [{ at: [-0.11, 0.078, 0.08], toe: -0.3 }, { at: [0.12, 0.078, -0.07], toe: 0.5 }],
    hands: [{ at: grip, turn: swing }, { at: [0.2, 0.78, 0.17], turn: [0.2, 0.2, PI / 2] }],
    elbows: [[-0.9, -0.3, -0.5], [1, -0.8, 0.2]],
  });
  const timber = [[-0.03, 0, 0, '#8a6440'], [0.036, 0.004, 0.03, '#7a5434'], [0.0, 0.034, -0.05, '#997048'], [0.045, 0.036, 0.04, '#6f4d30'], [0.012, 0.018, -0.02, '#8a6440'], [-0.032, 0.034, 0.05, '#7a5434']] as const;
  return [
    ...mire(paint, 46),
    ...stump([-0.17, 0.055, 0.15], 0.15, 0.085),
    ...[[-0.19, 0.13], [-0.15, 0.16], [-0.18, 0.175]].flatMap(([x, z], k) => metal(tube(STEEL, [x, 0.14, z], [x + 0.008 * (k - 1), 0.175, z], [0.003, 0.003]), ring(STEEL, [x + 0.008 * (k - 1), 0.176, z], [0.014, 0.014, 0.005], [PI / 2, 0, 0]))),
    ...plank([0.2, 0.15, 0.12], [-0.06, -0.3, 0.12], [0.045, 0.22, 0.02], '#7d5836', 4),
    ...plank([0.2, 0.2, 0.14], [0, -0.3, 1.45], [0.05, 0.18, 0.018], '#8a6440', 1),
    ...crescent(paint.shine, [0.2, 0.2, 0.155], 0.045, [0, -0.3, 0.5]),
    ...barrel([0.06, 0.04, -0.21], [0, 0.5, 0], 0.16),
    ...plank([0.03, 0.24, -0.21], [0.3, 0.4, 0.25], [0.034, 0.25, 0.016], '#997048', 2),
    ...plank([0.09, 0.23, -0.22], [-0.2, 0.2, -0.25], [0.034, 0.22, 0.016], '#6f4d30', 3),
    ...puddle([0.02, 0.23], 0.13, 1.2),
    ...toadstools([-0.22, 0.07, -0.09], 0.8),
    ...leg(rig, 0, { skin, cloth: '#5a4636', wraps: '#b8a676' }),
    ...leg(rig, 1, { skin, cloth: '#5a4636', boots: '#6b4a30', buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#6a5a3e'),
      ...dress('#3f5a4c', '#cdb988', 0.14, 0.15, 0.18),
      ...jerkin(['#6b4a30', '#7d5a36', '#5c3a26'], '#cdb988').slice(0, 60),
      ...belt('#3f2c1e', paint.brass, 0.022, 0.034),
      ...handsaw([0.115, -0.05, 0.02], [0.15, 1.3, PI], 0.24),
      ...pouch([-0.09, -0.015, 0.06], [0, -0.8, 0], 0.08, '#8a5c34', paint.brass),
      ...[0, 1, 2, 3].flatMap((k) => metal(tube(STEEL, [-0.11 + k * 0.013, 0.02, 0.08 + k * 0.004], [-0.115 + k * 0.014, 0.055 + (k % 2) * 0.01, 0.085 + k * 0.004], [0.003, 0.0045]))),
      ...skirt(0.262, { colors: ['#7c5a22', '#94702f'], outlines: DAGS, count: 11, size: [0.076, 0.07], radius: 0.094, tilt: 0.5 }),
      ...patch(paint.olive, [0.06, -0.06, 0.112], [-0.5, 0.5, 0.1], [0.06, 0.06], '#cdb988', 0.3),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'long', mouth: 'smirk', lashes: true, brow: 0.12, ears: 1.05, droop: 0.15, hoops: paint.shine, slim: 0.9 }),
      ...bandana('#7c5a22', '#cdb988'),
      ...locks('#5a2c1c', 9, (t) => [(t - 0.5) * 0.13, 0.052, 0.058 - Math.abs(t - 0.5) * 0.07], (t) => [(t - 0.5) * 0.05, -0.022 - 0.02 * Math.abs(t - 0.5), 0.016], 0.011),
      ...braid('#5a2c1c', [[-0.04, 0.0, -0.09], [-0.07, -0.08, -0.12], [-0.05, -0.18, -0.13], [-0.07, -0.28, -0.11]], 0.044, '#75281c'),
      ...metal(tube(STEEL, [-0.022, -0.045, 0.09], [-0.05, -0.05, 0.13], [0.0025, 0.0025])),
    ]),
    ...arm(rig, 0, { skin, cloth: '#a08a58', short: true, wraps: '#b8a676' }),
    ...arm(rig, 1, { skin, cloth: '#a08a58', short: true, bracer: '#5c3a26' }),
    ...mallet(heldAt(grip, swing, -0.12), [swing[0], swing[1], swing[2] + PI], 0.3, IRON),
    ...fist(rig, 0, skin, 0.05),
    ...set(timber.flatMap(([x, z, long, color], k) => plank([x, long, z], [0, 0, 0.02 * (k - 1.5)], [0.058, 0.78 - (k % 2) * 0.09, 0.026], color, k + 5)), load, lay),
    ...set([...girdle([0.008, 0.26, 0.017], [0, 0, 0], 0.122, 0.058), ...girdle([0.008, -0.24, 0.017], [0, 0, 0], 0.122, 0.058)], load, lay),
    ...set(skirt(0, { colors: ['#75281c'], outlines: DAGS, count: 2, size: [0.05, 0.09], radius: 0.01, flat: 1, tilt: 0.1 }), heldAt(load, lay, -0.38), [0, 0, 0]),
    ...fist(rig, 1, skin, 0.05),
    ...root([[0.28, 0.02, -0.08], [0.22, 0.08, -0.12], [0.17, 0.09, -0.2], [0.05, 0.05, -0.29]], 0.026),
    ...reeds([-0.1, 0.06, -0.24], 0.22, 4),
  ];
}
