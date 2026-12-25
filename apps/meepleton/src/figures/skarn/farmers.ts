import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { apron, arm, belt, dress, fist, heldAt, jerkin, leg, onChest, onHead, openHand, plumage, pouch, rigOf, trunk } from './body.ts';
import { barrel, mire, puddle, reeds, root, toadstool, toadstools } from './ground.ts';
import { braid, brimHat, capHat, cowl, face, locks, moustache } from './head.ts';
import { bell, bend, bottle, crescent, DAGS, keyring, LEAF, LEATHER, lashing, paintOf, patch, skirt, STEEL, wire } from './parts.ts';
import { lens, snail } from './treasure.ts';

const { PI, sin, cos } = Math;

const basket = (at: Vec, turn: Vec, size: number, straw: string): Piece[] =>
  set(
    [
      { form: 'turned', color: shade(straw, 0.6), at: [0, 0, 0], size: [1, 0.6, 0.86], shape: [[0.34, -0.5], [0.42, -0.1], [0.47, 0.5]] },
      ...[0, 1, 2, 3].flatMap((row) => around(16, (a, k) => slab(shade(straw, (k + row) % 2 ? 1.15 : 0.88), [sin(a) * (0.37 + row * 0.03), -0.22 + row * 0.14, cos(a) * (0.37 + row * 0.03) * 0.86], [0.16, 0.12, (k + row) % 2 ? 0.07 : 0.03], [-0.15, a, 0]))),
      ...bend(shade(straw, 1.15), around(13, (a): Vec => [sin(a) * 0.47, 0.31 + 0.012 * cos(a * 6), cos(a) * 0.41]).concat([[0, 0.322, 0.41]]), [0.045, 0.045], 1),
      ...bend(straw, [[-0.46, 0.28, 0], [-0.4, 0.66, 0], [0, 0.86, 0], [0.4, 0.66, 0], [0.46, 0.28, 0]], [0.035, 0.035], 4),
    ],
    at,
    turn,
    size,
  );

export function mushroomKeeper(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#8a9a5a';
  const hoe: Vec = [-0.235, 0.09, 0.15];
  const stand: Vec = [-0.03, 0, 0.04];
  const hold: Vec = [0.21, 0.5, 0.17];
  const rig = rigOf({
    hips: [0, 0.385, -0.02],
    spine: [0.3, 0.05, -0.03],
    head: [0.0, 0.12, 0.08],
    feet: [{ at: [-0.09, 0.078, 0.0], toe: -0.35 }, { at: [0.1, 0.078, 0.03], toe: 0.35 }],
    hands: [{ at: heldAt(hoe, stand, 0.45), turn: stand }, { at: hold, turn: [0, 0.2, PI / 2 - 0.1] }],
  });
  return [
    ...mire(paint, 74),
    ...root([[-0.29, 0.03, -0.08], [-0.18, 0.1, -0.13], [0.0, 0.12, -0.18], [0.16, 0.1, -0.17], [0.27, 0.03, -0.1]], 0.048),
    ...toadstools([-0.12, 0.11, -0.16], 1.0),
    ...toadstools([0.1, 0.12, -0.17], 1.15),
    ...toadstools([0.19, 0.07, 0.16], 1.15),
    ...toadstool([-0.08, 0.07, 0.22], 0.07, 0.066, -0.2),
    ...toadstool([-0.01, 0.07, 0.24], 0.045, 0.048, 0.3),
    ...[0, 1, 2].map((k) => slab('#5d4830', [-0.02 + k * 0.03, 0.074, 0.17 + k * 0.035], [0.3 - k * 0.05, 0.022, 0.02], [0.2, 0.1, 0])),
    ...leg(rig, 0, { skin, cloth: '#5a4a38', wraps: '#b8a676' }),
    ...leg(rig, 1, { skin, cloth: '#5a4a38', wraps: '#b8a676' }),
    ...onChest(rig, [
      ...trunk(skin, '#5a4a30'),
      ...dress('#7a3524', '#cdb988', 0.18, 0.16, 0.18),
      ...apron('#a8986a', '#5a4a30', [paint.olive, '#7c5a22']),
      ...belt('#54391f', paint.brass, 0.016),
      ...cowl(paint.olive, [paint.moss, '#7c5a22'], 0.262, 0.94),
      ...crescent(paint.shine, [0, 0.215, 0.108], 0.045, [0.2, 0, 0.5]),
      ...keyring([-0.09, -0.02, 0.06], [0, -0.9, 0], 0.07, paint.shine),
      ...bottle([0.1, -0.05, 0.03], [0, 0, 0.1], 0.07),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'snub', mouth: 'grin', lashes: true, brow: -0.05, ears: 1.12, droop: 0.2, hoops: paint.shine, slim: 0.92, warts: true }),
      ...capHat('#49541c', '#c9bb8e', [0, 0.098, -0.012], [-0.16, 0, 0.1], 0.38),
      ...braid('#8f8a78', [[0.085, 0.03, -0.01], [0.11, -0.05, 0.03], [0.1, -0.13, 0.07], [0.085, -0.2, 0.085]], 0.034, paint.olive),
      ...braid('#8f8a78', [[-0.085, 0.03, -0.01], [-0.11, -0.05, 0.03], [-0.1, -0.13, 0.07], [-0.09, -0.2, 0.08]], 0.034, paint.olive),
      ...locks('#8f8a78', 7, (t) => [(t - 0.5) * 0.13, 0.054, 0.062 - Math.abs(t - 0.5) * 0.08], (t) => [(t - 0.5) * 0.08, -0.03, 0.014], 0.0105),
    ]),
    ...arm(rig, 0, { skin, cloth: '#7a3524', wraps: '#a8986a' }),
    ...arm(rig, 1, { skin, cloth: '#7a3524', wraps: '#a8986a' }),
    ...set([tube('#76543a', [0, 0, 0], [0, 0.72, 0], [0.013, 0.0135, 0.013]), ...metal(...bend(STEEL, [[0, 0.7, 0], [0, 0.745, 0.02], [0, 0.735, 0.07]], [0.012, 0.011, 0.012], 3), { form: 'plate', color: STEEL, at: [0, 0.695, 0.082], size: [0.13, 0.1, 0.014], turn: [0.25, 0, 0], shape: [[-0.34, 0.5], [0.34, 0.5], [0.5, -0.5], [-0.5, -0.5]], taper: 0.4 }, blade(STEEL, [0, 0.75, -0.05], [0.026, 0.09, 0.02], [-PI / 2, 0, 0], 0.3)), ...lashing([0, 0.68, 0], [0, 0, 0], 0.042, 5, 0.01, '#75281c')], hoe, stand),
    ...fist(rig, 0, skin, 0.044),
    ...basket([hold[0], hold[1] - 0.155, hold[2] + 0.01], [0, 0.2, 0], 0.185, '#a5803f'),
    ...[[0, 0, 0.06, 0.07, 0.1], [0.045, 0.02, 0.045, 0.055, 0.5], [-0.045, 0.02, 0.045, 0.052, -0.5], [0.01, 0.05, 0.03, 0.05, 0.2], [-0.02, -0.035, 0.05, 0.05, -0.2]].flatMap(([x, z, tall, wide, lean]) => toadstool([hold[0] + x, hold[1] - 0.12, hold[2] + z], tall, wide, lean)),
    ...fist(rig, 1, skin, 0.034),
  ];
}

export function snailHerder(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#7a8468';
  const base: Vec = [-0.255, 0.07, 0.1];
  const stand: Vec = [-0.02, 0.2, 0.05];
  const treat: Vec = [0.17, 0.42, 0.22];
  const rig = rigOf({
    hips: [-0.08, 0.38, -0.08],
    spine: [0.42, 0.3, -0.05],
    head: [0.1, 0.4, -0.02],
    feet: [{ at: [-0.17, 0.078, -0.1], toe: -0.5 }, { at: [-0.01, 0.078, -0.05], toe: 0.3 }],
    hands: [{ at: heldAt(base, stand, 0.55), turn: stand }, { at: treat, turn: [1.25, 0.3, -0.5], open: 0.3 }],
    elbows: [[-0.9, -0.4, -0.4], [0.7, -0.4, -0.2]],
  });
  const leaf = (at: Vec, turn: Vec): Piece[] => set([{ form: 'plate', color: '#6b8a2a', at: [0, 0.05, 0], size: [0.075, 0.11, 0.008], shape: LEAF, taper: 0.8, sway: 2 }, ...wire('#3f5a1c', [[0, 0, 0.008], [0, 0.05, 0.014], [0, 0.1, 0.006]], 0.005, 2)], at, turn);
  return [
    ...mire(paint, 79),
    ...snail([0.13, 0.065, 0.13], [0, -0.55, 0], 0.29, paint.brass),
    ...barrel([0.17, 0.05, -0.17], [0, 0.4, 0], 0.17),
    ...leaf([0.17, 0.22, -0.17], [-0.3, 0.4, 0.4]),
    ...leaf([0.16, 0.22, -0.18], [0.2, -0.6, -0.5]),
    ...leaf([0.19, 0.22, -0.16], [0.5, 0.9, -0.2]),
    ...puddle([-0.09, 0.19], 0.16, 0.2),
    ...reeds([-0.2, 0.06, -0.19], 0.26, 3),
    ...leg(rig, 0, { skin, cloth: '#6a5a42', wraps: '#a8986a', patch: paint.olive }),
    ...leg(rig, 1, { skin, cloth: '#6a5a42', boots: '#5a4130', buckle: paint.brass }),
    ...onChest(rig, [
      ...trunk(skin, '#8a7a54'),
      ...jerkin(['#8a7a54', '#74643e', paint.olive, '#9a8a60'], '#4a3a28').filter((p) => p.at[1] < 0.115),
      ...skirt(0.0, { colors: ['#8a7a54', paint.olive, '#74643e'], outlines: DAGS, count: 13, size: [0.066, 0.16], radius: 0.09, tilt: 0.26 }),
      ...belt(LEATHER, paint.brass),
      ...plumage(['#94863e', '#7a7034', '#a8984c'], 4, 0.262, PI * 1.98, 0.07),
      ...lens(STEEL, [[-0.1, -0.02, 0.05], [-0.125, -0.09, 0.07], [-0.09, -0.15, 0.1], [-0.03, -0.15, 0.115]], [0.013, 0.015, 0.011, 0.001], 0.3, 4),
      ...pouch([0.08, -0.015, 0.075], [0, 0.7, 0], 0.075, '#8a5c34', paint.brass),
      ...patch('#75281c', [0.02, -0.06, 0.108], [-0.25, 0.2, 0.1], [0.05, 0.055]),
    ]),
    ...onHead(rig, [
      ...face({ skin, nose: 'bent', mouth: 'smirk', brow: 0.0, old: true, ears: 1.05, droop: 0.2, warts: true, brows: '#5a5042' }),
      ...moustache('#5a5042'),
      ...locks('#5a5042', 5, (t) => [(t - 0.5) * 0.03, -0.1, 0.07], (t) => [(t - 0.5) * 0.02, -0.075 - 0.03 * sin(t * PI), 0.02], 0.01),
      ...brimHat('#a89048', '#75281c', [0, 0.083, -0.01], [-0.14, 0, -0.08], 0.36, 0.1),
      ...leaf([0.09, 0.11, 0.03], [-0.6, 0.8, -0.5]),
      ...toadstool([-0.1, 0.09, 0.06], 0.035, 0.044, -0.3),
    ]),
    ...arm(rig, 0, { skin, cloth: '#a08a58', short: true, wraps: '#a8986a' }),
    ...arm(rig, 1, { skin, cloth: '#a08a58', short: true, bracer: '#5c3a26' }),
    ...set(bend('#76543a', [[0, 0, 0], [0.006, 0.3, 0], [0, 0.62, 0], [0.01, 0.76, 0], [0.075, 0.84, 0], [0.14, 0.79, 0], [0.12, 0.72, 0], [0.085, 0.73, 0]], [0.013, 0.014, 0.0145, 0.014, 0.0135, 0.0125, 0.01, 0.005], 5), base, stand),
    ...lashing(heldAt(base, stand, 0.66), stand, 0.044, 5, 0.01, '#75281c'),
    ...metal(ring(paint.brass, [base[0] + 0.105, base[1] + 0.71, base[2] - 0.03], [0.03, 0.03, 0.006])),
    ...bell([base[0] + 0.105, base[1] + 0.67, base[2] - 0.03], [0, 0, 0], 0.045, paint.shine),
    ...fist(rig, 0, skin, 0.046),
    ...openHand(rig, 1, skin),
    ...leaf([treat[0] + 0.005, treat[1] - 0.012, treat[2] + 0.055], [1.7, 0.3, -0.4]),
  ];
}
