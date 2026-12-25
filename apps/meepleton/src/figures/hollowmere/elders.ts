import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, gem, type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { around, feather, metal, set } from '../kit.ts';
import { glow, plate, tube } from '../parts.ts';
import { belt, clothArm, clothLeg, fist, flatTube, kit, mantle, openHand, skirt, spread, tunic } from './body.ts';
import { beard, circlet, face, HAIRS, hair, SKINS, whiskers } from './faces.ts';
import { add, facing, type Rig, rigOf } from './frame.ts';
import { cord, fern, flow, glyph, heron, knotLine, knotRing, lantern, menhir, type Paint, paintOf, plait, sod, spiral, strand, tower, wrapped } from './parts.ts';
import { ashlar, cove, heronFeathers, island, lily, pebbles, reeds, ripple, root, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

function pipe(p: Paint, bowl: Vec, mouth: Vec): Piece[] {
  const middle: Vec = [(bowl[0] + mouth[0]) / 2, Math.min(bowl[1], mouth[1]) + 0.008, (bowl[2] + mouth[2]) / 2 + 0.01];
  const puff = flow([add(bowl, [0, 0.05, 0]), add(bowl, [0.03, 0.11, 0.01]), add(bowl, [0, 0.17, 0.0]), add(bowl, [0.045, 0.235, -0.01]), add(bowl, [0.015, 0.3, 0.0]), add(bowl, [0.05, 0.36, 0])], 4);
  return [
    ...strand(p.strap, flow([bowl, middle, mouth], 3), [0.0075, 0.006, 0.005]),
    tube('#7a4a2c', add(bowl, [0, -0.02, 0]), add(bowl, [0, 0.032, 0]), [0.012, 0.021, 0.023, 0.019]),
    ...metal(ring(p.pale, add(bowl, [0, 0.03, 0]), [0.044, 0.044, 0.01], [PI / 2, 0, 0])),
    ...glow(bead('#c8642a', add(bowl, [0, 0.033, 0]), [0.026, 0.01, 0.026])),
    ...strand('#cfd8d6', puff, [0.004, 0.011, 0.015, 0.012, 0.004]),
    ...strand('#e2e8e5', puff.slice(3, 14).map((v, k) => add(v, [-0.022 * sin(k * 0.5), 0.01, 0.012])), [0.002, 0.008, 0.009, 0.002]),
  ];
}

function gnarledStaff(p: Paint, low: number, high: number): Piece[] {
  const steps = [0, 1, 2, 3, 4, 5, 6];
  const vine = (k: number) => root(shade(p.bark, 0.92 + k * 0.2), steps.map((n): Vec => [sin(n * 1.1 + k * PI) * 0.0075, low + ((high - low) * n) / 6, cos(n * 1.1 + k * PI) * 0.0075]), k ? 0.009 : 0.0125);
  return [...vine(0), ...vine(1), ...metal(tube(p.steel, [0, low - 0.02, 0], [0, low + 0.035, 0], [0.01, 0.018, 0.017])), ...wrapped(p.cloth, -0.05, 0.05, 0.017, 8)];
}

export function pipeElder(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.fair, hair: HAIRS.white, eyes: '#5b8f9c', old: true, frown: -0.003 };
  const hands: [Vec, Vec] = [[-0.225, 0.5, 0.17], [0.125, 0.505, 0.2]];
  const rig = rigOf({ wide: 0.95, hips: [0, 0.335, -0.075], lean: [0.12, 0.06, 0], look: [0.03, 0.16, 0.03], feet: [[-0.1, 0.075, 0.135], [0.11, 0.075, 0.165]], toes: [-0.3, 0.3], hands, elbows: [[-1, -0.7, -0.2], [1, -0.8, 0]] });
  const boots = { leather: '#5a4434', cuff: '#b7ab94', trousers: '#5f6260', wrap: p.cloth };
  const robe = p.cloth;
  return [
    ...island(p),
    ...cove(p, 1.35, 0.7),
    ...ripple(p, [0.235, 0.04], 0.08),
    ...lily([0.23, 0.11], 0.07, 0.6, true),
    ...ashlar(p, [0, 0.135, -0.1], [0.3, 0.15, 0.21], [0, 0.06, 0], 2),
    ...ashlar(p, [0.0, 0.244, -0.1], [0.27, 0.075, 0.19], [0.02, -0.05, 0], 4),
    ...knotLine(shade(p.stone, 0.55), [-0.12, 0.246, -0.003], [0.12, 0.246, -0.003], 0.035, 8, 0.0065),
    ...menhir(p, [0.02, 0.06, -0.225], 0.7, 0.24, 0.05, 3, 0.03),
    ...sod([-0.13, 0.285, -0.12], 0.045, 1, 12),
    ...sod([0.14, 0.21, -0.02], 0.035, 2, 9, [0.5, 0, -0.6]),
    ...fern([-0.19, 0.066, 0.0], 0.13, 1, 6),
    ...fern([0.19, 0.066, -0.13], 0.11, 3, 6),
    ...pebbles(p, [[-0.02, 0.23], [-0.2, 0.16], [0.03, 0.14], [0.2, 0.2]]),
    ...reeds([-0.22, -0.13], 10, 0.3, 1),
    ...turf([[0.0, 0.18], [-0.24, 0.07], [0.07, 0.25], [-0.1, 0.24]]),
    ...tufts([[-0.14, 0.05], [0.13, 0.05], [0.02, 0.27]], 0.07),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...blanket(p, rig),
    ...rig.torso([...tunic(p, robe, p.cream, 0.05), ...belt(p, 0.01, 0.12, 0.88), ...kit(p, ['pouch', 'keys'], 0.132)]),
    ...mantle('#a39a88', rig, 0.95),
    ...clothArm(robe, p.cream, look.skin, rig, 0, 0),
    ...clothArm(robe, p.cream, look.skin, rig, 1, 0),
    ...rig.skull(
      [
        ...hair(look.hair, 0.09),
        ...face(look),
        ...beard(look.hair, 0.27, 1.1),
        ...whiskers(look.hair, 0.09, 0.05),
        ...circlet(p),
        ...[-1, 0, 1].flatMap((s) => plait(look.hair, [[s * 0.028, -0.07, 0.07], [s * 0.045, -0.15, 0.125], [s * 0.05, -0.27, 0.15], [s * 0.052, -0.34 - (s ? 0 : 0.04), 0.17]], s ? 0.024 : 0.03, p.pale, [0.3, 0.62, 0.95])),
      ],
      1.04,
    ),
    ...set(
      [
        ...gnarledStaff(p, -0.41, 0.36),
        ...root(shade(p.bark, 1.05), [[0, 0.34, 0], [-0.03, 0.42, 0], [0.0, 0.5, 0], [0.06, 0.49, 0], [0.075, 0.43, 0], [0.045, 0.405, 0]], 0.015),
        ...glow(gem(p.rune, [0.02, 0.44, 0], [0.036, 0.058, 0.036])),
        ...sod([-0.005, 0.505, 0], 0.022, 2, 7),
        ...heronFeathers([-0.015, 0.33, 0.012], 0.1, [PI - 0.2, 0, 0.2]),
      ],
      hands[0],
      [0, 0.2, 0.04],
    ),
    ...fist(look.skin, rig.arms[0], [0, 1, 0]),
    ...pipe(p, add(hands[1], [0.03, 0.05, 0.035]), rig.skull([gem('#000000', [0.012, -0.034, 0.064], [1, 1, 1])], 1.04)[0].at),
    ...fist(look.skin, rig.arms[1], [0.2, 1, 0.3]),
  ];
}

function blanket(p: Paint, rig: Rig): Piece[] {
  const [left, right] = rig.legs;
  const knees: Vec = [(left.mid[0] + right.mid[0]) / 2, (left.mid[1] + right.mid[1]) / 2 + 0.066, (left.mid[2] + right.mid[2]) / 2 + 0.055];
  const square = [[-0.5, 0.5], [0.5, 0.5], [0.52, 0], [0.5, -0.5], [0, -0.52], [-0.5, -0.5], [-0.52, 0]] as const;
  const from: Vec = [knees[0], knees[1] + 0.012, rig.hips[2] + 0.06];
  const lap: Vec = [knees[0] - from[0], knees[1] - from[1], knees[2] - from[2]];
  return [
    plate(p.cream, square, [from[0], from[1] + lap[1] / 2, from[2] + lap[2] / 2], [0.31, 0.2, 0.016], facing([0, 0.02, -1], [0, 1, 0]), 0.6, 0.5),
    plate(p.bright, square, [from[0], from[1] + lap[1] / 2 + 0.006, from[2] + lap[2] / 2], [0.285, 0.2, 0.016], facing([0, 0.02, -1], [0, 1, 0]), 0.6, 0.5),
    ...set(
      [
        plate(p.cream, square, [0, -0.075, 0], [0.31, 0.19, 0.014], undefined, 0.6, 0.6),
        plate(p.bright, square, [0, -0.07, 0.005], [0.285, 0.17, 0.014], undefined, 0.6, 0.55),
        ...tower(p.cream, [0, -0.066, 0.0215], 0.072),
        ...[-1, 1].flatMap((s) => spiral(p.cream, [s * 0.09, -0.066, 0.0195], 0.055, [0, s * 0.2, 0], s, 0.12)),
        ...knotLine(p.cream, [-0.12, -0.128, 0.0165], [0.12, -0.128, 0.0165], 0.018, 9, 0.004),
        ...Array.from({ length: 21 }, (_, k) => feather(k % 2 ? p.cream : shade(p.cream, 0.8), [-0.14 + k * 0.014, -0.182, 0.0], [0.01, 0.036, 0.006], [PI, 0, 0.1 * sin(k)])),
      ],
      add(knees, [0, 0.0, 0.034]),
      [-0.08, 0, 0],
    ),
  ];
}

const shawl = (color: string, trim: string): Piece[] => [
  flatTube(shade(color, 0.7), [0, 0.13, 0], [0, 0.32, -0.006], [0.2, 0.196, 0.18, 0.132, 0.08], 0.74),
  ...around(26, (a, k) => tube(k % 2 ? color : shade(color, 0.84), [sin(a) * 0.202, 0.132, cos(a) * 0.15], [sin(a) * 0.082, 0.31, cos(a) * 0.064 - 0.006], [0.021, 0.0255, 0.024, 0.017, 0.009])),
  ...[0.168, 0.226].flatMap((y, k) => knotRing(trim, [0, y, -0.001], [0.218 - k * 0.03, 0.166 - k * 0.022], 0.026, 26 - k * 2, 0.005)),
  ...around(40, (a, k) => feather(k % 2 ? trim : shade(trim, 0.78), [sin(a) * 0.212, 0.112, cos(a) * 0.158], [0.011, 0.056, 0.007], [PI + cos(a) * 0.12, a, -sin(a) * 0.12])),
  ...metal(ring('#aeb8ba', [0, 0.262, 0.105], [0.05, 0.05, 0.012], [-0.5, 0, 0]), ...spiral('#dfe5e2', [0, 0.262, 0.109], 0.034, [-0.5, 0, 0], 1, 0.14)),
];

export function heronGrandmother(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.brown, hair: HAIRS.white, soft: true, old: true, eyes: '#6b8f5a', frown: -0.004, smile: true };
  const hands: [Vec, Vec] = [[-0.225, 0.555, 0.19], [0.19, 0.555, 0.2]];
  const rig = rigOf({ wide: 0.88, hips: [-0.035, 0.452, -0.015], lean: [0.2, 0.1, 0.02], look: [0.06, 0.24, -0.06], feet: [[-0.095, 0.075, 0.04], [0.04, 0.075, 0.05]], toes: [-0.2, 0.2], hands, elbows: [[-1, -0.9, -0.1], [1, -0.9, 0]] });
  const boots = { leather: '#5a4434', cuff: '#b7ab94', trousers: shade(p.cream, 0.6) };
  const gown = mix(p.cream, '#8f9a8c', 0.5);
  return [
    ...island(p),
    ...cove(p, 0.95, 0.95),
    ...ripple(p, [0.2, 0.15], 0.12),
    ...lily([0.1, 0.24], 0.075, 0.4, true),
    ...lily([0.265, 0.04], 0.06, 2, true),
    ...step(p, 0.205, 0.05, 0.12, 0.03, 0.8),
    ...root(p.bark, [[-0.28, 0.06, -0.08], [-0.2, 0.09, -0.12], [-0.08, 0.085, -0.17], [0.05, 0.07, -0.2], [0.13, 0.06, -0.24]], 0.026),
    ...root(shade(p.bark, 1.12), [[-0.27, 0.06, -0.03], [-0.21, 0.08, 0.03], [-0.2, 0.062, 0.12]], 0.018),
    ...pebbles(p, [[0.0, 0.24], [-0.22, 0.17], [0.13, -0.05], [-0.05, 0.27]]),
    ...reeds([0.19, -0.16], 14, 0.36, 2),
    ...reeds([-0.2, -0.18], 7, 0.22, 4),
    ...turf([[-0.1, 0.22], [0.1, -0.13], [-0.25, 0.06], [0.03, -0.25]]),
    ...tufts([[-0.24, 0.12], [0.08, -0.2], [-0.03, 0.22]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...spread(rig, [...skirt(gown, 0, -0.35, 0.112, 0.178, 24, 1, p.cloth), ...skirt(p.cloth, 0.004, -0.235, 0.12, 0.172, 19, 0.98, p.cream)]),
    ...rig.torso([...tunic(p, p.cloth, p.cream, 0), ...belt(p, 0.0, 0.126, 0.94), ...shawl(p.bright, p.cream), ...kit(p, ['pouch', 'keys', 'bag'], 0.138)]),
    ...clothArm(gown, p.cloth, look.skin, rig, 0, 0.12),
    ...clothArm(gown, p.cloth, look.skin, rig, 1, 0.12),
    ...rig.skull([
      ...hair(look.hair, 0.0),
      ...face(look),
      ...bun(look.hair, p),
      ...[-1, 1].flatMap((s) => plait(look.hair, [[s * 0.056, -0.004, 0.014], [s * 0.074, -0.05, -0.005], [s * 0.06, -0.04, -0.06], [s * 0.02, 0.02, -0.095]], 0.024, p.pale, [0.5])),
      ...metal(...[-1, 1].map((s) => gem(p.pale, [s * 0.066, -0.028, 0.0], [0.014, 0.026, 0.014]))),
    ]),
    ...set(
      [
        ...gnarledStaff(p, -0.46, 0.34),
        ...strand('#dfe3de', flow([[0, 0.33, 0], [0.0, 0.39, -0.022], [0.0, 0.45, -0.004], [0.004, 0.475, 0.032]], 3), [0.0165, 0.0135, 0.013, 0.018]),
        bead('#e8ebe6', [0.004, 0.482, 0.04], [0.036, 0.034, 0.052]),
        bead('#23303c', [0.004, 0.494, 0.03], [0.03, 0.014, 0.05]),
        tube(p.bronze, [0.004, 0.48, 0.06], [0.004, 0.468, 0.15], [0.0105, 0.008, 0.002]),
        ...glow(gem(p.rune, [0.0185, 0.486, 0.048], [0.008, 0.01, 0.01]), gem(p.rune, [-0.0105, 0.486, 0.048], [0.008, 0.01, 0.01])),
        ...knotRing(p.bronze, [0, 0.325, 0], [0.0195, 0.0195], 0.02, 6, 0.0045),
        cord(p.strap, [0.004, 0.47, 0.105], [0.004, 0.425, 0.107], 0.004, 0.004),
        ...lantern(p, [0.004, 0.41, 0.107], 0.92),
        ...heronFeathers([-0.018, 0.3, 0.0], 0.1, [PI, 0, 0.35]),
      ],
      hands[0],
      [0, 0.55, 0.05],
    ),
    ...fist(look.skin, rig.arms[0], [0, 1, 0]),
    ...openHand(look.skin, rig.arms[1], [0.1, 1, 0.2], 1, 0.5),
    ...strand('#6e8490', flow([add(hands[1], [-0.03, 0.022, 0]), add(hands[1], [0.01, 0.028, 0.012]), add(hands[1], [0.045, 0.022, 0.02])], 3), [0.004, 0.012, 0.009, 0.003]),
    ...heron(p, [0.215, 0.1, 0.035], -0.35, 1.06),
    ...glyph(4, p.rune, [0.205, 0.106, 0.112], 0.03, [-PI / 2, 0, 0]),
  ];
}

const bun = (color: string, p: Paint): Piece[] => [
  ...[0, 1, 2, 3, 4].map((k) => ring(k % 2 ? color : shade(color, 0.84), [0, 0.075 + k * 0.0075, -0.058 - k * 0.006], [0.084 - k * 0.013, 0.084 - k * 0.013, 0.022], [PI / 2 - 0.7, 0, k])),
  bead(shade(color, 0.9), [0, 0.085, -0.068], [0.056, 0.05, 0.05]),
  ...[-0.6, 0.6].map((a) => cord(p.bronze, [sin(a) * 0.07, 0.085 + cos(a) * 0.05, -0.06], [-sin(a) * 0.05, 0.085 - cos(a) * 0.036, -0.08], 0.006, 0.006)),
  ...metal(...[-0.6, 0.6].map((a) => gem(p.pale, [sin(a) * 0.074, 0.085 + cos(a) * 0.054, -0.059], [0.014, 0.014, 0.014]))),
];
