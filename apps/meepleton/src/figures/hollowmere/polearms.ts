import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { drum, type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { along, blade, feather, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { cloak, fist, kit, plated, shoulderCap } from './body.ts';
import { beard, face, finCrest, HAIRS, hair, kettleHelm, mailHood, plaits, roundHelm, SKINS, whiskers } from './faces.ts';
import { facing, rigOf, sub } from './frame.ts';
import { flow, knotRing, lantern, menhir, net, type Paint, paintOf, plait, rivets, spiral, stoneGuard, strand, wrapped } from './parts.ts';
import { cove, island, lily, pebbles, planks, reeds, ripple, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

const HALBERD: Outline = [[-0.5, 0.16], [-0.1, 0.24], [0.2, 0.46], [0.42, 0.5], [0.5, 0.2], [0.5, -0.16], [0.38, -0.5], [0.14, -0.36], [-0.12, -0.18], [-0.5, -0.12]];

function halberd(p: Paint): Piece[] {
  const both = [1, -1];
  return [
    tube(p.bark, [0, -0.49, 0], [0, 0.47, 0], [0.0135, 0.0125, 0.0125, 0.0135]),
    ...wrapped(p.cloth, -0.07, 0.07, 0.0145, 11),
    ...wrapped(p.leather, 0.2, 0.28, 0.0145, 6),
    ...metal(
      tube(p.pale, [0, -0.5, 0], [0, -0.43, 0], [0.006, 0.017, 0.019, 0.015]),
      tube(p.steel, [0, 0.37, 0], [0, 0.61, 0], [0.018, 0.022, 0.022, 0.018]),
      ...both.flatMap((s) => [
        plate(p.steel, HALBERD.map(([x, y]) => [x * s, y] as const), [-0.095, 0.5, 0], [0.17, 0.25, 0.022], [0, s > 0 ? PI : 0, 0], 0.4),
        plate(p.pale, [[0.12, 0.5], [0.42, 0.5], [0.5, 0.2], [0.5, -0.16], [0.36, -0.5], [0.22, -0.3], [0.3, 0]].map(([x, y]) => [(x - 0.35) * s, y] as const), [-0.155, 0.5, -s * 0.0075], [0.17, 0.25, 0.012], [0, s > 0 ? PI : 0, 0], 0.4),
      ]),
      blade(p.pale, [0, 0.72, 0], [0.05, 0.24, 0.02], undefined, 0.35),
      blade(p.steel, [0, 0.68, 0], [0.02, 0.18, 0.026], undefined, 0.6),
      ...strand(p.pale, flow([[0.012, 0.44, 0], [0.07, 0.47, 0], [0.115, 0.455, 0], [0.126, 0.42, 0], [0.108, 0.405, 0]], 3), [0.0085, 0.008, 0.005]),
      blade(p.pale, [0.05, 0.545, 0], [0.034, 0.1, 0.022], [0, 0, -PI / 2], 0.2),
    ),
    ...both.flatMap((s) => [...spiral(p.iron, [-0.075, 0.5, s * 0.0195], 0.058, [0, s > 0 ? 0 : PI, 0], s, 0.12)]),
    ...knotRing(p.bronze, [0, 0.4, 0], [0.0225, 0.0225], 0.014, 6, 0.004),
    ...knotRing(p.bronze, [0, 0.585, 0], [0.0215, 0.0215], 0.014, 6, 0.004),
    ...[0, 1, 2].map((k) => feather(k === 1 ? '#dfe5e4' : '#7f929f', [0.02 + k * 0.004, 0.32 - k * 0.012, 0.012 - k * 0.012], [0.026, 0.1, 0.005], [PI, k, 0.16 + k * 0.1])),
    ...lantern(p, [0.124, 0.375, 0], 1.32),
  ];
}

const watchHorn = (p: Paint): Piece[] => [
  ...strand('#dccfa8', flow([[-0.1, -0.02, 0], [-0.05, -0.04, 0], [0.01, -0.03, 0], [0.06, 0.01, 0], [0.085, 0.065, 0]], 3), [0.034, 0.027, 0.019, 0.012, 0.007]),
  ...metal(ring(p.pale, [-0.104, -0.018, 0], [0.078, 0.078, 0.016], [0, PI / 2, 0.36]), ring(p.steel, [-0.052, -0.039, 0], [0.066, 0.066, 0.014], [0, PI / 2, 0]), drum(p.pale, [0.087, 0.071, 0], [0.018, 0.018, 0.018])),
];

export function lanternHalberdier(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.ruddy, hair: HAIRS.chestnut, eyes: '#5a7d3a', frown: 0.004 };
  const hands: [Vec, Vec] = [[-0.285, 0.565, 0.13], [0.095, 0.585, 0.225]];
  const rig = rigOf({ hips: [0.0, 0.445, 0], lean: [0.02, 0.12, -0.03], look: [0.02, 0.22, 0], feet: [[-0.13, 0.088, -0.02], [0.13, 0.13, 0.08]], toes: [-0.45, 0.35], hands, elbows: [[-1, -0.9, 0], [1, -0.8, 0.1]] });
  return [
    ...island(p),
    ...cove(p, 0.3, 0.8),
    ...ripple(p, [0.08, 0.245], 0.09),
    ...lily([-0.03, 0.25], 0.08, 0.5, true),
    ...menhir(p, [0.19, 0.055, -0.15], 0.34, 0.15, -0.15, 2, 0.04),
    ...step(p, 0.13, 0.095, 0.21, 0.066, 2.2),
    ...step(p, -0.13, -0.005, 0.2, 0.024, 0.9),
    ...pebbles(p, [[-0.22, 0.13], [0.0, 0.1], [0.24, 0.02], [-0.04, -0.19], [0.06, -0.24]]),
    ...reeds([-0.17, -0.18], 11, 0.25, 1),
    ...turf([[-0.02, 0.03], [-0.17, 0.12], [0.08, -0.13], [0.23, -0.05], [-0.24, -0.06]]),
    ...tufts([[0.09, -0.22], [-0.09, 0.14], [0.25, 0.06]]),
    ...plated(p, rig),
    ...cloak(p.cloth, p.deep, rig, 0.5, 0.4, [0.16, 0.12, 0.0], 0.1),
    ...rig.torso(kit(p, ['pouch', 'keys', 'bag', 'knife'])),
    ...rig.skull([...mailHood(p), ...hair(look.hair, 0.02, false), ...face(look), ...beard(look.hair, 0.12, 1.2), ...whiskers(look.hair, 0.035, 0.05), ...plait(look.hair, [[0, -0.07, 0.076], [0, -0.12, 0.108], [0, -0.17, 0.118]], 0.03, p.pale, [0.9]), ...set(kettleHelm(p), [0, 0.004, -0.006], [-0.12, 0, 0])], 1.04),
    ...shoulderCap(p, rig, 0, [], 0.4),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 2)),
    ...set(halberd(p), hands[0], [0, 0.35, 0]),
    ...fist(p.steel, rig.arms[0], [0, 1, 0]),
    ...set(watchHorn(p), hands[1], [0.1, -0.3, 0.25]),
    ...fist(p.steel, rig.arms[1], [1, 0.2, -0.1]),
    ...strand(p.strap, flow([[0.02, 0.55, 0.23], [-0.03, 0.62, 0.17], [-0.06, 0.71, 0.09]], 3), [0.006, 0.006]),
  ];
}

function trident(p: Paint): Piece[] {
  const barb = (x: number, high: number) => [
    ...strand(p.pale, flow([[0, 0.34, 0], [x * 0.8, 0.37, 0], [x, 0.42, 0], [x, high - 0.07, 0]], 3), [0.0125, 0.0105]),
    blade(p.pale, [x, high - 0.03, 0], [0.036, 0.1, 0.017], undefined, 0.26),
    ...[1, -1].map((s) => blade(p.steel, [x + s * 0.013, high - 0.08, 0], [0.012, 0.046, 0.01], [PI, 0, -s * 0.42], 0.2)),
  ];
  return [
    tube(p.wood, [0, -0.52, 0], [0, 0.32, 0], [0.0135, 0.0125, 0.0135]),
    ...wrapped(p.bright, -0.07, 0.06, 0.0145, 10),
    ...wrapped(p.leather, -0.42, -0.24, 0.0145, 12),
    ...metal(tube(p.pale, [0, -0.57, 0], [0, -0.5, 0], [0.002, 0.014, 0.02, 0.015]), tube(p.steel, [0, 0.25, 0], [0, 0.37, 0], [0.018, 0.023, 0.019, 0.026]), ...barb(-0.072, 0.55), ...barb(0, 0.61), ...barb(0.072, 0.55)),
    ...knotRing(p.bronze, [0, 0.29, 0], [0.023, 0.023], 0.016, 6, 0.004),
    ...[0, 1, 2].map((k) => feather(k === 1 ? '#dfe5e4' : '#7f929f', [0.02, 0.2 - k * 0.014, 0.01 - k * 0.012], [0.026, 0.1, 0.005], [PI, k, 0.2 + k * 0.1])),
  ];
}

function wornNet(): Piece[] {
  return net('#b3a272', (u, v) => {
    const a = -0.2 + u * 2.9;
    const r = 0.158 + v * 0.05;
    return [sin(a) * r * 0.92 + 0.03, 0.31 - v * 0.27 - (1 - u) * 0.06 + 0.012 * sin(u * 20), cos(a) * r * 0.86];
  }, 13, 7, 0.0046);
}

export function eelTrident(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.fair, hair: HAIRS.copper, soft: true, frown: 0.005, eyes: '#4f7f52' };
  const hands: [Vec, Vec] = [[-0.225, 0.475, 0.06], [0.055, 0.6, 0.25]];
  const rig = rigOf({ wide: 0.94, hips: [-0.01, 0.415, 0], lean: [0.17, -0.25, 0.02], look: [0.04, 0.2, 0.02], feet: [[-0.18, 0.1, -0.12], [0.13, 0.1, 0.13]], toes: [-0.75, 0.25], hands, elbows: [[-1, 0, -0.8], [1, -0.7, 0.1]] });
  const shaft = sub(hands[1], hands[0]);
  return [
    ...island(p),
    ...cove(p, -0.9, 0.95),
    ...ripple(p, [-0.2, 0.17], 0.08),
    ...lily([-0.13, 0.21], 0.07, 2.4, true),
    ...strand('#3b4636', flow([[-0.25, 0.076, 0.06], [-0.2, 0.084, 0.1], [-0.17, 0.077, 0.15], [-0.11, 0.084, 0.15], [-0.07, 0.078, 0.2], [-0.03, 0.074, 0.23]], 3), [0.005, 0.0125, 0.0125, 0.01, 0.003]),
    ...planks(p, [0.13, 0.12], 0.35, 5, 0.2, 0.09),
    ...[[0.04, 0.215], [0.235, 0.19], [0.04, 0.03]].flatMap(([x, z], k) => [tube(p.bark, [x, 0.055, z], [x, 0.15 + k * 0.012, z], [0.02, 0.0185]), drum('#c9a877', [x, 0.15 + k * 0.012, z], [0.036, 0.006, 0.036])]),
    ...step(p, -0.185, -0.12, 0.2, 0.034, 0.4),
    ...pebbles(p, [[-0.06, 0.02], [0.05, -0.12], [0.2, -0.08], [-0.05, -0.23]]),
    ...reeds([0.16, -0.17], 13, 0.28, 2),
    ...reeds([-0.25, -0.01], 5, 0.15, 5),
    ...turf([[-0.04, -0.08], [0.09, -0.21], [0.22, -0.05], [-0.13, 0.0], [0.03, -0.02]]),
    ...tufts([[0.02, -0.15], [0.24, -0.12], [-0.07, -0.18]]),
    ...plated(p, rig, { sign: 'spiral', tint: p.bright }),
    ...cloak(p.deep, shade(p.deep, 0.7), rig, 0.38, 0.38, [0.42, -0.25, 0], 0.22, 0.16),
    ...rig.torso([...wornNet(), ...kit(p, ['pouch', 'net', 'knife', 'bag'])]),
    ...rig.skull([...hair(look.hair, 0.12, false), ...face(look), ...plaits(look.hair, p.pale, 0.17, 0.032), ...roundHelm(p, finCrest(p))]),
    ...shoulderCap(p, rig, 0, stoneGuard(p, 3), 0.5),
    ...shoulderCap(p, rig, 1, [], 0.5),
    ...set(trident(p), along(hands[0], hands[1], 0.72), facing(shaft, [0.2, 0.8, 0.8])),
    ...fist(p.steel, rig.arms[0], shaft),
    ...fist(p.steel, rig.arms[1], shaft),
    ...rivets(p.bronze, [rig.spot([0.11, 0.3, 0.09])], 0.02),
  ];
}
