import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, blade, metal, set } from '../kit.ts';
import { glow, rock, tube } from '../parts.ts';
import { apron, belt, bracer, clothArm, clothLeg, fist, kit, tunic, vest } from './body.ts';
import { beard, face, HAIRS, hair, minerHelm, plaits, SKINS, whiskers } from './faces.ts';
import { add, facing, rigOf, sub, unit } from './frame.ts';
import { cord, flow, glyph, lantern, type Paint, paintOf, plait, sod, strand, wrapped } from './parts.ts';
import { ashlar, cove, island, lily, pebbles, reeds, ripple, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

function pickaxe(p: Paint, low: number, high: number): Piece[] {
  const horn = (s: number) => strand(p.steel, flow([[s * 0.016, high, 0], [s * 0.08, high + 0.004, 0], [s * 0.15, high - 0.028, 0]], 3), [0.0195, 0.0165, 0.0115]);
  return [
    tube(p.wood, [0, low, 0], [0, high + 0.035, 0], [0.0135, 0.0125, 0.0125, 0.0155]),
    ...wrapped(p.strap, low + 0.02, low + 0.12, 0.0145, 9),
    ...metal(
      tube(p.steel, [0, high - 0.034, 0], [0, high + 0.032, 0], [0.024, 0.029, 0.027]),
      ...horn(1),
      ...horn(-1),
      blade(p.pale, [0.182, high - 0.051, 0], [0.026, 0.096, 0.026], [0, 0, -PI / 2 - 0.52], 0.15),
      slab(p.pale, [-0.168, high - 0.04, 0], [0.056, 0.014, 0.05], [0, 0, 0.5]),
      ring(p.bronze, [0, high - 0.036, 0], [0.06, 0.06, 0.012], [PI / 2, 0, 0]),
    ),
    ...[1, -1].flatMap((s) => glyph(1, p.rune, [0, high, s * 0.0275], 0.036, [0, s > 0 ? 0 : PI, 0])),
  ];
}

const crystals = (p: Paint, at: Vec, size: number, seed: number): Piece[] =>
  glow(...around(6, (a, k) => {
    const long = size * (0.6 + 0.5 * Math.abs(sin(k * 1.9 + seed)));
    const way = unit([sin(a + seed) * 0.6 * (k ? 1 : 0), 1, cos(a + seed) * 0.6 * (k ? 1 : 0)]);
    return { ...blade(k % 2 ? p.rune : shade(p.rune, 0.7), add(at, way, long * 0.4), [size * 0.22, long, size * 0.22], facing(way, [0, 0, 1]), 0.7) };
  }));

const slates = (p: Paint, x: number, z: number, count: number, wide: number, seed: number): Piece[] =>
  Array.from({ length: count }, (_, k) => rock(shade(mix(p.stone, '#5b6a74', 0.55), 0.78 + ((k * 3 + seed) % 4) * 0.1), [x + sin(k * 2 + seed) * 0.01, 0.074 + k * 0.016, z + cos(k * 1.7) * 0.008], [wide * (1 - k * 0.03), 0.017, wide * 0.78], k * 0.9 + seed, 6));

function basket(p: Paint, load: readonly Piece[]): Piece[] {
  const wicker = '#a5834f';
  return [
    tube(shade(wicker, 0.6), [0, 0, 0], [0, 0.19, 0], [0.066, 0.078, 0.088, 0.094]),
    ...Array.from({ length: 9 }, (_, k) => ring(shade(wicker, k % 2 ? 1.12 : 0.84), [0, 0.01 + k * 0.021, 0], [0.154 + k * 0.0075, 0.154 + k * 0.0075, 0.022], [PI / 2 + (k % 2 ? 0.05 : -0.05), 0, 0])),
    ...around(14, (a) => cord(shade(wicker, 0.66), [sin(a) * 0.073, 0.0, cos(a) * 0.073], [sin(a) * 0.105, 0.195, cos(a) * 0.105], 0.009, 0.008, [sin(a), 0, cos(a)])),
    ring(p.leather, [0, 0.196, 0], [0.225, 0.225, 0.02], [PI / 2, 0, 0]),
    ...load,
  ];
}

export function slateQuarryman(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.fair, hair: HAIRS.chestnut, eyes: '#5a7d8a', frown: 0.004 };
  const rest = unit([-0.5, 0.62, -0.5]);
  const hands: [Vec, Vec] = [[-0.205, 0.61, 0.175], [0.285, 0.6, 0.17]];
  const rig = rigOf({ wide: 1.04, hips: [-0.01, 0.45, -0.02], lean: [0.05, 0.08, -0.03], look: [0.03, 0.18, 0.02], feet: [[-0.125, 0.088, 0.0], [0.13, 0.165, 0.075]], toes: [-0.5, 0.35], hands, elbows: [[-1, -0.7, -0.1], [1, -0.8, -0.2]] });
  const boots = { leather: '#4e3d30', cuff: '#8f8573', trousers: '#585c5e', wrap: p.leather };
  return [
    ...island(p),
    ...cove(p, -2.6, 0.65),
    ...slates(p, 0.135, 0.085, 6, 0.24, 1),
    ...slates(p, -0.2, 0.17, 3, 0.13, 4),
    ...ashlar(p, [0.15, 0.13, -0.17], [0.14, 0.13, 0.12], [0.05, 0.4, 0.03], 2),
    ...ashlar(p, [0.12, 0.225, -0.17], [0.1, 0.07, 0.09], [0, 0.1, -0.05], 4),
    ...glyph(4, p.rune, [0.176, 0.14, -0.106], 0.05, [0.05, 0.4, 0]),
    ...sod([0.17, 0.198, -0.19], 0.04, 3, 10),
    ...step(p, -0.125, -0.01, 0.19, 0.02, 0.7),
    ...metal(blade(p.steel, [0.02, 0.105, 0.235], [0.026, 0.08, 0.016], [PI, 0.4, 0.12], 0.3), slab(p.pale, [0.024, 0.147, 0.235], [0.034, 0.014, 0.024], [0, 0.4, 0.12])),
    ...pebbles(p, [[-0.02, 0.17], [0.06, 0.22], [-0.25, 0.03], [-0.02, -0.1], [0.25, 0.0], [-0.09, 0.24]], 0.04),
    ...lily([-0.13, -0.22], 0.07, 0.5, true),
    ...reeds([-0.23, -0.13], 9, 0.24, 2),
    ...turf([[0.02, 0.12], [-0.14, 0.24], [0.24, -0.09], [0.02, -0.18]]),
    ...tufts([[-0.24, 0.09], [0.03, -0.24], [0.27, 0.02]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.cloth, p.cream, 0.12), ...apron(mix(p.leather, '#3e4246', 0.4), p.strap, p.bronze, 0.2), ...belt(p, 0.012, 0.126, 0.92, 'tower'), ...kit(p, ['pouch', 'keys', 'bag', 'pouch'], 0.137)]),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 1, 1),
    ...bracer(p, rig, 0),
    ...bracer(p, rig, 1),
    ...rig.skull([...hair(look.hair, 0.02, false), ...face(look), ...beard(look.hair, 0.13, 1.2), ...whiskers(look.hair, 0.06), ...[-1, 1].flatMap((s) => plait(look.hair, [[s * 0.03, -0.068, 0.066], [s * 0.04, -0.12, 0.104], [s * 0.036, -0.18, 0.116]], 0.026, p.pale, [0.35, 0.93])), ...set(minerHelm(p), [0, 0.006, -0.008], [-0.16, 0, 0])], 1.05),
    ...set(pickaxe(p, -0.13, 0.42), hands[0], facing(rest, [0.2, 0.8, 0.5])),
    ...fist(look.skin, rig.arms[0], rest),
    ...set([tube(p.steel, [0, 0, 0], [0, 0.015, 0], [0.022, 0.022])], add(hands[1], [0, -0.03, 0.005]), [0, 0, 0]).map((piece) => ({ ...piece, metal: true })),
    ...metal(ring(p.steel, add(hands[1], [0, -0.022, 0]), [0.075, 0.075, 0.011], [0, 0.4, 0])),
    ...lantern(p, add(hands[1], [0, -0.072, 0]), 1.25),
    ...fist(look.skin, rig.arms[1], [1, 0, 0.1]),
  ];
}

export function deepVeinDigger(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.deep, hair: HAIRS.black, soft: true, eyes: '#8a6a34', frown: 0.004 };
  const hands: [Vec, Vec] = [[-0.035, 0.515, 0.25], [0.125, 0.565, 0.2]];
  const swing = sub(hands[0], hands[1]);
  const rig = rigOf({ wide: 0.94, hips: [0.045, 0.415, -0.07], lean: [0.26, -0.26, -0.02], look: [0.22, -0.22, 0.0], feet: [[-0.09, 0.09, -0.03], [0.185, 0.09, -0.06]], toes: [-0.35, 0.7], hands, elbows: [[-1, -0.2, -0.1], [1, 0, 0.1]] });
  const boots = { leather: '#5d4636', cuff: '#a39a86', trousers: shade(p.cream, 0.5), wrap: p.cloth };
  const load = [...[[-0.04, 0.2, 0.02], [0.04, 0.205, 0.03], [0, 0.215, -0.04], [0.045, 0.2, -0.04], [-0.05, 0.2, -0.04]].map(([x, y, z], k) => gem(shade(p.stone, 0.8 + (k % 3) * 0.14), [x, y, z], [0.085, 0.07, 0.08], [k, k * 1.4, 0.3])), ...crystals(p, [0.0, 0.215, 0.01], 0.1, 2)];
  return [
    ...island(p),
    ...cove(p, 0.75, 0.6),
    ...ripple(p, [0.19, 0.18], 0.07),
    ...lily([0.14, 0.22], 0.07, 0.3, true),
    rock(shade(p.stone, 0.78), [-0.165, 0.1, 0.14], [0.27, 0.09, 0.25], 0.6, 9),
    rock(shade(p.stone, 0.94), [-0.18, 0.16, 0.13], [0.22, 0.09, 0.21], 1.7, 8),
    rock(shade(p.stone, 1.06), [-0.19, 0.215, 0.12], [0.16, 0.05, 0.15], 2.9, 7),
    ...glow(...strand(p.rune, [[-0.2, 0.243, 0.17], [-0.17, 0.2, 0.232], [-0.13, 0.15, 0.255], [-0.1, 0.1, 0.262]], [0.006, 0.004]), ...strand(p.rune, [[-0.17, 0.2, 0.232], [-0.215, 0.16, 0.242], [-0.24, 0.11, 0.24]], [0.005, 0.003])),
    ...crystals(p, [-0.24, 0.235, 0.08], 0.11, 1),
    ...crystals(p, [-0.05, 0.08, 0.225], 0.085, 4),
    ...crystals(p, [0.23, 0.07, -0.1], 0.07, 3),
    ...pebbles(p, [[0.02, 0.2], [0.05, 0.1], [0.25, 0.02], [-0.02, -0.16], [-0.24, -0.05], [0.0, 0.26]], 0.044),
    ...step(p, 0.185, -0.06, 0.19, 0.022, 1.2),
    ...step(p, -0.09, -0.035, 0.17, 0.022, 0.2),
    ...reeds([-0.17, -0.18], 10, 0.24, 1),
    ...sod([-0.25, 0.13, 0.03], 0.04, 1, 10, [0, 0, 0.8]),
    ...turf([[0.1, 0.03], [0.06, -0.22], [0.22, -0.16], [-0.06, -0.22]]),
    ...tufts([[0.26, 0.06], [0.13, -0.24], [-0.25, -0.08]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.bright, p.cream, 0.12), ...vest('#4a3b30', '#7d735f', p.bronze), ...belt(p, 0, 0.132, 0.9), ...kit(p, ['pouch', 'bag', 'keys', 'knife'], 0.142), ...set(basket(p, load), [0, 0.05, -0.215], [-0.08, 0, 0], 1.05), ...[-1, 1].flatMap((s) => strand(p.strap, flow([[s * 0.09, 0.22, -0.13], [s * 0.088, 0.315, -0.03], [s * 0.092, 0.235, 0.115], [s * 0.12, 0.09, 0.11], [s * 0.12, 0.05, -0.08]], 3), [0.011, 0.011]))]),
    ...clothArm(p.bright, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.bright, p.cream, look.skin, rig, 1, 1),
    ...bracer(p, rig, 0),
    ...bracer(p, rig, 1),
    ...rig.skull([...hair(look.hair, 0.09, false), ...face(look), ...plaits(look.hair, p.pale, 0.12, 0.034, 0.06), ...set(minerHelm(p), [0, 0.008, -0.01], [-0.2, 0, 0])]),
    ...set(pickaxe(p, -0.13, 0.27), along(hands[0], hands[1], 0.7), facing(swing, [0.35, -0.1, 0.95])),
    ...fist(look.skin, rig.arms[0], swing),
    ...fist(look.skin, rig.arms[1], swing),
  ];
}
