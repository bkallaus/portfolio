import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, gem, pair, type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { plate, tube } from '../parts.ts';
import { apron, belt, bracer, clothArm, clothLeg, fist, kit, openHand, tunic, vest } from './body.ts';
import { beard, face, HAIRS, hair, kerchief, plaits, reedHat, SKINS, whiskers } from './faces.ts';
import { add, facing, rigOf } from './frame.ts';
import { cord, flow, net, type Paint, paintOf, plait, strand, wrapped } from './parts.ts';
import { blossom, lily, pebbles, pool, reeds, ripple, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;
const WICKER = '#a88a55';

function eel(path: readonly Vec[], thick = 0.013, color = '#46523c'): Piece[] {
  const spine = flow(path, 3);
  const [head, neck] = [spine[0], spine[1]];
  const turn = facing([head[0] - neck[0], head[1] - neck[1], head[2] - neck[2]], [0, 0.3, 1]);
  return [
    ...strand(color, spine, [thick, thick * 1.12, thick, thick * 0.7, thick * 0.12]),
    ...strand('#8f9a72', spine.map((v) => add(v, [0, 0, thick * 0.35])).slice(0, -2), [thick * 0.66, thick * 0.74, thick * 0.4]),
    ...set([bead(color, [0, thick * 0.4, 0], [thick * 2.2, thick * 3.2, thick * 1.9]), ...pair(bead('#e2c65a', [thick * 0.8, thick * 0.7, thick * 0.55], [thick * 0.6, thick * 0.6, thick * 0.6]))], head, turn),
  ];
}

function eelTrap(p: Paint): Piece[] {
  const at = (y: number) => 0.07 + 0.022 * sin(((y + 0.2) / 0.4) * PI) - (y > 0.12 ? (y - 0.12) * 0.42 : 0);
  return [
    tube('#2c241a', [0, -0.19, 0], [0, 0.18, 0], [0.056, 0.074, 0.078, 0.066, 0.034]),
    ...Array.from({ length: 14 }, (_, k) => {
      const y = -0.195 + k * 0.03;
      return ring(shade(WICKER, 0.84 + (k % 3) * 0.13), [0, y, 0], [at(y) * 2.24, at(y) * 2.24, 0.015], [PI / 2 + (k % 2 ? 0.05 : -0.05), 0, 0]);
    }),
    ...around(15, (a, k) => Array.from({ length: 6 }, (_, n) => {
      const [low, high] = [-0.2 + n * 0.067, -0.2 + (n + 1) * 0.067];
      return cord(shade(WICKER, k % 2 ? 0.72 : 0.94), [sin(a) * at(low), low, cos(a) * at(low)], [sin(a) * at(high), high, cos(a) * at(high)], 0.0085, 0.008, [sin(a), 0, cos(a)]);
    })).flat(),
    ring(p.leather, [0, -0.2, 0], [0.162, 0.162, 0.018], [PI / 2, 0, 0]),
    ...metal(ring(p.steel, [0, 0.206, 0], [0.07, 0.07, 0.014], [PI / 2, 0, 0])),
  ];
}

export function eelTrapper(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.ruddy, hair: HAIRS.ash, eyes: '#4a7f86', frown: 0.0, old: true, smile: true };
  const hands: [Vec, Vec] = [[-0.255, 0.6, 0.12], [0.215, 0.475, 0.16]];
  const rig = rigOf({ wide: 1.03, hips: [0.0, 0.425, 0], lean: [0.04, 0.1, 0.03], look: [0.03, 0.12, -0.05], feet: [[-0.13, 0.07, 0.06], [0.13, 0.07, -0.03]], toes: [-0.35, 0.5], hands, elbows: [[-1, -0.8, 0], [1, 0, -0.7]] });
  const waders = { leather: '#51483a', cuff: '#51483a', trousers: '#5b5140' };
  const hang = (x: number, drop: number, wave: number): Vec[] => [[x, 0.24, 0.0], [x + 0.012 * wave, 0.24 - drop * 0.3, 0.012], [x - 0.014 * wave, 0.24 - drop * 0.6, 0.004], [x + 0.012 * wave, 0.24 - drop * 0.85, 0.01], [x + 0.03 * wave, 0.24 - drop, 0.006]];
  return [
    ...pool(p),
    ...[[-0.13, 0.07, 0.13], [0.13, -0.02, 0.13], [0.02, 0.22, 0.07], [-0.18, -0.17, 0.08]].flatMap(([x, z, r]) => ripple(p, [x, z], r)),
    ...lily([0.19, 0.17], 0.095, 0.4, true, 0.079),
    ...lily([0.09, 0.245], 0.07, 2.2, false, 0.079),
    ...lily([-0.05, 0.26], 0.06, 1.2, true, 0.079),
    ...lily([-0.245, -0.02], 0.07, 3, false, 0.079),
    ...eel([[0.0, 0.088, 0.17], [-0.05, 0.079, 0.17], [-0.09, 0.08, 0.2], [-0.15, 0.078, 0.18], [-0.2, 0.074, 0.15]], 0.0115),
    ...step(p, 0.2, -0.14, 0.17, 0.05, 1.4),
    ...step(p, -0.05, -0.2, 0.14, 0.03, 0.4),
    ...pebbles(p, [[0.26, 0.02], [0.1, -0.24], [-0.26, 0.1], [0.27, 0.08]], 0.05),
    ...reeds([-0.19, -0.17], 14, 0.33, 2),
    ...reeds([0.24, -0.09], 6, 0.2, 4),
    ...turf([[0.18, -0.2], [0.02, -0.25]], 0.04),
    ...clothLeg(p, rig, 0, waders),
    ...clothLeg(p, rig, 1, waders),
    ...rig.torso([...tunic(p, p.cloth, p.cream, 0.11), ...vest('#6d604a', '#a59a80', p.pale), ...belt(p, 0, 0.134, 0.9), ...kit(p, ['net', 'knife', 'pouch', 'net'], 0.142)]),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 1, 1),
    ...bracer(p, rig, 0),
    ...rig.skull([...hair(look.hair, 0.04, false), ...face(look), ...beard(look.hair, 0.12, 1.2), ...whiskers(look.hair, 0.05, 0.05), ...plait(look.hair, [[0, -0.07, 0.076], [0, -0.13, 0.108], [0, -0.19, 0.114]], 0.03, p.pale, [0.9]), ...set(reedHat('#b89a5c', p.cloth), [0, 0.006, -0.006], [-0.14, 0, 0.06])], 1.04),
    ...set(
      [
        tube(p.wood, [0, -0.52, 0], [0, 0.4, 0], [0.013, 0.012, 0.013]),
        ...wrapped(p.cloth, -0.07, 0.06, 0.0135, 10),
        tube(shade(p.wood, 0.8), [-0.115, 0.27, 0], [0.115, 0.27, 0], [0.0085, 0.0095, 0.0085]),
        ...metal(...strand(p.steel, flow([[0, 0.38, 0], [0.0, 0.46, 0], [0.05, 0.49, 0], [0.075, 0.44, 0], [0.05, 0.41, 0]], 3), [0.012, 0.0105, 0.004]), tube(p.pale, [0, 0.35, 0], [0, 0.4, 0], [0.017, 0.016])),
        ...[[-0.095, 0.2, 1], [-0.05, 0.25, -1], [0.05, 0.22, 1], [0.095, 0.17, -1]].flatMap(([x, drop, wave]) => [ring('#c2ab78', [x, 0.262, 0], [0.028, 0.044, 0.008], [0, PI / 2, 0]), ...eel(hang(x, drop, wave), 0.0115, x > 0 ? '#3f4a44' : '#4e573a')]),
      ],
      hands[0],
      [0, 0.12, 0.03],
    ),
    ...fist(look.skin, rig.arms[0], [0, 1, 0]),
    ...set(eelTrap(p), [0.235, 0.545, 0.065], facing([-0.16, 0.3, -0.9], [0, 1, 0.2])),
    ...eel([[0.285, 0.5, 0.31], [0.275, 0.535, 0.27], [0.25, 0.515, 0.21]], 0.0115),
    ...eel([[0.2, 0.42, 0.29], [0.215, 0.455, 0.28], [0.225, 0.485, 0.22]], 0.0105, '#3f4a44'),
    ...fist(look.skin, rig.arms[1], [0.9, 0.35, -0.1]),
  ];
}

function harvest(p: Paint): Piece[] {
  const flowers = around(6, (a, k) => blossom([sin(a) * 0.07, 0.045 + (k % 2) * 0.012, cos(a) * 0.055], 0.085, [cos(a) * 0.5, 0, -sin(a) * 0.5], k % 2 ? '#f2dfe2' : '#f4ecd2')).flat();
  return [
    { ...tube(shade(WICKER, 0.6), [0, 0, 0], [0, 0.05, 0], [0.09, 0.122, 0.128]), size: [1, 0.05, 0.8] },
    ...[0, 1, 2, 3].map((k) => ring(shade(WICKER, 0.86 + (k % 2) * 0.24), [0, 0.006 + k * 0.016, 0], [0.24 + k * 0.018, (0.24 + k * 0.018) * 0.8, 0.018], [PI / 2, 0, 0])),
    ...around(18, (a) => cord(shade(WICKER, 0.7), [sin(a) * 0.105, 0, cos(a) * 0.084], [sin(a) * 0.14, 0.06, cos(a) * 0.112], 0.01, 0.008, [sin(a), 0, cos(a)])),
    ...around(5, (a) => plate('#4f7a3c', around(12, (b): readonly [number, number] => [sin(b) * 0.5, cos(b) * 0.5]), [sin(a + 0.4) * 0.085, 0.05, cos(a + 0.4) * 0.065], [0.1, 0.1, 0.008], [-PI / 2 + cos(a) * 0.35, sin(a) * 0.3, 0], 0.4)),
    ...flowers,
    ...blossom([0, 0.075, 0], 0.11, [0.1, 0, 0]),
    ...strand(p.leather, flow([[-0.118, 0.05, 0], [-0.085, 0.15, 0], [0, 0.19, 0], [0.085, 0.15, 0], [0.118, 0.05, 0]], 3), [0.009, 0.009]),
  ];
}

export function lilyGatherer(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.fair, hair: HAIRS.chestnut, soft: true, eyes: '#3f7f6c', frown: -0.001, smile: true };
  const hands: [Vec, Vec] = [[-0.225, 0.73, 0.17], [0.225, 0.505, 0.215]];
  const rig = rigOf({ wide: 0.91, hips: [0.005, 0.43, -0.01], lean: [0.03, -0.1, -0.05], look: [-0.02, -0.2, 0.08], feet: [[-0.1, 0.07, 0.075], [0.12, 0.1, -0.035]], toes: [-0.25, 0.55], hands, elbows: [[-1, -1, 0], [1, -0.8, -0.2]] });
  const boots = { leather: '#6b4d36', cuff: '#a9a08a', trousers: shade(p.deep, 0.9), wrap: p.cream };
  const gown = mix(p.bright, '#8db7a0', 0.25);
  return [
    ...pool(p),
    ...[[-0.1, 0.08, 0.14], [0.05, 0.22, 0.08], [-0.2, -0.13, 0.08]].flatMap(([x, z, r]) => ripple(p, [x, z], r)),
    ...lily([-0.2, 0.15], 0.11, 0.5, true, 0.079),
    ...lily([-0.09, 0.225], 0.085, 2.4, false, 0.079),
    ...lily([0.05, 0.25], 0.075, 1.0, true, 0.079),
    ...lily([0.17, 0.2], 0.1, 3.1, false, 0.079),
    ...lily([-0.26, 0.02], 0.075, 4.2, true, 0.079),
    ...lily([0.255, 0.1], 0.08, 5, true, 0.079),
    ...lily([0.01, -0.25], 0.085, 0.4, true, 0.079),
    ...step(p, 0.125, -0.045, 0.21, 0.034, 1.7),
    ...step(p, 0.18, -0.17, 0.13, 0.026, 0.4),
    ...pebbles(p, [[0.27, -0.02], [-0.12, -0.24], [0.02, -0.13]], 0.05),
    ...reeds([-0.16, -0.18], 11, 0.28, 3),
    ...reeds([0.23, -0.14], 9, 0.24, 1),
    ...turf([[0.2, -0.09]], 0.04),
    ...tufts([[0.12, -0.19]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, gown, p.cream, 0.21), ...apron(p.cream, p.leather, p.bronze, 0.165, 0.13, p.cloth), ...belt(p, 0.012, 0.124, 0.92), ...kit(p, ['pouch', 'knife', 'bag', 'net'], 0.134)]),
    ...clothArm(gown, p.cream, look.skin, rig, 0, 1),
    ...clothArm(gown, p.cream, look.skin, rig, 1, 0.3),
    ...rig.skull([...hair(look.hair, 0.1, false), ...face(look), ...plaits(look.hair, p.pale, 0.17, 0.032), ...kerchief(p.cloth, p.cream), ...blossom([0.056, 0.052, 0.032], 0.07, [0.7, 0.4, -0.9], '#efc9d4')]),
    ...set([...strand('#6f8a45', flow([[0, -0.1, 0], [0.01, 0, 0], [0, 0.09, 0.0]], 3), [0.0055, 0.0065, 0.0065]), ...blossom([0, 0.092, 0], 0.15, [0.35, 0, 0])], hands[0], [0.1, 0, 0.12]),
    ...fist(look.skin, rig.arms[0], [-0.12, 1, 0.1]),
    ...set(harvest(p), [0.235, 0.525, 0.195], [0.06, 0.35, -0.03]),
    ...openHand(look.skin, rig.arms[1], [0, 1, 0.1], 1.05, 0.4),
    ...rig.torso(set([...metal(...strand(p.pale, flow([[0, 0, 0], [0.045, 0.03, 0], [0.065, 0.085, 0], [0.03, 0.13, 0], [-0.01, 0.14, 0]], 3), [0.009, 0.01, 0.0075, 0.002])), tube(p.wood, [-0.004, -0.075, 0], [0, 0.004, 0], [0.011, 0.012, 0.01])], [-0.128, -0.06, 0.045], [0, 0.9, 2.9])),
    ...net('#b3a272', (u, v) => [-0.02 + u * 0.09, 0.076 + 0.012 * sin(u * 7 + v * 5), -0.21 + v * 0.07], 5, 4, 0.0038),
    ...metal(gem(p.pale, rig.spot([0, 0.287, 0.095]), [0.022, 0.026, 0.014]), blade(p.pale, rig.spot([0, 0.262, 0.1]), [0.012, 0.03, 0.008], [PI, 0, 0], 0.3)),
  ];
}
