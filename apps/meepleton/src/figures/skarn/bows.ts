import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { along, around, metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { arm, bandolier, belt, fist, heldAt, jerkin, leg, onChest, onHead, plumage, pouch, rigOf, sash, scales, trunk } from './body.ts';
import { barrel, boneHeap, headstone, hoard, mire, puddle, reeds, root, toadstools } from './ground.ts';
import { birdMask, braid, cowl, face, faceless, goggles, locks } from './head.ts';
import { bend, bottle, crescent, DAGS, dagger, fork, GLOW, IRON, keyring, LEATHER, lashing, locate, orb, paintOf, skirt, SCRAP, STEEL, WOOD, wire } from './parts.ts';

const { PI, sin } = Math;

function catapult(brass: string): Piece[] {
  const bark = '#6b4c30';
  return [
    ...bend(bark, [[0, -0.19, 0], [0.004, -0.08, 0], [0, 0.03, 0]], [0.019, 0.021, 0.026], 4),
    ...[-1, 1].flatMap((s) => [
      ...bend(bark, [[0, 0.02, 0], [s * 0.06, 0.07, 0], [s * 0.115, 0.14, 0.005], [s * 0.118, 0.245, 0]], [0.024, 0.021, 0.019, 0.017], 4),
      ...bend(shade(bark, 1.3), [[s * 0.03, 0.03, 0.014], [s * 0.085, 0.09, 0.016], [s * 0.128, 0.18, 0.01]], [0.004, 0.006, 0.003], 3),
      ...lashing([s * 0.118, 0.215, 0], [0, 0, 0], 0.052, 4, 0.01, '#3a2f28'),
      ...metal(ring(brass, [s * 0.118, 0.245, 0], [0.05, 0.05, 0.014], [PI / 2, 0, 0])),
    ]),
    ...lashing([0, -0.07, 0], [0, 0, 0], 0.056, 7, 0.011, '#75281c'),
    ...metal(orb(brass, [0, -0.2, 0], [0.05, 0.036, 0.05])),
  ];
}

export function bottleSlinger(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#7b8a4a';
  const grip: Vec = [0.3, 0.43, 0.3];
  const turn: Vec = [0, 1.1, -0.06];
  const draw: Vec = [-0.13, 0.55, 0.16];
  const rig = rigOf({
    hips: [-0.02, 0.38, -0.04],
    spine: [0.2, -0.3, -0.04],
    head: [-0.04, 0.42, 0.08],
    feet: [{ at: [-0.17, 0.078, -0.1], toe: -0.9 }, { at: [0.12, 0.078, 0.09], toe: 0.7 }],
    hands: [{ at: draw, turn: [0.2, 0.4, 0.2] }, { at: heldAt(grip, turn, -0.07), turn }],
    elbows: [[-1, 0.35, -0.5], [0.4, -0.8, 0]],
  });
  const tips = [-1, 1].map((s) => locate([s * 0.118, 0.215, 0], grip, turn));
  return [
    ...mire(paint, 21),
    ...barrel([-0.02, 0.04, -0.2], [0, 0.3, 0], 0.19, '#6f5034'),
    ...bottle([-0.05, 0.285, -0.19], [0, 0, 0], 0.09),
    ...bottle([0.03, 0.275, -0.21], [0, 0.4, 0], 0.07),
    ...puddle([0.0, 0.18], 0.17, 0.5),
    ...bottle([-0.13, 0.09, 0.2], [0.2, 0.5, 1.4], 0.085),
    ...toadstools([0.21, 0.07, 0.13], 0.8),
    ...reeds([0.22, 0.06, -0.1], 0.24, 5),
    ...leg(rig, 0, { skin, cloth: '#4f5a5e', wraps: '#b8a676', patch: '#75281c' }),
    ...leg(rig, 1, { skin, cloth: '#4f5a5e', boots: LEATHER, buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#6a4a2e'),
      ...jerkin(['#6a4a2e', '#7f5a36', paint.olive, '#54391f'], '#d6c690'),
      ...skirt(0.0, { colors: [paint.olive, '#7f5a36', paint.moss], outlines: DAGS, count: 13, size: [0.064, 0.12], radius: 0.09, tilt: 0.25 }),
      ...belt('#3f2c1e', paint.brass),
      ...sash('#3f2c1e', paint.brass, 1),
      ...bandolier(1, GLOW, bottle),
      ...pouch([-0.098, -0.01, 0.04], [0, -0.95, 0], 0.08, '#8a5c34', paint.brass),
      ...bottle([0.105, -0.045, 0.02], [0, 0, 0.15], 0.075),
      ...cowl('#75281c', ['#5c1f18'], 0.262, 0.92),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'hook', mouth: 'grin', brow: 0.3, warts: true, ears: 1.15, droop: -0.12, hoops: paint.brass }),
      ...set(goggles(0, 0.07, paint.brass, GLOW), [0, 0.068, 0], [-0.35, 0, 0]),
      ...locks('#3d3026', 15, (t) => [0.012 * sin(t * 40), 0.1 - t * 0.05, 0.03 - t * 0.13], (t) => [0.02 * sin(t * 40), 0.09 - t * 0.05, -0.02 - t * 0.07], 0.0125),
    ]),
    ...arm(rig, 0, { skin, cloth: '#a08a58', short: true, wraps: '#6a4a2e' }),
    ...arm(rig, 1, { skin, cloth: '#a08a58', short: true, bracer: '#54391f' }),
    ...set(catapult(paint.brass), grip, turn),
    ...tips.flatMap((tip, k) => wire('#3a2520', [tip, along(tip, draw, 0.5), [draw[0], draw[1] + 0.012 - k * 0.02, draw[2] + 0.02]], 0.014, 4)),
    ...bottle([draw[0] + 0.05, draw[1] + 0.012, draw[2] + 0.035], [0.2, 0.4, -1.3], 0.115),
    ...set([{ form: 'plate', color: '#4d3323', at: [0, 0, 0], size: [0.07, 0.07, 0.014], shape: SCRAP, taper: -0.8 }], [draw[0] + 0.01, draw[1] + 0.005, draw[2] + 0.012], [0, 1.1, 0]),
    ...fist(rig, 0, skin, 0.046),
    ...fist(rig, 1, skin, 0.054),
  ];
}

function harp(gold: string, pale: string): Piece[] {
  return [
    ...metal(
      ...bend(gold, [[0, -0.31, -0.03], [0, -0.25, 0.07], [0, -0.1, 0.105], [0, 0.04, 0.1], [0, 0.18, 0.115], [0, 0.29, 0.07], [0, 0.34, -0.03], [0, 0.3, -0.09], [0, 0.265, -0.05]], [0.02, 0.026, 0.02, 0.018, 0.021, 0.027, 0.024, 0.016, 0.006], 5),
      ...bend(pale, [[0.016, -0.24, 0.08], [0.02, -0.1, 0.12], [0.018, 0.0, 0.116]], [0.004, 0.007, 0.004], 3),
      ...bend(pale, [[-0.016, -0.24, 0.08], [-0.02, -0.1, 0.12], [-0.018, 0.0, 0.116]], [0.004, 0.007, 0.004], 3),
      ...bend(gold, [[0, -0.3, -0.02], [0, -0.36, -0.03], [0, -0.37, -0.09], [0, -0.33, -0.1], [0, -0.325, -0.06]], [0.022, 0.02, 0.016, 0.011, 0.004], 4),
      ...[0.2, 0.15, -0.16, -0.21].map((y) => ring(pale, [0, y, 0.108 - Math.abs(y) * 0.05], [0.056, 0.056, 0.012], [PI / 2, 0, 0])),
      ...around(8, (_, k) => orb(pale, [0.024, 0.335 - k * 0.004, 0.05 - k * 0.018], [0.012, 0.012, 0.012])),
    ),
    ...crescent(pale, [0.026, 0.24, 0.1], 0.07, [0, PI / 2, 0]),
    ...lashing([0, 0.03, 0.1], [0, 0, 0], 0.048, 6, 0.0105, '#75281c'),
  ];
}

export function harpArcher(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#80906a';
  const grip: Vec = [0.21, 0.54, 0.38];
  const turn: Vec = [0, 0.95, 0.16];
  const mount = locate([0, -0.03, -0.1], grip, turn);
  const nock = locate([0, 0.0, -0.36], grip, turn);
  const rig = rigOf({
    hips: [-0.03, 0.31, -0.03],
    spine: [0.18, -0.5, -0.02],
    head: [0.02, 0.8, 0],
    feet: [{ at: [-0.14, 0.12, -0.15], toe: -0.4, tilt: 0.75 }, { at: [0.12, 0.125, 0.1], toe: 0.55 }],
    hands: [{ at: nock, turn }, { at: grip, turn }],
    elbows: [[-1, 0.3, -0.6], [0.3, -0.9, 0]],
  });
  const strings = [0, 1, 2, 3, 4, 5].map((k) => [[0, 0.295 + k * 0.0105, 0.035 - k * 0.02], [0, -0.3 - k * 0.006, 0.0 - k * 0.012]].map((p) => locate(p as unknown as Vec, mount, turn)));
  const feathers = ['#3f4a34', '#5a6638', '#2f3a30', '#6e6a4a', '#7c2f22'];
  const cutlery = (x: number, y: number, tilt: number) => fork([x, y, -0.02], [0.1, 0, tilt], 0.17, y > 0.13 ? '#b0a070' : STEEL);
  return [
    ...mire(paint, 26),
    ...headstone([0.13, 0.025, 0.11], [-PI / 2 + 0.05, 0, 0.45], 0.25, '#7d8176', false),
    ...root([[-0.28, 0.03, -0.06], [-0.22, 0.09, 0.03], [-0.18, 0.08, 0.13], [-0.09, 0.05, 0.25]], 0.034),
    ...boneHeap([-0.06, 0.075, 0.19], 0.6),
    ...toadstools([-0.21, 0.08, 0.1], 0.9),
    ...hoard([0.17, 0.07, -0.18], paint, 5, 0.75),
    ...reeds([-0.06, 0.06, -0.25], 0.27, 7),
    ...leg(rig, 0, { skin, cloth: '#5b4636', wraps: '#a8986a', plate: paint.brass }),
    ...leg(rig, 1, { skin, cloth: '#5b4636', boots: '#4a3626', buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#5a4a30'),
      ...scales(['#6b4a30', '#7d5a36', paint.olive], 4, 0.215, 0.055, { count: 12, size: [0.056, 0.06] }),
      ...skirt(-0.005, { colors: [paint.moss, paint.olive, '#6b4a30'], outlines: DAGS, count: 13, size: [0.068, 0.16], radius: 0.092, tilt: 0.3 }),
      ...belt(LEATHER, paint.brass),
      ...plumage(feathers, 5, 0.25, 4.0, 0.11),
      ...sash('#3f2c1e', paint.brass, 1),
      ...set([tube('#6a4a2e', [0, -0.13, 0], [0, 0.08, 0], [0.034, 0.04, 0.046]), ...metal(ring(paint.brass, [0, 0.08, 0], [0.104, 0.104, 0.016], [PI / 2, 0, 0]), ring(paint.brass, [0, -0.1, 0], [0.086, 0.086, 0.014], [PI / 2, 0, 0])), ...cutlery(0.012, 0.15, -0.12), ...cutlery(-0.016, 0.13, 0.14), ...cutlery(0.0, 0.11, 0.02), ...dagger([0.02, 0.15, 0.02], [0.2, 0, 2.95], 0.12, paint.brass)], [-0.085, 0.15, -0.16], [-0.25, 0, 0.5]),
      ...keyring([0.1, -0.02, 0.02], [0, 1.2, 0], 0.07, paint.shine),
    ]),
    ...onHead(rig, [
      ...faceless(skin, paint.shine, 0.05),
      ...birdMask('#a5936a', ['#3f4a34', '#7c2f22', '#5a6638'], '#9a7410'),
      ...braid('#5a2c1c', [[0.05, 0.02, -0.08], [0.08, -0.06, -0.12], [0.07, -0.16, -0.12], [0.09, -0.24, -0.09]], 0.036, paint.shine),
    ]),
    ...arm(rig, 0, { skin, bracer: '#54391f' }),
    ...arm(rig, 1, { skin, wraps: '#a8986a', pad: IRON }),
    ...set(harp(paint.brass, paint.shine), mount, turn),
    ...strings.flatMap(([top, low]) => [top, low].map((end) => tube('#d8cfae', end, nock, [0.0022, 0.0022]))),
    tube(WOOD, nock, locate([0, 0, 0.16], grip, turn), [0.0055, 0.0055]),
    ...set(fork([0, 0, 0], [PI / 2, 0, 0], 0.15), locate([0, 0, 0.2], grip, turn), turn),
    ...fist(rig, 0, skin, 0.04),
    ...fist(rig, 1, skin, 0.05),
  ];
}
