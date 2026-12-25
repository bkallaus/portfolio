import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, gem, pair, type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { around, set } from '../kit.ts';
import { plate, tube } from '../parts.ts';
import { belt, clothArm, clothLeg, fist, kit, openHand, tunic, vest } from './body.ts';
import { face, HAIRS, hair, SKINS } from './faces.ts';
import { add, facing, rigOf, unit } from './frame.ts';
import { cord, flow, net, type Paint, paintOf, plait, spiral, strand, tower, wrapped } from './parts.ts';
import { cove, heronFeathers, island, lily, pebbles, reeds, ripple, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

export function frog(at: Vec, turn: Vec, size = 1, green = '#6f9a3a'): Piece[] {
  const dark = shade(green, 0.72);
  return set(
    [
      bead(green, [0, 0.022, -0.004], [0.052, 0.038, 0.064], [-0.3, 0, 0]),
      bead(shade(green, 1.12), [0, 0.034, 0.022], [0.048, 0.028, 0.038]),
      bead('#dfe0a8', [0, 0.02, 0.022], [0.042, 0.026, 0.034]),
      ...pair(
        bead(green, [0.0145, 0.05, 0.022], [0.019, 0.019, 0.018]),
        bead('#f0d060', [0.0165, 0.052, 0.029], [0.013, 0.013, 0.009]),
        bead('#15161a', [0.0172, 0.052, 0.0332], [0.0062, 0.008, 0.004]),
        bead(dark, [0.03, 0.015, -0.018], [0.026, 0.026, 0.046], [0, -0.4, 0]),
        tube(green, [0.034, 0.012, -0.03], [0.044, 0.003, 0.012], [0.007, 0.006]),
        tube(green, [0.02, 0.022, 0.022], [0.03, 0.002, 0.036], [0.0065, 0.005]),
        ...[-0.4, 0, 0.4].map((a) => tube(green, [0.03, 0.002, 0.036], [0.03 + sin(a) * 0.016, 0.001, 0.036 + cos(a) * 0.016], [0.003, 0.0024])),
      ),
      cord(shade(dark, 0.6), [-0.018, 0.0285, 0.0405], [0.018, 0.0285, 0.0405], 0.003, 0.003),
      ...[[-0.01, 0.043, -0.012], [0.012, 0.04, -0.018], [0.0, 0.036, -0.03]].map((spot) => bead(dark, spot as unknown as Vec, [0.012, 0.006, 0.013], [-0.4, 0, 0])),
    ],
    at,
    turn,
    size,
  );
}

function hoopNet(p: Paint): Piece[] {
  const bag = (u: number, v: number): Vec => {
    const a = u * PI * 2;
    const r = 0.078 * Math.sqrt(1 - v * v * 0.94);
    return [sin(a) * r, 0.4 + cos(a) * r - v * 0.025, -v * 0.13];
  };
  return [
    tube(p.wood, [0, -0.2, 0], [0, 0.325, 0], [0.0095, 0.0085, 0.0085]),
    ...wrapped(p.cloth, -0.05, 0.05, 0.0095, 8),
    ring(p.wood, [0, 0.4, 0], [0.176, 0.176, 0.015]),
    ...wrapped(p.leather, 0.29, 0.325, 0.011, 4),
    ...net('#d8cba4', bag, 16, 6, 0.0036),
  ];
}

export function frogCatcher(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.fair, hair: HAIRS.copper, soft: true, eyes: '#4f8f52', frown: -0.003, smile: true, young: true };
  const hands: [Vec, Vec] = [[-0.17, 0.44, 0.06], [0.14, 0.36, 0.15]];
  const rig = rigOf({ scale: 0.62, girth: 0.53, wide: 0.86, hips: [0, 0.283, -0.01], lean: [0.04, 0.1, -0.08], look: [0.0, 0.12, -0.1], feet: [[-0.085, 0.09, 0.035], [0.09, 0.118, 0.0]], toes: [-0.3, 0.45], hands, elbows: [[-1, -0.6, 0], [1, -0.9, 0]], knees: [[-0.3, 0, 1], [0.5, 0.2, 1]] });
  const boots = { leather: '#6e5138', cuff: '#c2b596', trousers: shade(p.cream, 0.68), wrap: p.bright };
  const pole = unit([-0.3, 1, -0.1]);
  return [
    ...island(p, 0.52),
    ...cove(p, -0.35, 1.0, 0.52),
    ...ripple(p, [-0.05, 0.19], 0.09),
    ...lily([-0.14, 0.16], 0.08, 0.6, true),
    ...lily([0.03, 0.215], 0.07, 2.4),
    ...frog([0.03, 0.082, 0.215], [0, -0.4, 0], 0.72, '#8aa53f'),
    ...frog([-0.19, 0.08, 0.02], [0, 0.6, 0], 0.62),
    ...step(p, 0.09, 0.005, 0.15, 0.052, 1.4),
    ...step(p, -0.085, 0.035, 0.14, 0.024, 0.3),
    ...pebbles(p, [[0.18, 0.09], [0.0, -0.1], [-0.13, -0.12]]),
    ...reeds([0.14, -0.14], 12, 0.3, 2),
    ...reeds([-0.17, -0.1], 7, 0.18, 1),
    ...turf([[0.02, -0.17], [0.2, 0.02], [-0.06, -0.06]], 0.04),
    ...tufts([[0.06, -0.12], [0.19, 0.06]], 0.07),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.cloth, p.cream, 0.17), ...belt(p, 0, 0.12, 0.88), ...kit(p, ['pouch', 'bag'], 0.132)]),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 1, 1),
    ...rig.skull(
      [
        ...hair(look.hair, 0.02),
        ...face(look),
        ...freckles(look.skin),
        ...[-1, 1].flatMap((s) => plait(look.hair, [[s * 0.056, 0.02, -0.02], [s * 0.1, 0.03, -0.02], [s * 0.128, -0.01, 0.0], [s * 0.125, -0.07, 0.02]], 0.032, p.bright, [0.12, 0.9])),
        ...frog([0.006, 0.082, 0.0], [0.05, -0.3, 0], 0.95),
      ],
      1.48,
    ),
    ...set(hoopNet(p), hands[0], facing(pole, [0.5, 0, 1])),
    ...fist(look.skin, rig.arms[0], pole, 0.62),
    ...openHand(look.skin, rig.arms[1], [0, 1, 0.1], 0.68, 0.5),
    ...frog(add(hands[1], [0, 0.014, 0.012]), [0, -0.5, 0], 0.85, '#8aa53f'),
  ];
}

const freckles = (skin: string): Piece[] => pair(...[[0.02, -0.004], [0.03, -0.01], [0.026, 0.0005], [0.036, -0.004]].map(([x, y]) => gem(mix(skin, '#8d4326', 0.5), [x, y, 0.0565 - (x - 0.02) * 0.5], [0.0032, 0.0032, 0.0032])));

function toyBoat(p: Paint): Piece[] {
  const deck = around(16, (a): readonly [number, number] => [sin(a) * 0.24, Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.8 * 0.5]);
  return [
    ...[0, 1, 2, 3].map((k) => plate(shade(p.wood, 0.7 + k * 0.13), deck, [0, k * 0.0095, 0], [0.13 + k * 0.026, 0.14 + k * 0.026, 0.0105], [-PI / 2, 0, 0], 0.05)),
    ...strand(p.cream, around(17, (a): Vec => [sin(a) * 0.052, 0.034, Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.8 * 0.109]), [0.005, 0.005]),
    tube(p.wood, [0, 0.03, 0.012], [0, 0.235, 0.012], [0.0055, 0.004]),
    ...strand(p.wood, flow([[0, 0.02, 0.09], [0, 0.05, 0.125], [0, 0.075, 0.12]], 3), [0.009, 0.0065, 0.004]),
    plate(p.cream, [[-0.5, 0.42], [0.5, 0.42], [0.56, 0], [0.5, -0.5], [0, -0.44], [-0.5, -0.5], [-0.56, 0]], [0, 0.145, 0.026], [0.13, 0.12, 0.012], undefined, 1.6, 0.2),
    ...tower(p.cloth, [0, 0.147, 0.0525], 0.06),
    ...[0.2, 0.088].map((y) => cord(p.wood, [-0.075, y, 0.018], [0.075, y, 0.018], 0.006, 0.006)),
    plate(p.cloth, [[-0.5, 0.5], [0.5, 0.1], [-0.5, -0.5]], [0.021, 0.232, 0.012], [0.045, 0.026, 0.004]),
    ...[-1, 1].map((s) => cord('#c2ab78', [0, 0.22, 0.012], [s * 0.045, 0.036, -0.05], 0.0026, 0.0026)),
    ...pair(ring(p.bronze, [0.043, 0.026, 0.03], [0.022, 0.022, 0.006], [0, 1.2, 0])),
  ];
}

export function toyBoatCaptain(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.brown, hair: HAIRS.black, soft: true, eyes: '#5a4a34', frown: -0.003, smile: true, young: true };
  const hands: [Vec, Vec] = [[-0.1, 0.285, 0.085], [0.17, 0.52, 0.085]];
  const rig = rigOf({ scale: 0.62, girth: 0.54, wide: 0.88, hips: [-0.01, 0.277, 0], lean: [-0.02, -0.08, 0.08], look: [-0.14, 0.24, 0.05], feet: [[-0.1, 0.088, 0.03], [0.075, 0.088, 0.02]], toes: [-0.45, 0.35], hands, elbows: [[-1, 0.4, -0.3], [1, -0.4, 0]] });
  const boots = { leather: '#51463a', cuff: '#51463a', trousers: '#6e6a58' };
  return [
    ...island(p, 0.52),
    ...cove(p, 0.55, 1.05, 0.52),
    ...ripple(p, [0.14, 0.16], 0.1),
    ...ripple(p, [0.03, 0.2], 0.06),
    ...lily([0.2, 0.07], 0.07, 1.6, true),
    ...set(paperBoat(p), [0.09, 0.082, 0.19], [0, 0.7, 0.06]),
    ...step(p, -0.02, 0.02, 0.28, 0.022, 0.6, 0.15),
    ...pebbles(p, [[-0.18, 0.08], [-0.1, 0.15], [0.06, -0.09]]),
    ...frog([-0.165, 0.092, 0.1], [0, 0.5, 0], 0.7),
    ...reeds([-0.14, -0.14], 12, 0.27, 3),
    ...reeds([0.17, -0.1], 7, 0.2, 1),
    ...turf([[0.05, -0.17], [-0.2, 0.0], [-0.04, -0.12]], 0.04),
    ...tufts([[-0.02, -0.19], [-0.21, 0.04], [0.11, -0.05]], 0.07),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.bright, p.cream, 0.1), ...vest('#6a4a33', '#b7a88a', p.pale), ...belt(p, 0, 0.134, 0.9, 'tower'), ...kit(p, ['net', 'pouch'], 0.142), ...strand(p.cream, flow([[-0.1, 0.27, -0.06], [-0.06, 0.29, 0.07], [0.0, 0.25, 0.11], [0.06, 0.29, 0.07], [0.1, 0.27, -0.06]], 3), [0.018, 0.02, 0.018])]),
    ...clothArm(p.bright, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.bright, p.cream, look.skin, rig, 1, 1),
    ...rig.skull([...hair(look.hair, 0.0, false), ...face(look), ...boatHat(p), ...heronFeathers([0.06, 0.07, -0.01], 0.11, [-0.3, 0, -0.35])], 1.48),
    ...fist(look.skin, rig.arms[0], [1, 0.3, 0.2], 0.62),
    ...openHand(look.skin, rig.arms[1], [0, 1, 0.15], 0.68, 0.6),
    ...set(toyBoat(p), add(hands[1], [0.004, 0.028, 0.008]), [-0.12, 1.0, 0.1], 1.05),
  ];
}

const paperBoat = (p: Paint): Piece[] => [
  ...[-1, 1].map((s) => plate(s > 0 ? p.cream : shade(p.cream, 0.88), [[-0.5, 0.5], [0.5, 0.5], [0.28, -0.5], [-0.28, -0.5]], [0, 0.012, s * 0.012], [0.1, 0.034, 0.006], [s * 0.3, 0, 0])),
  plate(p.cream, [[-0.5, -0.5], [0.5, -0.5], [0, 0.5]], [0, 0.034, 0], [0.05, 0.046, 0.012]),
];

const boatHat = (p: Paint): Piece[] => [
  tube(p.deep, [0, 0.03, -0.004], [0, 0.056, -0.004], [0.07, 0.071, 0.068]),
  ...[1, -1].map((s) => plate(s > 0 ? p.cloth : p.deep, [[-0.5, -0.3], [-0.2, 0.2], [0, 0.5], [0.2, 0.2], [0.5, -0.3], [0.3, -0.5], [-0.3, -0.5]], [0, 0.074, s * 0.042 - 0.006], [0.215, 0.098, 0.014], [-s * 0.36, 0, 0], 0.7, 0.7)),
  ...tower(p.cream, [0, 0.074, 0.056], 0.044, [-0.36, 0, 0]),
  ...spiral(p.cream, [-0.054, 0.052, 0.05], 0.024, [-0.36, -0.4, 0], 1, 0.14),
  ...spiral(p.cream, [0.054, 0.052, 0.05], 0.024, [-0.36, 0.4, 0], -1, 0.14),
];
