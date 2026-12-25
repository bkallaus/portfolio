import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { along, blade, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { cloak, fist, kit, mantle, plated, shoulderCap } from './body.ts';
import { beard, circlet, face, HAIRS, hair, mailHood, plaits, SKINS, whiskers } from './faces.ts';
import { facing, rigOf, sub } from './frame.ts';
import { cord, fern, glyph, knotRing, MENHIR, type Paint, paintOf, plait, rivets, sod, spiral, stoneGuard, triskele, wrapped } from './parts.ts';
import { cove, island, lily, log, pebbles, reeds, ripple, root, step, trunk, tufts, turf } from './shore.ts';

const { PI } = Math;

function menhirMaul(p: Paint): Piece[] {
  const faces = [1, -1];
  return [
    tube(p.bark, [0, -0.3, 0], [0, 0.34, 0], [0.0155, 0.0145, 0.016, 0.0175]),
    ...wrapped(p.cloth, -0.24, -0.1, 0.017, 9),
    ...wrapped(p.leather, 0.02, 0.24, 0.0165, 12),
    ...metal(tube(p.pale, [0, -0.36, 0], [0, -0.28, 0], [0.004, 0.02, 0.024, 0.018, 0.022]), tube(p.steel, [0, 0.27, 0], [0, 0.35, 0], [0.02, 0.026, 0.036])),
    plate(shade(p.stone, 0.94), MENHIR, [0.012, 0.425, 0], [0.17, 0.34, 0.12], [0, 0, PI / 2], 0.2),
    plate(shade(p.stone, 0.9), MENHIR, [0.012, 0.425, -0.002], [0.17, 0.34, 0.12], [PI, 0, PI / 2], 0.2),
    ...metal(
      ...[-0.092, 0.092].flatMap((x) => [slab(p.steel, [x, 0.425, 0], [0.032, 0.19, 0.172]), slab(p.pale, [x, 0.425, 0], [0.012, 0.198, 0.18])]),
      slab(p.steel, [0, 0.524, 0], [0.2, 0.014, 0.07]),
      slab(p.steel, [0, 0.335, 0], [0.2, 0.014, 0.07]),
    ),
    ...faces.flatMap((s) => [
      ...rivets(p.bronze, [[-0.092, 0.49, s * 0.09], [-0.092, 0.36, s * 0.09], [0.092, 0.49, s * 0.09], [0.092, 0.36, s * 0.09]], 0.018),
      ...set([...triskele(p.rune, [0, 0.425, 0.0885], 0.1), ...glyph(2, p.rune, [-0.135, 0.425, 0.078], 0.06), ...glyph(4, p.rune, [0.138, 0.425, 0.076], 0.055)], [0, 0, 0], [0, s > 0 ? 0 : PI, 0]).map((piece) => ({ ...piece, glow: true })),
    ]),
    ...sod([-0.05, 0.535, 0.02], 0.034, 1, 10),
    ...sod([0.13, 0.505, 0.02], 0.03, 2, 9, [0, 0, -0.3]),
    ...fern([0.03, 0.53, 0], 0.07, 1.4, 4),
  ];
}

export function maulBearer(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.tan, hair: HAIRS.ash, frown: 0.011 };
  const hands: [Vec, Vec] = [[-0.22, 0.76, 0.1], [-0.04, 0.585, 0.2]];
  const rig = rigOf({ wide: 1.04, hips: [0.01, 0.43, -0.01], lean: [0.08, 0.24, -0.06], look: [0.06, 0.02, -0.02], feet: [[-0.17, 0.105, 0.06], [0.17, 0.085, -0.08]], toes: [-0.45, 0.7], hands, elbows: [[-1, -0.5, -0.1], [0.8, -1, -0.1]] });
  const haft = sub(hands[0], hands[1]);
  return [
    ...island(p),
    ...cove(p, 2.5, 0.7),
    ...lily([0.17, -0.22], 0.08, 0.6, true),
    ...step(p, -0.17, 0.07, 0.22, 0.042, 0.8),
    ...step(p, 0.18, -0.08, 0.2, 0.022, 2.7),
    ...pebbles(p, [[0.03, 0.22], [0.12, 0.17], [-0.04, 0.14], [0.24, 0.08], [-0.24, -0.08], [-0.1, -0.2]], 0.042),
    plate(shade(p.stone, 0.9), MENHIR, [0.155, 0.098, 0.185], [0.13, 0.19, 0.06], [-1.32, 0.05, 0.7], 0.25),
    ...glyph(1, p.rune, [0.148, 0.137, 0.186], 0.045, [-1.32, 0.05, 0.7]),
    ...glyph(3, p.rune, [0.18, 0.133, 0.155], 0.04, [-1.32, 0.05, 0.7]),
    ...reeds([-0.2, -0.15], 11, 0.26, 2),
    ...turf([[0.05, 0.09], [-0.05, 0.23], [0.24, 0.02], [-0.06, -0.12], [0.06, 0.24]]),
    ...tufts([[0.23, 0.11], [-0.02, 0.17], [-0.25, 0.0], [0.03, -0.2]]),
    ...plated(p, rig),
    ...cloak(p.deep, shade(p.deep, 0.7), rig, 0.42, 0.42, [0.26, 0.2, 0.05], 0.12),
    ...rig.torso(kit(p, ['bag', 'keys', 'pouch', 'horn'])),
    ...rig.skull(
      [
        ...mailHood(p),
        ...hair(look.hair, 0.04),
        ...face(look),
        ...beard(look.hair, 0.15, 1.15),
        ...whiskers(look.hair, 0.07),
        ...circlet(p),
        ...plait(look.hair, [[0, 0.088, -0.03], [0, 0.13, -0.05], [0.004, 0.14, -0.1], [0.01, 0.09, -0.135], [0.012, 0.02, -0.14]], 0.034, p.pale, [0.18, 0.92]),
        ...[-1, 1].flatMap((s) => plait(look.hair, [[s * 0.026, -0.07, 0.07], [s * 0.036, -0.12, 0.116], [s * 0.034, -0.17, 0.132]], 0.026, p.pale, [0.3, 0.95])),
      ],
      1.06,
    ),
    ...shoulderCap(p, rig, 0, stoneGuard(p, 1), 0.6),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 4)),
    ...set(menhirMaul(p), along(hands[0], hands[1], 0.25), facing(haft, [0.3, 0.1, 1])),
    ...fist(p.steel, rig.arms[0], haft),
    ...fist(p.steel, rig.arms[1], haft),
  ];
}

const BIT: Outline = [[-0.42, 0.2], [-0.1, 0.24], [0.2, 0.42], [0.5, 0.5], [0.46, 0.2], [0.44, -0.1], [0.36, -0.36], [0.2, -0.5], [0.1, -0.24], [-0.12, -0.1], [-0.42, -0.14]];

function rootAxe(p: Paint): Piece[] {
  return [
    ...[0, 1.5].flatMap((k) => root(shade(p.bark, 0.9 + k * 0.14), [0, 1, 2, 3, 4, 5].map((n): Vec => [Math.sin(n * 1.3 + k * 2.1) * 0.0095, -0.36 + n * 0.156, Math.cos(n * 1.3 + k * 2.1) * 0.0095]), 0.0125)),
    ...wrapped(p.bright, -0.24, -0.1, 0.0205, 9),
    ...metal(
      tube(p.pale, [0, -0.4, 0], [0, -0.33, 0], [0.003, 0.02, 0.022, 0.017]),
      tube(p.steel, [0, 0.28, 0], [0, 0.44, 0], [0.026, 0.03, 0.03, 0.026]),
      ...[1, -1].flatMap((s) => [plate(p.steel, BIT, [0.125, 0.35, s * 0.004], [0.23, 0.31, 0.026], [0, s > 0 ? 0 : PI, 0], 0.4)].map((piece) => (s > 0 ? piece : { ...piece, shape: BIT.map(([x, y]) => [-x, y] as const) }))),
      ...[1, -1].map((s) => plate(p.pale, [[-0.3, 0.44], [0.4, 0.5], [0.3, 0.18], [0.26, -0.1], [0.1, -0.34], [-0.4, -0.5], [-0.16, -0.2], [-0.06, 0.1]].map(([x, y]) => [x * s, y] as const), [0.212, 0.352, s * 0.011], [0.072, 0.3, 0.014], [0, s > 0 ? 0 : PI, 0], 0.4)),
      blade(p.pale, [-0.07, 0.36, 0], [0.05, 0.12, 0.03], [0, 0, PI / 2], 0.2),
      blade(p.pale, [0, 0.485, 0], [0.036, 0.09, 0.036], undefined, 0.2),
    ),
    ...[1, -1].flatMap((s) => [...spiral(p.iron, [0.095, 0.365, s * 0.026], 0.07, [0, s > 0 ? 0 : PI, 0], s, 0.11), ...glyph(4, p.rune, [0.155, 0.36, s * 0.0245], 0.05, [0, s > 0 ? 0 : PI, 0])]),
    ...knotRing(p.bronze, [0, 0.295, 0], [0.031, 0.031], 0.016, 6, 0.0042),
    ...knotRing(p.bronze, [0, 0.425, 0], [0.031, 0.031], 0.016, 6, 0.0042),
  ];
}

function rootGuard(p: Paint): Piece[] {
  const vines = Array.from({ length: 6 }, (_, k) => {
    const a = (k - 2.5) * 0.5;
    return root(shade(p.bark, 0.86 + (k % 3) * 0.16), [[a * 0.05, 0.09, -0.01], [a * 0.12, 0.05, 0.034], [a * 0.15, -0.02, 0.04], [a * 0.13, -0.09, 0.022 + (k % 2) * 0.014]], 0.0165);
  }).flat();
  return [...vines, ...sod([0, 0.092, -0.006], 0.036, 2, 10), ...sod([0.045, 0.02, 0.05], 0.018, 3, 6, [1.2, 0, 0]), ...fern([-0.01, 0.092, -0.01], 0.07, 2, 4)];
}

export function bogOakCleaver(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.brown, hair: HAIRS.black, soft: true, frown: 0.0035, eyes: '#6f8f3e' };
  const hands: [Vec, Vec] = [[-0.13, 0.475, 0.205], [0.06, 0.645, 0.2]];
  const rig = rigOf({ wide: 0.95, hips: [0.02, 0.42, -0.02], lean: [0.16, -0.2, 0.05], look: [0.05, -0.12, 0.04], feet: [[-0.16, 0.085, 0.09], [0.18, 0.115, -0.07]], toes: [-0.3, 0.8], hands, elbows: [[-1, -0.1, -0.5], [1, -0.3, 0]] });
  const haft = sub(hands[0], hands[1]);
  return [
    ...island(p),
    ...cove(p, -2.4, 0.75),
    ...lily([-0.2, -0.18], 0.08, 1.6, true),
    ...ripple(p, [-0.13, -0.24], 0.07),
    ...trunk(p.bark, [0.19, 0.045, -0.08], 0.17, 0.066, 2),
    ...root(p.bark, [[0.12, 0.09, -0.02], [0.05, 0.085, 0.06], [0.04, 0.07, 0.16], [0.1, 0.06, 0.25]], 0.022),
    ...root(shade(p.bark, 1.1), [[0.24, 0.09, -0.02], [0.25, 0.09, 0.07], [0.21, 0.075, 0.15], [0.23, 0.062, 0.2]], 0.02),
    ...root(shade(p.bark, 0.9), [[0.14, 0.09, -0.14], [0.05, 0.085, -0.17], [-0.02, 0.066, -0.23]], 0.02),
    ...log(p.bark, [-0.02, 0.092, 0.215], [-0.21, 0.09, 0.15], 0.03),
    ...step(p, -0.17, 0.08, 0.16, 0.018, 1.2),
    ...pebbles(p, [[0.13, 0.09], [0.0, -0.05], [0.07, -0.24], [-0.26, 0.02]]),
    ...reeds([-0.09, -0.21], 7, 0.24, 1),
    ...turf([[0.13, 0.04], [0.13, 0.18], [-0.03, 0.05], [0.24, 0.12], [0.1, -0.2]]),
    ...tufts([[0.05, 0.0], [0.16, 0.22], [-0.24, 0.07]]),
    ...plated(p, rig, { sign: 'spiral', tint: p.cloth }),
    ...mantle('#6d5a48', rig),
    ...cloak(p.cloth, p.deep, rig, 0.4, 0.4, [0.4, -0.2, -0.05], -0.2, 0.14),
    ...rig.torso(kit(p, ['pouch', 'knife', 'bag'])),
    ...rig.skull([
      ...hair(look.hair, 0.11),
      ...face(look),
      ...circlet(p),
      ...plaits(look.hair, p.pale, 0.2, 0.032),
      ...[-0.5, 0.5].flatMap((x) => [cord(p.bright, [x * 0.05, -0.02, 0.0625], [x * 0.09, -0.034, 0.05], 0.004, 0.004)]),
      ...plait(look.hair, [[0, 0.09, 0.0], [0, 0.085, -0.06], [0, 0.03, -0.1], [0.01, -0.06, -0.13], [0.02, -0.18, -0.15]], 0.036, p.pale, [0.55, 0.94], [0, 0, -1]),
    ]),
    ...shoulderCap(p, rig, 0, rootGuard(p), 0.6),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 5)),
    ...set(rootAxe(p), along(hands[0], hands[1], 0.25), facing(haft, [0.1, 0.3, 1])),
    ...fist(p.steel, rig.arms[0], haft),
    ...fist(p.steel, rig.arms[1], haft),
  ];
}
