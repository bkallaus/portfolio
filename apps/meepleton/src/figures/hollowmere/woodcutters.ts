import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { belt, bracer, clothArm, clothLeg, fist, kit, openHand, tunic, vest } from './body.ts';
import { beard, face, furCap, HAIRS, hair, kerchief, SKINS, whiskers } from './faces.ts';
import { add, facing, rigOf, unit } from './frame.ts';
import { bar, cord, fern, flow, glyph, knotRing, leafy, type Paint, paintOf, plait, sod, strand, wrapped } from './parts.ts';
import { cove, heronFeathers, island, lily, log, pebbles, reeds, ripple, root, step, trunk, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

export function sapling(p: Paint, tall: number, seed: number, greens?: readonly string[]): Piece[] {
  const stem = flow([[0, 0, 0], [0.012 * sin(seed), tall * 0.35, 0.01], [-0.01 * sin(seed), tall * 0.7, 0], [0.006, tall, 0.004]], 3);
  const crowns: [Vec, number][] = [[[0, tall * 1.02, 0], 0.062], [[0.05 * sin(seed), tall * 0.78, 0.05 * cos(seed)], 0.05], [[-0.052 * sin(seed + 0.6), tall * 0.62, -0.04 * cos(seed)], 0.044]];
  return [
    bead('#8a7350', [0, -0.012, 0], [0.082, 0.078, 0.082]),
    ...around(5, (a) => cord('#5e4c33', [sin(a) * 0.041, -0.036, cos(a) * 0.041], [sin(a + 0.5) * 0.022, 0.03, cos(a + 0.5) * 0.022], 0.005, 0.005, [sin(a), 0, cos(a)])),
    ring('#c2ab78', [0, 0.024, 0], [0.056, 0.056, 0.01], [PI / 2, 0, 0]),
    ...strand(p.bark, stem, [0.0105, 0.009, 0.0065, 0.004]),
    ...crowns.flatMap(([at, size], k) => [...(k ? strand(p.bark, [stem[4 + k], at], [0.006, 0.003]) : []), bead('#3f5a2a', at, [size * 1.2, size * 0.95, size * 1.2]), ...leafy(at, size, 46, seed * 3 + k, greens)]),
  ];
}

const AXE: Outline = [[-0.5, 0.22], [0, 0.24], [0.3, 0.5], [0.5, 0.42], [0.5, -0.3], [0.32, -0.5], [0, -0.2], [-0.5, -0.2]];

export function fellingAxe(p: Paint, low: number, high: number): Piece[] {
  const spine = flow([[0.012, low, 0], [0.018, low + 0.04, 0], [0, low + 0.14, 0], [0.007, (low + high) / 2, 0], [0, high, 0]], 4);
  return [
    ...strand(p.wood, spine, [0.0155, 0.0135, 0.0125, 0.0135]),
    ...wrapped(p.cloth, low + 0.13, low + 0.21, 0.0145, 7),
    ...metal(
      slab(p.steel, [0, high - 0.03, 0], [0.05, 0.062, 0.044]),
      plate(p.steel, AXE, [0.07, high - 0.034, 0.002], [0.13, 0.125, 0.026], undefined, 0.5),
      plate(p.steel, AXE.map(([x, y]) => [-x, y] as const), [0.07, high - 0.034, -0.002], [0.13, 0.125, 0.026], [0, PI, 0], 0.5),
      ...[1, -1].map((s) => plate(p.pale, [[-0.2, 0.5], [0.5, 0.42], [0.5, -0.36], [-0.1, -0.5], [0.15, 0]].map(([x, y]) => [x * s, y] as const), [0.122, high - 0.036, s * 0.0065], [0.034, 0.128, 0.012], [0, s > 0 ? 0 : PI, 0], 0.4)),
      gem(p.bronze, [0, high + 0.004, 0], [0.026, 0.022, 0.022]),
    ),
    ...[1, -1].flatMap((s) => glyph(2, p.rune, [0.066, high - 0.034, s * 0.022], 0.036, [0, s > 0 ? 0 : PI, 0])),
    ...knotRing(p.cream, [0.002, high - 0.09, 0], [0.0155, 0.0155], 0.03, 6, 0.0036),
  ];
}

export function saplingForester(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.brown, hair: HAIRS.black, eyes: '#7d9a4a', frown: 0.0, smile: true };
  const hands: [Vec, Vec] = [[-0.265, 0.545, 0.13], [0.205, 0.5, 0.235]];
  const rig = rigOf({ wide: 1.02, hips: [0.0, 0.445, -0.01], lean: [0.08, 0.1, 0.02], look: [0.05, 0.2, -0.03], feet: [[-0.12, 0.088, 0.07], [0.13, 0.115, -0.05]], toes: [-0.35, 0.6], hands, elbows: [[-1, -0.8, 0], [1, -0.7, -0.4]] });
  const boots = { leather: '#5a4434', cuff: '#a08c6a', trousers: '#4b4a3c', wrap: p.cloth };
  const green = mix(p.cloth, '#4f6a3c', 0.35);
  const back: Vec = [0, 0.16, -0.2];
  return [
    ...island(p),
    ...cove(p, -0.55, 0.65),
    ...lily([-0.13, 0.235], 0.075, 0.8, true),
    ...trunk(p.bark, [0.17, 0.045, -0.1], 0.17, 0.072, 1),
    ...root(p.bark, [[0.12, 0.08, -0.04], [0.09, 0.09, 0.05], [0.13, 0.07, 0.13], [0.21, 0.06, 0.18]], 0.022),
    ...root(shade(p.bark, 1.14), [[0.23, 0.08, -0.06], [0.26, 0.08, 0.02], [0.24, 0.062, 0.1]], 0.019),
    ...step(p, -0.12, 0.075, 0.18, 0.02, 0.7),
    ...fern([0.2, 0.066, 0.14], 0.12, 1, 6),
    ...fern([-0.22, 0.066, -0.08], 0.11, 2, 6),
    ...[[0.03, 0.2], [0.06, 0.18], [0.045, 0.225]].flatMap(([x, z], k) => [tube('#e8dcc4', [x, 0.06, z], [x, 0.1 + k * 0.008, z], [0.008, 0.0065]), tube('#b5532f', [x, 0.095 + k * 0.008, z], [x, 0.122 + k * 0.008, z], [0.023, 0.018, 0.004])]),
    ...pebbles(p, [[-0.25, 0.05], [0.02, -0.05], [0.0, -0.24]]),
    ...reeds([-0.13, -0.22], 9, 0.24, 2),
    ...turf([[0.05, 0.07], [0.1, 0.23], [-0.2, -0.14], [0.24, 0.0], [0.05, -0.2], [-0.03, 0.12]]),
    ...tufts([[0.25, -0.04], [-0.25, 0.0], [0.1, -0.24]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([
      ...tunic(p, green, p.cream, 0.13),
      ...vest('#5b4431', '#93805f', p.pale),
      ...belt(p, 0, 0.134, 0.88),
      ...kit(p, ['pouch', 'horn', 'knife', 'bag'], 0.142),
      ...[-1, 1].flatMap((s) => [bar(p.wood, [s * 0.09, -0.04, -0.135], [s * 0.1, 0.36, -0.15], 0.018, 0.018), ...strand(p.strap, flow([[s * 0.09, 0.27, -0.14], [s * 0.088, 0.31, -0.03], [s * 0.09, 0.24, 0.11], [s * 0.11, 0.1, 0.115], [s * 0.115, 0.03, -0.06]], 3), [0.011, 0.011])]),
      ...[0.0, 0.14, 0.33].map((y) => bar(shade(p.wood, 0.8), [-0.12, y, -0.143], [0.12, y, -0.143], 0.017, 0.017)),
      slab(shade(p.wood, 0.7), [0, 0.02, -0.2], [0.27, 0.018, 0.12]),
      ...[-0.13, 0.13].map((x) => bar(p.wood, [x, 0.02, -0.255], [x, 0.17, -0.255], 0.013, 0.013)),
      ...strand('#b8a06a', [[-0.13, 0.15, -0.255], [0, 0.135, -0.27], [0.13, 0.15, -0.255]], [0.008, 0.008]),
      ...set(sapling(p, 0.4, 1), add(back, [-0.075, -0.09, 0]), [-0.06, 0, 0.16]),
      ...set(sapling(p, 0.5, 2, ['#8f9a3e', '#a8a848', '#6f7f32', '#bdb45a']), add(back, [0.012, -0.09, -0.012]), [-0.1, 0, -0.02]),
      ...set(sapling(p, 0.37, 3), add(back, [0.085, -0.09, 0]), [-0.05, 0, -0.2]),
    ]),
    ...clothArm(green, p.cream, look.skin, rig, 0, 0.35),
    ...clothArm(green, p.cream, look.skin, rig, 1, 0.35),
    ...bracer(p, rig, 0),
    ...rig.skull([...hair(look.hair, 0.03, false), ...face(look), ...beard(look.hair, 0.1, 1.15), ...whiskers(look.hair, 0.02, 0.046), ...plait(look.hair, [[0, -0.07, 0.076], [0, -0.115, 0.104], [0, -0.16, 0.112]], 0.03, p.pale, [0.85]), ...furCap(p.deep, '#93805f'), ...heronFeathers([0.07, 0.05, -0.01], 0.12, [-0.2, 0, -0.5])], 1.03),
    ...set(fellingAxe(p, -0.475, 0.3), hands[0], [0, 0.4, 0]),
    ...fist(look.skin, rig.arms[0], [0, 1, 0]),
    ...set(sapling(p, 0.17, 4, ['#7fa04a', '#9ab85c', '#5f8038', '#b3cc74']), add(hands[1], [0.0, 0.062, 0.018]), [0.05, 0.3, -0.06], 0.95),
    ...openHand(look.skin, rig.arms[1], [0, 1, 0.1], 1.05, 1),
  ];
}

export function bogOakFeller(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.ruddy, hair: HAIRS.straw, soft: true, eyes: '#4a7fa0', frown: 0.004 };
  const swing = unit([-0.5, 0.72, -0.42]);
  const low: Vec = [0.045, 0.835, 0.115];
  const hands: [Vec, Vec] = [add(low, swing, 0.17), low];
  const rig = rigOf({ wide: 0.96, hips: [-0.01, 0.425, -0.05], lean: [-0.06, -0.12, 0.08], look: [0.2, 0.18, 0.05], feet: [[-0.165, 0.09, 0.02], [0.14, 0.09, -0.1]], toes: [-0.4, 0.6], hands, elbows: [[-1, 0.3, 0.1], [1, 0.1, 0.35]] });
  const boots = { leather: '#6a4a34', cuff: '#8d8a7a', trousers: '#5d5647', wrap: p.cream };
  return [
    ...island(p),
    ...cove(p, 2.3, 0.7),
    ...lily([0.2, -0.17], 0.07, 0.3, true),
    ...ripple(p, [0.13, -0.23], 0.06),
    ...trunk(p.bark, [0.1, 0.05, 0.15], 0.2, 0.11, 3),
    ...root(p.bark, [[0.17, 0.09, 0.19], [0.23, 0.08, 0.17], [0.27, 0.062, 0.11]], 0.022),
    ...root(shade(p.bark, 1.1), [[0.02, 0.09, 0.19], [-0.05, 0.078, 0.23], [-0.13, 0.062, 0.23]], 0.022),
    ...root(shade(p.bark, 0.9), [[0.04, 0.09, 0.1], [-0.02, 0.078, 0.08], [-0.05, 0.062, 0.02]], 0.018),
    ...log(shade(p.bark, 1.2), [0.09, 0.16, 0.155], [0.1, 0.34, 0.15], 0.045),
    ...log(p.bark, [-0.22, 0.095, 0.09], [-0.08, 0.095, 0.21], 0.032),
    ...log(shade(p.bark, 0.85), [0.19, 0.092, -0.01], [0.25, 0.092, 0.1], 0.029),
    ...around(9, (a, k) => gem(k % 2 ? '#cda976' : '#e0c391', [0.09 + sin(a * 1.7) * (0.13 + (k % 3) * 0.03), 0.076, 0.12 + cos(a * 1.7) * (0.11 + (k % 2) * 0.03)], [0.034, 0.008, 0.017], [0.2 * k, k * 1.4, 0.2])).filter((piece) => Math.hypot(piece.at[0], piece.at[2]) < 0.27),
    ...pebbles(p, [[-0.24, -0.05], [0.02, -0.18], [-0.02, -0.02]]),
    ...reeds([-0.17, -0.17], 12, 0.3, 4),
    ...sod([0.19, 0.12, 0.13], 0.03, 2, 8, [0, 0, -0.6]),
    ...turf([[-0.24, 0.02], [0.05, -0.05], [-0.05, -0.23], [0.22, -0.07]]),
    ...tufts([[-0.03, 0.15], [-0.25, -0.02], [0.06, -0.24], [0.25, 0.05]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.cloth, p.cream, 0.13), ...vest('#5f4a38', '#a08f74', p.pale), ...belt(p, 0, 0.134, 0.9, 'tower'), ...kit(p, ['bag', 'pouch', 'knife', 'horn'], 0.142), ...coilOfRope([0.0, 0.03, -0.15])]),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 1, 1),
    ...bracer(p, rig, 0),
    ...bracer(p, rig, 1),
    ...rig.skull([...hair(look.hair, 0.1, false), ...face(look), ...plait(look.hair, [[0.05, -0.02, -0.03], [0.082, -0.08, 0.035], [0.098, -0.15, 0.115], [0.09, -0.24, 0.162], [0.085, -0.32, 0.18]], 0.04, p.pale, [0.35, 0.93]), ...kerchief('#a4543a', p.cream)]),
    ...set(fellingAxe(p, -0.24, 0.42), along(hands[0], hands[1], 0.35), facing(swing, [0.75, 0.1, 0.66])),
    ...fist(look.skin, rig.arms[0], swing),
    ...fist(look.skin, rig.arms[1], swing),
  ];
}

const coilOfRope = (at: Vec): Piece[] => set([0, 1, 2, 3].map((n) => ring(shade('#b8a06a', 0.8 + (n % 3) * 0.13), [sin(n * 2) * 0.005, 0, n * 0.012 - 0.02], [0.13 + (n % 2) * 0.014, 0.15, 0.018], [0, 0, n])), at);
