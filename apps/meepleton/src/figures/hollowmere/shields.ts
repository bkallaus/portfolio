import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, drum, gem, pair, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { glow, type Outline, plate, tube } from '../parts.ts';
import { cloak, fist, kit, mantle, plated, shoulderCap } from './body.ts';
import { beard, face, HAIRS, hair, heronWings, mailHood, plaits, roundHelm, SKINS, towerHelm, whiskers } from './faces.ts';
import { facing, rigOf } from './frame.ts';
import { cord, glyph, knotLine, knotRing, type Paint, paintOf, plait, rivets, sod, stoneGuard, triskele, wrapped } from './parts.ts';
import { blossom, cove, island, lily, pebbles, reeds, ripple, step, tufts, turf } from './shore.ts';

const { sin, cos, abs, PI } = Math;

const ARCH: Outline = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.16], [0.42, 0.34], [0.24, 0.46], [0, 0.5], [-0.24, 0.46], [-0.42, 0.34], [-0.5, 0.16]];

function gateShield(p: Paint): Piece[] {
  const bars = [-2, -1, 0, 1, 2];
  const top = (x: number) => 0.128 - abs(x) * 0.42;
  return [
    ...metal(plate(p.iron, [[-0.5, -0.46], [0, -0.5], [0.5, -0.46], [0.5, 0.5], [-0.5, 0.5]], [0, 0, -0.012], [0.33, 0.5, 0.024], undefined, 0.3, 0.6)),
    plate(shade(p.stone, 0.92), [[-0.5, -0.46], [0, -0.5], [0.5, -0.46], [0.5, 0.5], [-0.5, 0.5]], [0, 0, 0.002], [0.312, 0.482, 0.026], undefined, 0.3, 0.6),
    plate('#0f1c20', ARCH, [0, -0.02, 0.014], [0.2, 0.33, 0.024], undefined, 0.3, 0.3),
    ...glow(plate(shade(p.rune, 0.42), ARCH, [0, -0.012, 0.0165], [0.17, 0.28, 0.022], undefined, 0.3, 0.3)),
    ...metal(
      ...bars.flatMap((k) => [slab(p.pale, [k * 0.036, (top(k * 0.036) - 0.112) / 2, 0.036], [0.013, top(k * 0.036) + 0.112, 0.014]), blade(p.pale, [k * 0.036, -0.13, 0.036], [0.02, 0.042, 0.016], [PI, 0, 0], 0.2)]),
      ...[-0.085, -0.03, 0.025, 0.08].map((y, n) => slab(p.steel, [0, y, 0.041], [0.186 - (n === 3 ? 0.05 : 0), 0.013, 0.012])),
      ...[-0.085, -0.03, 0.025].flatMap((y) => bars.map((k) => gem(p.bronze, [k * 0.036, y, 0.049], [0.013, 0.013, 0.01]))),
    ),
    ...around(9, (a, k) => slab(shade(p.stone, k % 2 ? 1.14 : 0.98), [sin(a) * 0.116, 0.022 + cos(a) * 0.144, 0.03], [0.036, 0.046, 0.026], [0, 0, -a * 0.9]), -1.2, 2.4),
    ...pair(...[0, 1, 2, 3].map((k) => slab(shade(p.stone, k % 2 ? 1.12 : 0.96), [0.116, 0.022 - k * 0.052, 0.027], [k % 2 ? 0.044 : 0.036, 0.048, 0.026]))),
    ...[-2, -1, 0, 1, 2].map((k) => slab(shade(p.stone, 1.08), [k * 0.068, 0.262, 0.012 - k * k * 0.004], [0.044, 0.046, 0.034], [0, k * 0.07, 0])),
    slab(shade(p.stone, 1.16), [0, 0.231, 0.017], [0.32, 0.018, 0.034]),
    ...metal(...pair(tube(p.steel, [0.136, 0.18, 0.027], [0.136, -0.2, 0.027], [0.009, 0.009])), ...pair(ring(p.pale, [0.136, 0.19, 0.036], [0.04, 0.04, 0.01]))),
    ...pair(...[0, 1, 2, 3, 4, 5].map((k) => ring(k % 2 ? p.steel : p.pale, [0.136, 0.165 - k * 0.02, 0.041], [0.016, 0.026, 0.008], [0, k % 2 ? 1.2 : 0, 0]))),
    ...metal(slab(p.steel, [0, -0.192, 0.026], [0.29, 0.046, 0.016])),
    ...knotLine(p.iron, [-0.13, -0.192, 0.036], [0.13, -0.192, 0.036], 0.02, 9, 0.0046),
    ...glyph(1, p.rune, [0, 0.197, 0.05], 0.034),
    ...rivets(p.bronze, [[-0.146, -0.218, 0.02], [0.146, -0.218, 0.02], [-0.146, 0.214, 0.022], [0.146, 0.214, 0.022]], 0.016),
    ...sod([0.13, 0.243, 0.01], 0.022, 2, 8),
    ...sod([-0.1, 0.29, 0.008], 0.018, 3, 7),
    ...sod([-0.136, -0.226, 0.026], 0.018, 1, 7, [1, 0, 0]),
  ];
}

function stoneMace(p: Paint): Piece[] {
  return [
    tube(p.wood, [0, -0.09, 0], [0, 0.22, 0], [0.0135, 0.0125, 0.0145]),
    ...wrapped(p.cloth, -0.06, 0.06, 0.0145, 9),
    ...metal(tube(p.pale, [0, -0.125, 0], [0, -0.075, 0], [0.006, 0.02, 0.016, 0.02]), tube(p.steel, [0, 0.13, 0], [0, 0.17, 0], [0.019, 0.017, 0.024]), ring(p.pale, [0, 0.286, 0], [0.108, 0.108, 0.014], [PI / 2, 0, 0]), blade(p.pale, [0, 0.322, 0], [0.032, 0.05, 0.032], undefined, 0.2)),
    drum(shade(p.stone, 0.9), [0, 0.235, 0], [0.112, 0.12, 0.112], 1.12),
    ...around(6, (a, k) => slab(shade(p.stone, k % 2 ? 1.12 : 1.0), [sin(a) * 0.05, 0.235, cos(a) * 0.05], [0.04, 0.1, 0.026], [0, a, 0])),
    ...around(3, (a, k) => glyph(k + 2, p.rune, [sin(a) * 0.0655, 0.235, cos(a) * 0.0655], 0.042, [0, a, 0])).flat(),
    ...metal(...around(6, (a) => slab(p.steel, [sin(a + 0.52) * 0.057, 0.235, cos(a + 0.52) * 0.057], [0.01, 0.112, 0.014], [0, a + 0.52, 0]))),
  ];
}

export function portcullisBearer(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.ruddy, hair: HAIRS.copper, frown: 0.009 };
  const rig = rigOf({ hips: [-0.015, 0.455, 0.0], lean: [0.05, 0.16, 0.04], look: [0.05, 0.1, 0.0], feet: [[-0.15, 0.105, -0.03], [0.13, 0.105, 0.075]], toes: [-0.55, 0.3], hands: [[-0.33, 0.78, 0.1], [0.215, 0.56, 0.17]], elbows: [[-0.8, -1, -0.2], [1, -0.6, 0.1]] });
  const swing: Vec = [-0.2, 1, -0.12];
  const maceTurn = facing(swing, [0, 0, 1]);
  return [
    ...island(p),
    ...cove(p, -0.75, 0.78),
    ...ripple(p, [-0.15, 0.2], 0.09),
    ...lily([-0.12, 0.235], 0.075, 0.6, true),
    ...lily([-0.215, 0.15], 0.06, 2.2),
    ...step(p, -0.15, -0.025, 0.21, 0.04, 0.8),
    ...step(p, 0.135, 0.09, 0.22, 0.04, 2.2),
    ...pebbles(p, [[0.03, 0.22], [0.24, -0.06], [0.05, -0.2], [-0.08, -0.22], [0.25, 0.02]]),
    ...reeds([-0.235, 0.04], 11, 0.24, 2),
    ...reeds([0.2, -0.17], 8, 0.2, 4),
    ...turf([[0.05, 0.14], [0.22, -0.09], [-0.03, -0.12], [-0.17, -0.17], [0.17, 0.215]]),
    ...tufts([[0.0, -0.24], [0.255, 0.07], [0.09, -0.15]]),
    ...plated(p, rig),
    ...cloak(p.cloth, p.deep, rig, 0.46, 0.4, [0.2, 0.1, 0], -0.1),
    ...rig.torso(kit(p, ['pouch', 'horn', 'keys', 'bag'])),
    ...rig.skull([...mailHood(p), ...face(look), ...beard(look.hair, 0.15), ...whiskers(look.hair), ...plait(look.hair, [[0, -0.075, 0.075], [0, -0.13, 0.112], [0, -0.2, 0.116]], 0.03, p.pale, [0.35, 0.95]), ...towerHelm(p)], 1.06),
    ...shoulderCap(p, rig, 0, stoneGuard(p, 1), 0.7),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 2)),
    ...set(stoneMace(p), rig.arms[0].to, maceTurn),
    ...fist(p.steel, rig.arms[0], swing),
    ...fist(p.steel, rig.arms[1], [0.1, 1, 0]),
    bead(p.strap, rig.arms[1].to, [0.03, 0.12, 0.03]),
    ...set(gateShield(p), [0.215, 0.47, 0.235], [-0.06, 0.26, 0.0]),
  ];
}

function lilyShield(p: Paint): Piece[] {
  const outline = around(22, (a): readonly [number, number] => [sin(a) * 0.5, cos(a) * 0.5]);
  return [
    ...metal(plate(p.steel, outline, [0, 0, 0], [0.4, 0.4, 0.034], undefined, 1.1), ring(p.pale, [0, 0, 0.006], [0.415, 0.415, 0.034])),
    plate('#3f6d4a', outline, [0, 0, 0.007], [0.345, 0.345, 0.033], undefined, 1.1),
    ...around(14, (a, k) => cord(k % 2 ? '#79a068' : '#94b87a', [sin(a) * 0.05, cos(a) * 0.05, 0.058], [sin(a) * 0.163, cos(a) * 0.163, 0.03], 0.0075, 0.006)),
    ...knotRing(p.iron, [0, 0, 0], [0.189, 0.189], 0.018, 26, 0.0052).map((piece) => piece).flatMap((piece) => set([piece], [0, 0, 0.022], [PI / 2, 0, 0])),
    ...rivets(p.bronze, around(13, (a) => [sin(a) * 0.172, cos(a) * 0.172, 0.03] as Vec), 0.014),
    ...metal(drum(p.pale, [0, 0, 0.056], [0.118, 0.024, 0.118], 0.9, [PI / 2, 0, 0])),
    ...blossom([0, 0, 0.06], 0.15, [PI / 2, 0, 0], '#ecd3da'),
    ...around(3, (a) => triskele(p.pale, [sin(a + 0.5) * 0.115, cos(a + 0.5) * 0.115, 0.048], 0.05, [-cos(a + 0.5) * 0.24, sin(a + 0.5) * 0.24, 0])).flat(),
  ];
}

function reedBlade(p: Paint): Piece[] {
  return [
    ...metal(tube(p.pale, [0, -0.074, 0], [0, -0.05, 0], [0.008, 0.02, 0.014]), slab(p.pale, [0, 0.05, 0], [0.1, 0.02, 0.026]), ...pair(bead(p.steel, [0.052, 0.052, 0], [0.026, 0.028, 0.028]))),
    tube(p.strap, [0, -0.055, 0], [0, 0.045, 0], [0.012, 0.0145, 0.012]),
    ...wrapped(p.cloth, -0.045, 0.036, 0.0135, 7),
    ...metal(blade(p.pale, [0, 0.21, 0], [0.062, 0.32, 0.018], undefined, 0.68), blade(shade(p.steel, 0.86), [0, 0.18, 0], [0.024, 0.24, 0.0225], undefined, 0.9)),
    ...[0.1, 0.15, 0.2].flatMap((y, k) => [1, -1].flatMap((s) => glyph(k + 1, p.rune, [0, y, s * 0.0125], 0.03, [0, s > 0 ? 0 : PI, 0]))),
  ];
}

export function lilyWard(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.fair, hair: HAIRS.straw, soft: true, frown: 0.004 };
  const rig = rigOf({ wide: 0.94, hips: [-0.02, 0.425, -0.02], lean: [0.14, -0.22, 0.03], look: [0.03, 0.04, -0.03], feet: [[-0.175, 0.09, -0.12], [0.12, 0.12, 0.12]], toes: [-0.85, 0.15], hands: [[-0.31, 0.61, -0.02], [0.17, 0.58, 0.24]], elbows: [[-1, 0.1, -0.7], [1, -0.8, -0.1]] });
  const thrust: Vec = [-0.42, 1, 0.42];
  return [
    ...island(p),
    ...cove(p, 0.35, 0.95),
    ...ripple(p, [-0.02, 0.2], 0.1),
    ...lily([-0.09, 0.22], 0.09, 0.4, true),
    ...lily([0.0, 0.26], 0.06, 2.6),
    ...lily([0.235, 0.12], 0.07, 1.2, true),
    ...step(p, 0.125, 0.13, 0.19, 0.056, 1.4),
    ...step(p, -0.18, -0.12, 0.2, 0.025, 0.3),
    ...pebbles(p, [[-0.22, 0.06], [0.05, -0.05], [0.2, -0.12], [-0.02, -0.24]]),
    ...reeds([0.2, -0.12], 12, 0.27, 1),
    ...reeds([-0.24, 0.05], 7, 0.17, 3),
    ...turf([[-0.06, -0.05], [0.07, -0.18], [-0.06, 0.07], [-0.25, -0.02], [-0.1, -0.24]]),
    ...tufts([[0.0, -0.13], [-0.13, 0.05], [0.15, -0.2]]),
    ...plated(p, rig, { sign: 'spiral', tint: p.bright }),
    ...cloak(p.bright, p.deep, rig, 0.44, 0.42, [0.34, -0.2, 0.0], 0.16),
    ...mantle('#8b97a0', rig),
    ...rig.torso(kit(p, ['bag', 'knife', 'net', 'pouch'])),
    ...rig.skull([...hair(look.hair, 0.05, false), ...face(look), ...plaits(look.hair, p.pale, 0.16), ...roundHelm(p, heronWings(p))]),
    ...shoulderCap(p, rig, 0, [], 0.6),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 3)),
    ...set(reedBlade(p), rig.arms[0].to, facing(thrust, [0, 0, 1])),
    ...fist(p.steel, rig.arms[0], thrust),
    ...fist(p.steel, rig.arms[1], [0.2, 1, 0]),
    ...set(lilyShield(p), [0.18, 0.565, 0.285], [-0.08, 0.2, 0.1]),
  ];
}

