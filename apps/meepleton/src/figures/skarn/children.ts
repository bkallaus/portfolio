import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { feather, metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { arm, belt, dress, fist, jerkin, leg, onChest, onHead, openHand, rigOf, sash, trunk } from './body.ts';
import { flotsam, hoard, mire, puddle, reeds, root, stump, toadstools } from './ground.ts';
import { bigHelm, cowl, face, locks } from './head.ts';
import { bell, bend, crescent, DAGS, goblet, IRON, keyring, LEATHER, lashing, orb, paintOf, patch, ROPE, rope, skirt, spoon } from './parts.ts';
import { banner, buckler, toad } from './treasure.ts';

const { PI, sin, cos } = Math;
const SMALL = 0.7;
const small = (pieces: Piece[], lift = 0): Piece[] => set(pieces, [0, 0.078 * (1 - SMALL) + lift, 0], [0, 0, 0], SMALL);

export function helmetRunaway(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#8aa04e';
  const baton: Vec = [0.35, 0.1, 0.5];
  const raised: Vec = [-0.24, 0.84, 0.08];
  const rig = rigOf({
    hips: [0, 0.42, -0.02],
    spine: [0.34, 0.12, 0.04],
    head: [-0.02, 0.06, -0.08],
    feet: [{ at: [-0.08, 0.078, 0.14], toe: -0.15 }, { at: [0.1, 0.26, -0.2], toe: 0.15, tilt: 1.0 }],
    hands: [{ at: raised, turn: baton }, { at: [0.27, 0.58, 0.16], turn: [0.3, 0.2, -0.4], open: 0.35 }],
    elbows: [[-1, -0.2, -0.2], [0.8, -0.8, -0.2]],
  });
  return [
    ...mire(paint, 101, 0.54),
    ...puddle([0.05, 0.16], 0.16, 0.7),
    ...toad([-0.17, 0.075, 0.12], [0, 0.4, 0], 0.085, paint.shine),
    ...toadstools([0.18, 0.07, 0.05], 0.8),
    ...reeds([0.12, 0.06, -0.19], 0.2, 3),
    ...hoard([-0.13, 0.07, -0.14], paint, 3, 0.55),
    ...goblet([0.03, 0.09, -0.12], [0.3, 0, 1.3], 0.06, paint.shine),
    ...small([
      ...banner({ field: '#75281c', trim: paint.shine, emblem: 'crown', mark: paint.shine, at: [0.02, 0.38, -0.24], size: [0.42, 0.5, 0.3], turn: [0.95, 0.15, 0.1], flare: 1.9, sway: 0.15, torn: 0.18 }),
      ...leg(rig, 0, { skin, cloth: '#6b5a40', patch: paint.olive, loose: 0.94 }),
      ...leg(rig, 1, { skin, cloth: '#6b5a40', patch: '#7c5a22', loose: 0.94 }),
      ...onChest(rig, [
        ...trunk(skin, '#a08a58', 1),
        ...jerkin([paint.olive, '#8a6a3c', paint.moss], '#cdb988'),
        ...skirt(0.0, { colors: [paint.olive, '#8a6a3c'], outlines: DAGS, count: 11, size: [0.07, 0.11], radius: 0.094, tilt: 0.34 }),
        ...belt(LEATHER, paint.shine, 0.02, 0.04),
        ...rope([[-0.07, 0.25, 0.0], [-0.03, 0.235, 0.082], [0.03, 0.235, 0.082], [0.07, 0.25, 0.0]], 0.018, '#75281c'),
        ...crescent(paint.shine, [0, 0.215, 0.098], 0.06, [0.2, 0, 0.5]),
      ]),
      ...onHead(rig, [
        ...face({ skin, nose: 'snub', mouth: 'shout', brow: -0.35, ears: 1.25, droop: 0.1, slim: 1.04 }),
        ...bigHelm('#8a9290', paint.brass, [0, 0.108, 0.0], [-0.16, 0, 0.14], 1.02, ['#23405a', '#2f5678', '#23405a', '#1b3146', '#2f5678']),
        ...locks('#7e451e', 9, (t) => [(t - 0.5) * 0.15, 0.058, 0.066 - Math.abs(t - 0.5) * 0.09], (t) => [(t - 0.5) * 0.09, -0.034 + 0.01 * sin(t * 20), 0.02], 0.0125),
      ], 1.36),
      ...arm(rig, 0, { skin, cloth: '#a08a58', short: true }),
      ...arm(rig, 1, { skin, cloth: '#a08a58', short: true, wraps: '#75281c' }),
      ...spoon([raised[0] - 0.05, raised[1] + 0.12, raised[2] + 0.045], baton, 0.42, '#9a7448'),
      ...fist(rig, 0, skin, 0.042),
      ...openHand(rig, 1, skin),
    ]),
    ...buckler([-0.2, 0.1, -0.03], [-0.9, -0.5, 0.2], 0.11, ['#1f5058', '#b0a070'], 'tower', '#cfc49a'),
  ];
}

function goose(bow: string): Piece[] {
  const [white, grey, orange] = ['#b3ae9f', '#8b8778', '#a85a16'];
  const wing = (side: number): Piece[] => [0, 1, 2].flatMap((row) => Array.from({ length: 6 - row }, (_, k): Piece => ({ form: 'quill', color: k % 2 ? white : grey, at: [side * (0.085 + row * 0.006 + k * 0.012), 0.06 - k * 0.014 - row * 0.01, -0.04 - k * 0.022], size: [0.05, 0.16 - row * 0.034, 0.016], turn: [-1.9 + row * 0.12, 0, side * (1.0 - k * 0.13)], sway: side * 0.5 })));
  return [
    orb(white, [0, 0, 0], [0.19, 0.17, 0.27], [0.15, 0, 0]),
    ...bend(white, [[0, 0.03, 0.09], [0, 0.11, 0.15], [0.01, 0.21, 0.14], [0.01, 0.29, 0.15]], [0.055, 0.036, 0.028, 0.03], 4),
    orb(white, [0.01, 0.315, 0.165], [0.074, 0.07, 0.09]),
    ...bend(orange, [[0.01, 0.318, 0.2], [0.01, 0.325, 0.235], [0.01, 0.335, 0.265]], [0.022, 0.017, 0.007], 3),
    ...bend(shade(orange, 0.85), [[0.01, 0.298, 0.196], [0.01, 0.282, 0.225], [0.01, 0.27, 0.246]], [0.018, 0.013, 0.006], 3),
    orb('#7a2020', [0.01, 0.304, 0.215], [0.018, 0.014, 0.04]),
    ...[-1, 1].flatMap((s) => [orb('#17120f', [0.01 + s * 0.032, 0.33, 0.182], [0.014, 0.017, 0.017]), orb('#f0ead8', [0.01 + s * 0.037, 0.334, 0.187], [0.005, 0.005, 0.005])]),
    ...wing(1),
    ...wing(-1),
    ...Array.from({ length: 7 }, (_, k): Piece => ({ form: 'quill', color: k % 2 ? grey : white, at: [(k - 3) * 0.014, 0.05, -0.16], size: [0.044, 0.12, 0.014], turn: [-1.05, 0, -(k - 3) * 0.18], sway: 0 })),
    ...[-1, 1].flatMap((s) => [...bend(orange, [[s * 0.04, -0.07, 0.0], [s * 0.05, -0.13, 0.03], [s * 0.05, -0.18, 0.02]], [0.011, 0.009, 0.009], 3), ...[-0.4, 0, 0.4].map((a) => tube(orange, [s * 0.05, -0.18, 0.02], [s * 0.05 + sin(a) * 0.05, -0.2, 0.02 + cos(a) * 0.05], [0.008, 0.006]))]),
    ...metal(ring(bow, [0.004, 0.165, 0.147], [0.08, 0.08, 0.018], [PI / 2 + 0.1, 0, 0])),
    ...set(bell([0, 0, 0], [0, 0, 0], 0.045, bow), [0.004, 0.13, 0.19]),
  ];
}

const bucket = (at: Vec, turn: Vec, size: number, wood: string): Piece[] =>
  set(
    [
      { form: 'turned', color: shade(wood, 0.6), at: [0, 0.05, 0], size: [1, 0.2, 1], shape: [[0.12, -0.5], [0.09, 0.5]] },
      ...Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * PI * 2;
        return tube(shade(wood, 0.88 + (k % 3) * 0.13), [sin(a) * 0.12, -0.05, cos(a) * 0.12], [sin(a) * 0.092, 0.15, cos(a) * 0.092], [0.027, 0.021]);
      }),
      ...metal(ring(IRON, [0, -0.025, 0], [0.292, 0.292, 0.022], [PI / 2, 0, 0]), ring(IRON, [0, 0.1, 0], [0.252, 0.252, 0.02], [PI / 2, 0, 0]), ...bend(IRON, [[-0.14, -0.02, 0], [-0.13, -0.09, -0.09], [0, -0.12, -0.15], [0.13, -0.09, -0.09], [0.14, -0.02, 0]], [0.0055, 0.0055], 4)),
      ...lashing([0, -0.12, -0.15], [0, 0, PI / 2], 0.024, 4, 0.014, ROPE),
    ],
    at,
    turn,
    size,
  );

export function gooseThief(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#7f9356';
  const rig = rigOf({
    hips: [0, 0.4, -0.05],
    spine: [0.06, -0.08, -0.05],
    head: [-0.05, -0.2, 0.12],
    feet: [{ at: [-0.09, 0.2, 0.07], toe: -0.25, tilt: -0.35 }, { at: [0.08, 0.078, -0.03], toe: 0.3 }],
    hands: [{ at: [-0.045, 0.505, 0.2], turn: [0, 0, PI / 2] }, { at: [0.06, 0.445, 0.22], turn: [0, 0, PI / 2] }],
    elbows: [[-1, -0.5, 0], [1, -0.5, 0]],
  });
  return [
    ...mire(paint, 107, 0.54),
    ...stump([-0.17, 0.055, -0.1], 0.13, 0.08),
    ...downy([[-0.12, 0.09, 0.14], [0.13, 0.1, 0.12], [0.02, 0.085, 0.2], [0.17, 0.09, -0.02]]),
    ...flotsam([0.13, 0.07, -0.15], 0.8),
    ...puddle([-0.06, 0.15], 0.13, 1),
    ...toadstools([0.18, 0.07, 0.07], 0.65),
    ...root([[-0.24, 0.02, 0.05], [-0.18, 0.075, 0.09], [-0.12, 0.08, 0.17], [-0.03, 0.04, 0.24]], 0.024),
    ...[[-0.15, 0.155, -0.09], [-0.19, 0.15, -0.11], [-0.17, 0.152, -0.06]].map((at) => orb('#b8ae90', at as unknown as Vec, [0.034, 0.044, 0.034], [0.3, 0, 0.4])),
    ...small([
      ...leg(rig, 0, { skin, cloth: '#4e5a62', patch: '#75281c', loose: 0.94 }),
      ...leg(rig, 1, { skin, cloth: '#4e5a62', wraps: '#a8986a', loose: 0.94 }),
      ...onChest(rig, [
        ...trunk(skin, '#7c5a22', 1),
        ...dress('#7c5a22', '#54391f', 0.1, 0.14),
        ...belt('#3f2c1e', paint.shine, 0.02, 0.036),
        ...sash('#54391f', paint.shine, -1),
        ...cowl(paint.olive, [paint.moss], 0.262, 0.9),
        ...keyring([0.11, -0.03, 0.0], [0, 1.4, 0], 0.09, paint.shine),
        ...patch('#75281c', [-0.06, 0.05, -0.1], [0, 3.6, 0.1], [0.07, 0.07]),
        ...patch(paint.olive, [0.05, -0.05, 0.115], [-0.35, 0.4, 0.1], [0.06, 0.06]),
      ]),
      ...onHead(rig, [
        ...face({ skin, nose: 'snub', mouth: 'grin', lashes: true, brow: -0.2, ears: 1.25, droop: 0.0, hoops: paint.shine, slim: 1.02 }),
        ...bucket([0.0, 0.098, -0.012], [-0.24, 0, -0.16], 0.86, '#7d5836'),
        ...[-1, 1].flatMap((s) => locks('#c9a53e', 4, (t) => [s * (0.082 + t * 0.004), 0.03, 0.01 - t * 0.05], (t) => [s * (0.05 - t * 0.01), -0.09 - 0.02 * sin(t * 5), 0.01 - t * 0.02], 0.0155)),
        ...locks('#c9a53e', 7, (t) => [(t - 0.5) * 0.13, 0.056, 0.064 - Math.abs(t - 0.5) * 0.08], (t) => [(t - 0.5) * 0.08, -0.032, 0.016], 0.0115),
      ], 1.34),
      ...arm(rig, 0, { skin, cloth: '#a08a58' }),
      ...arm(rig, 1, { skin, cloth: '#a08a58' }),
      ...set(goose(paint.shine), [0.1, 0.5, 0.19], [0.0, 0.95, -0.22], 0.98),
      ...fist(rig, 0, skin, 0.03),
      ...fist(rig, 1, skin, 0.03),
    ]),
  ];
}

const downy = (spots: readonly (readonly [number, number, number])[]): Piece[] => spots.map((at, k) => ({ ...feather('#d8d4c6', at, [0.022, 0.075, 0.005], [PI / 2 - 0.2, k * 1.7, k]) }));
