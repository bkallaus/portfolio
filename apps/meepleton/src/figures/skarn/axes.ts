import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, blade, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { arm, belt, fist, furMantle, girth, heldAt, jerkin, leg, onChest, onHead, pouch, rigOf, scales, shoulderPlate, trunk } from './body.ts';
import { barrel, boneHeap, headstone, hoard, mire, puddle, reeds, root, toadstools } from './ground.ts';
import { bandana, beastMask, braid, face, faceless, locks } from './head.ts';
import { BONE, bell, bend, crescent, DAGS, IRON, keyring, LEATHER, lashing, orb, paintOf, patch, ROPE, rope, RUST, skirt, STEEL, WOOD } from './parts.ts';

const { sin, cos } = Math;
const FLUKE: Outline = [[0, 0.5], [0.4, 0.02], [0.24, -0.2], [0.14, -0.5], [-0.14, -0.5], [-0.24, -0.2], [-0.4, 0.02]];

function anchor(): Piece[] {
  return [
    ...metal(
      tube(IRON, [0, -0.22, 0], [0, 0.44, 0], [0.017, 0.0165, 0.018, 0.024]),
      ring(shade(IRON, 1.15), [0, -0.262, 0], [0.09, 0.09, 0.02], [0, 0.4, 0]),
      ...bend(shade(IRON, 1.08), [[-0.21, 0.27, 0], [-0.165, 0.38, 0], [-0.08, 0.45, 0], [0, 0.468, 0], [0.08, 0.45, 0], [0.165, 0.38, 0], [0.21, 0.27, 0]], [0.013, 0.021, 0.026, 0.031, 0.026, 0.021, 0.013], 4),
      ...pair(plate(STEEL, FLUKE, [0.2, 0.275, 0], [0.12, 0.16, 0.02], [0, 0, 2.72], 0.5), blade(STEEL, [0.223, 0.225, 0], [0.036, 0.1, 0.022], [0, 0, 2.72], 0.3)),
      blade(STEEL, [0, 0.53, 0], [0.06, 0.13, 0.03], [0, 0, 0], 0.25),
      ...[-0.13, 0.13].map((y) => bead(RUST, [0.012, 0.25 + y, 0.012], [0.02, 0.05, 0.02])),
    ),
    tube(WOOD, [-0.13, -0.17, 0], [0.13, -0.17, 0], [0.013, 0.02, 0.022, 0.02, 0.013]),
    ...lashing([0, -0.17, 0], [0, 0, 0], 0.062, 4),
    ...lashing([0, 0.02, 0], [0, 0, 0], 0.048, 9, 0.0105),
    ...lashing([0, 0.33, 0], [0, 0, 0], 0.052, 4, 0.011, '#7d8a45'),
  ];
}

function seaCoat(cloth: string, brass: string): Piece[] {
  const deep = shade(cloth, 0.8);
  return [
    orb(cloth, [0, 0.172, -0.046], [0.205, 0.17, 0.122]),
    { form: 'turned', color: cloth, at: [0, 0.115, 0], size: [1, 0.24, 0.84], shape: [[0.098, -0.5], [0.092, -0.3], [0.1, 0], [0.112, 0.25], [0.1, 0.4], [0.066, 0.5]] },
    ...pair(plate(shade(cloth, 1.22), [[-0.5, 0.5], [0.3, 0.5], [0.5, 0.1], [0.1, -0.5], [-0.42, -0.5]], [0.034, 0.145, 0.089], [0.062, 0.15, 0.011], [-0.18, 0.24, -0.08], 0.4)),
    ...metal(...pair(...[0, 1, 2, 3].map((k) => bead(brass, [0.05 - k * 0.003, 0.198 - k * 0.034, 0.091], [0.015, 0.015, 0.012])))),
    tube('#d6c9a0', [0, 0.05, 0.078], [0, 0.22, 0.07], [0.014, 0.022, 0.016]),
    ...skirt(0.0, { colors: [cloth, deep], outlines: DAGS, count: 9, size: [0.092, 0.2], radius: 0.098, flat: 0.84, tilt: 0.3, from: 0.62, sweep: 5.04 }),
    ...pair(...bend(shade(cloth, 1.25), [[0.02, 0.252, 0.06], [0.07, 0.262, 0.02], [0.062, 0.27, -0.04], [0.0, 0.272, -0.062]], [0.014, 0.017, 0.017, 0.015], 3)),
  ];
}

export function anchorHeaver(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#75815a';
  const coat = '#2f485c';
  const at: Vec = [-0.03, 0.62, 0.17];
  const turn: Vec = [-0.12, 0.25, 0.86];
  const low = heldAt(at, turn, -0.09);
  const high = heldAt(at, turn, 0.1);
  const eye = heldAt(at, turn, -0.3);
  const rig = rigOf({
    hips: [0.02, 0.38, -0.03],
    spine: [0.36, -0.35, 0.05],
    head: [0.02, 0.1, -0.08],
    feet: [{ at: [-0.15, 0.078, 0.06], toe: -0.5 }, { at: [0.17, 0.078, -0.06], toe: 0.75 }],
    hands: [{ at: high, turn }, { at: low, turn }],
    elbows: [[-0.8, -0.5, 0.1], [0.8, -0.5, 0.1]],
  });
  return [
    ...mire(paint, 7),
    ...puddle([0.03, 0.2], 0.2, 1),
    ...barrel([0.14, 0.04, -0.2], [0.25, 0.4, 0.3], 0.17),
    ...reeds([-0.21, 0.06, -0.12], 0.27, 2),
    ...toadstools([-0.05, 0.07, 0.24], 0.7),
    ...leg(rig, 0, { skin, cloth: '#a89a72', wraps: '#6d5236', patch: coat }),
    ...leg(rig, 1, { skin, cloth: '#a89a72', boots: '#4a3a30', buckle: paint.shine }),
    ...onChest(rig, [
      ...trunk(skin, '#8a7c58'),
      ...seaCoat(coat, paint.shine),
      ...belt('#5f3c22', paint.shine, 0.012, 0.036),
      ...pouch([-0.09, -0.02, 0.05], [0, -0.8, 0], 0.075, '#8a5c34', paint.brass),
      ...patch(paint.olive, [0.05, 0.12, -0.092], [0, 2.7, 0.1], [0.08, 0.08], '#d6c690', 0.4),
      ...patch('#75281c', [-0.06, 0.05, -0.08], [0, 3.5, -0.1], [0.07, 0.07], '#d6c690', 0.4),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'bent', mouth: 'shout', warts: true, brow: 0.4, brows: '#3a332a', hoops: paint.shine }),
      ...bandana('#641d15', paint.pale),
      orb('#1f1a18', [0.034, 0.015, 0.083], [0.05, 0.044, 0.026], [0, 0.35, 0]),
      ...bend('#1f1a18', [[0.03, 0.034, 0.09], [-0.03, 0.056, 0.083], [-0.085, 0.056, 0.02]], [0.0045, 0.0045, 0.0045], 3),
      ...bend('#1f1a18', [[0.05, 0.02, 0.078], [0.082, 0.026, 0.03]], [0.0045, 0.0045], 3),
      ...locks('#3a332a', 7, (t) => [(t - 0.5) * 0.034, -0.1, 0.07], (t) => [(t - 0.5) * 0.02, -0.055 - 0.02 * sin(t * 3), 0.02], 0.009),
    ]),
    ...arm(rig, 0, { skin, cloth: coat, bracer: '#5c3a26' }),
    ...arm(rig, 1, { skin, cloth: coat, wraps: '#c0ae80' }),
    ...set(anchor(), at, turn, 1.02),
    ...rope([eye, [eye[0] + 0.06, eye[1] - 0.12, 0.13], [0.3, 0.2, 0.1], [0.22, 0.085, 0.13], [0.1, 0.085, 0.12], [0.13, 0.09, 0.2], [0.23, 0.085, 0.17]], 0.02, ROPE),
    ...fist(rig, 0, skin, 0.054),
    ...fist(rig, 1, skin, 0.054),
  ];
}

export function bellBreaker(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#6c7a4c';
  const at: Vec = [0.0, 0.87, 0.06];
  const turn: Vec = [-0.42, 0.1, -1.0];
  const rear = heldAt(at, turn, -0.15);
  const fore = heldAt(at, turn, 0.1);
  const peal = heldAt(at, turn, 0.42);
  const rig = rigOf({
    hips: [0, 0.4, -0.01],
    spine: [0.12, 0.16, 0.08],
    head: [-0.14, -0.05, 0],
    feet: [{ at: [-0.15, 0.078, -0.08], toe: -0.6 }, { at: [0.12, 0.078, 0.11], toe: 0.3 }],
    hands: [{ at: rear, turn }, { at: fore, turn }],
    elbows: [[-1, -0.1, 0.1], [1, -0.4, 0.1]],
  });
  return [
    ...mire(paint, 10),
    ...headstone([-0.17, 0.04, 0.14], [-0.2, 0.35, 0.22], 0.2),
    ...root([[0.28, 0.02, -0.06], [0.2, 0.1, -0.12], [0.06, 0.09, -0.2], [-0.1, 0.07, -0.25]], 0.034),
    ...boneHeap([0.02, 0.075, 0.23], -0.3),
    ...hoard([0.21, 0.07, 0.03], paint, 3, 0.8),
    ...toadstools([-0.22, 0.07, -0.08], 0.9),
    ...leg(rig, 0, { skin, cloth: '#5f6b4a', boots: '#6b4a30', patch: '#b08a3c' }),
    ...leg(rig, 1, { skin, cloth: '#5f6b4a', wraps: '#b8a676', plate: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#4d3a29'),
      ...jerkin(['#6b4428', '#7d5532', '#4f3423', paint.moss], '#c9b680'),
      ...scales([BONE, '#c4b487', '#b5a26f'], 2, 0.2, 0.155, { count: 11, size: [0.056, 0.05] }),
      ...skirt(-0.005, { colors: ['#7d5532', paint.olive, '#5c3a26', '#94683c'], outlines: DAGS, count: 13, size: [0.07, 0.17], radius: 0.092, tilt: 0.3 }),
      ...belt(LEATHER, paint.brass, 0.022, 0.034),
      ...furMantle('#6e6250', 0.25),
      ...around(5, (a, k) => bell([sin(a) * (girth(0) + 0.03), -0.04 - (k % 2) * 0.02, cos(a) * (girth(0) + 0.02)], [0.1, 0, 0.12 * (k - 2)], 0.042, k % 2 ? paint.shine : '#9a9a8c'), -1.1, 2.2).flat(),
      ...keyring([-0.1, -0.03, -0.03], [0, -1.6, 0], 0.075, paint.shine),
    ]),
    ...onHead(rig, [
      ...faceless(skin, paint.shine, 0.1),
      ...beastMask('#a5936a', 'ram', 1.06),
      ...locks('#2f2b2c', 12, (t) => [sin((t - 0.5) * 5) * 0.075, 0.075, -cos((t - 0.5) * 5) * 0.075 - 0.01], (t) => [sin((t - 0.5) * 5) * 0.05, -0.2 - 0.03 * sin(t * 9), -0.045 * cos((t - 0.5) * 3)], 0.019),
      ...braid('#2f2b2c', [[0.085, -0.02, -0.03], [0.12, -0.09, 0.03], [0.11, -0.17, 0.08], [0.1, -0.23, 0.08]], 0.032, paint.shine),
      ...braid('#2f2b2c', [[-0.085, -0.02, -0.03], [-0.12, -0.09, 0.03], [-0.11, -0.17, 0.08], [-0.1, -0.23, 0.08]], 0.032, paint.shine),
    ]),
    ...arm(rig, 0, { skin, wraps: '#a08a58' }),
    ...arm(rig, 1, { skin, bracer: '#5c3a26' }),
    ...shoulderPlate(rig, 1, ['#7a8288', paint.brass], 1, true),
    tube('#6a4a30', heldAt(at, turn, -0.33), peal, [0.017, 0.018, 0.0175, 0.02]),
    ...[-0.02, 0.24].flatMap((y, k) => lashing(heldAt(at, turn, y), turn, 0.05, k ? 7 : 4, 0.011)),
    ...metal(ring(IRON, heldAt(at, turn, -0.33), [0.05, 0.05, 0.016], [Math.PI / 2, 0, 0])),
    ...set(bell([0, 0, 0], [0, 0, -Math.PI / 2], 0.27, paint.brass), heldAt(at, turn, 0.4), turn),
    ...set(crescent(paint.shine, [0.0, 0.0, 0.098], 0.09, [0.2, 0, -1.2]), heldAt(at, turn, 0.4), turn),
    ...rope([heldAt(at, turn, 0.32), along(heldAt(at, turn, 0.32), peal, 0.5), heldAt(at, turn, 0.48)].map(([x, y, z], k): Vec => [x, y + (k === 1 ? 0.05 : 0), z + 0.03]), 0.016),
    slab('#6a4a30', heldAt(at, turn, 0.47), [0.05, 0.05, 0.05], turn),
    ...fist(rig, 0, skin, 0.052),
    ...fist(rig, 1, skin, 0.052),
  ];
}
