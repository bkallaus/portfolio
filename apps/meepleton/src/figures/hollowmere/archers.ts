import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { drum, type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { along, around, blade, metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { belt, bracer, clothArm, clothLeg, cloak, cuirass, fist, kit, mantle, plateArm, reedCloak, shoulderCap, skirt, spread, tabard, tunic } from './body.ts';
import { bangs, beard, face, HAIRS, hair, hood, lock, plaits, reedHat, SKINS, whiskers } from './faces.ts';
import { add, facing, rigOf, unit } from './frame.ts';
import { cord, flow, glyph, knotRing, type Paint, paintOf, spiral, stoneGuard, strand, wrapped } from './parts.ts';
import { cove, heronFeathers, island, lily, pebbles, reeds, ripple, root, step, tufts, turf } from './shore.ts';

const { PI } = Math;

const STRAW = '#bfa564';

function longbow(p: Paint, tall: number, draw: number): Piece[] {
  const tips: Vec[] = [1, -1].map((s) => [0, (s * tall) / 2, -0.085 - draw * 0.24]);
  const limb = (s: number) => flow([[0, s * 0.045, 0.004], [0, s * tall * 0.24, 0.004 - draw * 0.05], [0, s * tall * 0.41, -0.05 - draw * 0.14], tips[s > 0 ? 0 : 1], [0, s * tall * 0.535, -0.066 - draw * 0.24]], 4);
  const nock: Vec = [0, 0.01, -0.085 - draw];
  return [
    ...[1, -1].flatMap((s) => [
      ...strand(p.wood, limb(s), [0.0155, 0.014, 0.011, 0.006]),
      ...strand(shade(p.wood, 0.6), limb(s).map((v) => add(v, [0, 0, 0.0085])), [0.007, 0.0085, 0.007, 0.003]),
      ...[4, 7, 10].map((k) => {
        const at = limb(s)[k];
        return set([ring(k % 2 ? p.pale : p.cloth, [0, 0, 0], [0.037 - k * 0.001, 0.037 - k * 0.001, 0.02], [PI / 2, 0, 0])], at, [s * -0.2, 0, 0])[0];
      }),
      cord('#e7dfc6', tips[s > 0 ? 0 : 1], nock, 0.0036, 0.0036, [1, 0, 0]),
      ...metal(drum(p.pale, tips[s > 0 ? 0 : 1], [0.02, 0.018, 0.02])),
    ]),
    tube(p.strap, [0, -0.055, 0.002], [0, 0.055, 0.002], [0.016, 0.0185, 0.016]),
    ...wrapped(p.leather, -0.05, 0.05, 0.0165, 7),
    ...glyph(2, p.rune, [0.0145, tall * 0.2, 0.002], 0.03, [0, PI / 2, 0]),
    ...glyph(5, p.rune, [-0.0145, tall * 0.2, 0.002], 0.03, [0, -PI / 2, 0]),
  ];
}

const arrow = (p: Paint, from: Vec, way: Vec, long = 0.42): Piece[] => {
  const tip = add(from, unit(way), long);
  const turn = facing(way, [0, 1, 0]);
  return [
    tube('#c6a878', from, tip, [0.0046, 0.0046]),
    ...metal(...set([blade(p.pale, [0, 0.022, 0], [0.026, 0.06, 0.009], undefined, 0.3)], tip, turn)),
    ...set(around(3, (a, k) => lock(k ? '#7f929f' : '#e6ebe8', [Math.sin(a) * 0.004, 0.01, Math.cos(a) * 0.004], [Math.sin(a) * 0.013, 0.085, Math.cos(a) * 0.013], 0.022, [Math.cos(a), 0, -Math.sin(a)], 0.2)), from, turn),
  ];
};

function quiver(p: Paint, count = 7): Piece[] {
  return [
    tube(p.leather, [0, -0.17, 0], [0, 0.12, 0], [0.03, 0.042, 0.045, 0.048]),
    ...metal(...[-0.14, 0.1].map((y) => ring(p.steel, [0, y, 0], [y > 0 ? 0.106 : 0.088, y > 0 ? 0.106 : 0.088, 0.018], [PI / 2, 0, 0]))),
    ...knotRing(p.cream, [0, 0.055, 0], [0.047, 0.047], 0.024, 9, 0.0046),
    ...spiral(p.pale, [0, -0.04, -0.045], 0.05, [0, PI, 0], 1, 0.13),
    drum('#1c1613', [0, 0.118, 0], [0.084, 0.006, 0.084]),
    ...Array.from({ length: count }, (_, k) => {
      const a = k * 2.4;
      const foot: Vec = [Math.sin(a) * 0.022, 0.09, Math.cos(a) * 0.022];
      const top: Vec = [Math.sin(a) * 0.034, 0.21 + (k % 3) * 0.018, Math.cos(a) * 0.034];
      return [tube('#c6a878', foot, top, [0.004, 0.004]), ...around(3, (b, n) => lock(n ? '#7f929f' : '#e6ebe8', along(foot, top, 0.98), add(along(foot, top, 0.5), [Math.sin(b + k) * 0.014, 0, Math.cos(b + k) * 0.014]), 0.021, [Math.cos(b + k), 0, -Math.sin(b + k)], 0.2))];
    }).flat(),
  ];
}

export function reedCloakArcher(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.tan, hair: HAIRS.ash, eyes: '#4c8f8a', frown: 0.006 };
  const nock: Vec = [-0.075, 0.755, 0.155];
  const way = unit([0.46, 0.46, 0.62]);
  const hands: [Vec, Vec] = [nock, add(nock, way, 0.335)];
  const rig = rigOf({ hips: [-0.01, 0.44, -0.02], lean: [-0.12, -0.42, 0.03], look: [-0.22, 0.34, 0.06], feet: [[-0.17, 0.095, -0.05], [0.14, 0.16, 0.08]], toes: [-0.95, 0.4], hands, elbows: [[-1, 0.15, -0.1], [0.4, -1, 0]] });
  const boots = { leather: p.leather, cuff: '#8d7f6b', trousers: '#5a5344', wrap: p.cream };
  return [
    ...island(p),
    ...cove(p, -0.2, 0.75),
    ...ripple(p, [-0.05, 0.25], 0.08),
    ...lily([-0.14, 0.235], 0.075, 1.1, true),
    ...lily([0.03, 0.262], 0.055, 2.4),
    ...step(p, 0.14, 0.085, 0.23, 0.098, 2.4),
    ...step(p, 0.19, 0.0, 0.2, 0.05, 1.1),
    ...step(p, -0.17, -0.055, 0.2, 0.03, 0.5),
    ...pebbles(p, [[-0.03, 0.09], [-0.22, 0.1], [0.05, -0.12], [0.2, -0.16], [-0.09, -0.21]]),
    ...reeds([0.21, -0.14], 13, 0.33, 3),
    ...reeds([-0.25, 0.04], 7, 0.18, 1),
    ...reeds([-0.02, -0.24], 8, 0.24, 5),
    ...turf([[0.02, 0.02], [0.24, 0.12], [-0.08, -0.13], [0.12, -0.2]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...spread(rig, [...skirt(p.cloth, 0, -0.15, 0.112, 0.155, 17, 0.86, p.cream), ...tabard(p, 0.2, 0.09, [-0.2, 0, 0], 'spiral', p.deep, 0.128)]),
    ...rig.torso([...cuirass(p), ...belt(p, 0, 0.122, 0.86, 'tower'), ...kit(p, ['pouch', 'knife', 'net', 'bag']), ...strand(p.strap, flow([[-0.13, 0.27, 0.05], [-0.04, 0.2, 0.135], [0.07, 0.11, 0.13], [0.125, 0.02, 0.05]], 3), [0.012, 0.012])]),
    ...reedCloak(rig, 0.3),
    ...rig.torso(set(quiver(p), [-0.06, 0.22, -0.16], [0.18, 0, 0.32])),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 0, 0),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 1, 0),
    ...bracer(p, rig, 1),
    ...bracer(p, rig, 0),
    ...rig.skull([...hood(p.cloth, p.cream), ...bangs(look.hair), ...face(look), ...beard(look.hair, 0.09, 1), ...whiskers(look.hair, 0.04), ...heronFeathers([0.066, 0.03, -0.02], 0.13, [-0.4, 0, -0.5])], 1.02),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 1), 0.3),
    ...fist(look.skin, rig.arms[0], [0.1, 1, -0.4]),
    ...fist(p.leather, rig.arms[1], [-0.35, 0.86, -0.4]),
    ...set(longbow(p, 0.86, 0.25), hands[1], facing([-0.36, 0.84, -0.36], way)),
    ...arrow(p, add(nock, way, 0), way, 0.42),
  ];
}

export function marshWatcher(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.deep, hair: HAIRS.black, soft: true, eyes: '#8a6a34', frown: 0.002 };
  const hands: [Vec, Vec] = [[-0.165, 0.825, -0.045], [0.245, 0.53, 0.2]];
  const rig = rigOf({ wide: 0.93, hips: [0.015, 0.44, 0], lean: [0.03, 0.18, 0.06], look: [0.05, 0.3, -0.02], feet: [[-0.11, 0.085, 0.09], [0.15, 0.105, -0.06]], toes: [-0.2, 0.75], hands, elbows: [[-1, 0.55, 0.35], [1, -0.8, -0.2]] });
  const boots = { leather: '#584232', cuff: '#a39a86', trousers: shade(p.deep, 0.9), wrap: p.leather };
  const stave: Vec = [0.16, 1, 0.05];
  return [
    ...island(p),
    ...cove(p, 0.75, 0.85),
    ...ripple(p, [0.2, 0.18], 0.1),
    ...lily([0.12, 0.225], 0.085, 0.2, true),
    ...lily([0.245, 0.09], 0.06, 1.9),
    ...root(p.bark, [[0.23, 0.06, -0.17], [0.19, 0.095, -0.09], [0.12, 0.09, 0.0], [0.05, 0.07, 0.08]], 0.028),
    ...root(shade(p.bark, 1.15), [[0.24, 0.06, -0.12], [0.24, 0.09, -0.04], [0.21, 0.08, 0.05]], 0.022),
    ...root(shade(p.bark, 0.85), [[0.2, 0.06, -0.2], [0.09, 0.09, -0.14], [-0.02, 0.07, -0.14]], 0.022),
    ...step(p, 0.14, -0.06, 0.19, 0.04, 1.7),
    ...step(p, -0.11, 0.095, 0.19, 0.018, 0.4),
    ...pebbles(p, [[-0.23, 0.0], [-0.02, 0.2], [-0.16, -0.14], [0.02, -0.03]]),
    ...reeds([-0.19, -0.16], 12, 0.3, 2),
    ...reeds([0.09, -0.24], 7, 0.22, 4),
    ...turf([[-0.24, 0.07], [0.0, 0.0], [-0.09, -0.08], [0.02, -0.21], [-0.12, 0.22]]),
    ...tufts([[-0.02, 0.09], [-0.22, -0.04], [-0.05, 0.24]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.bright, p.cream, 0.15), ...belt(p, 0, 0.118, 0.86, 'ring'), ...kit(p, ['pouch', 'horn', 'bag', 'knife'], 0.128), ...strand(p.strap, flow([[-0.12, 0.27, 0.05], [-0.04, 0.2, 0.122], [0.07, 0.11, 0.115], [0.115, 0.02, 0.05]], 3), [0.012, 0.012])]),
    ...cloak(p.cloth, p.deep, rig, 0.44, 0.38, [0.24, 0.18, 0], 0.14),
    ...mantle('#8d9a86', rig, 0.94),
    ...rig.torso(set(quiver(p), [-0.085, 0.24, -0.15], [0.16, 0, 0.3])),
    ...clothArm(p.bright, p.cream, look.skin, rig, 0, 0.35),
    ...plateArm(p, rig, 1),
    ...bracer(p, rig, 0),
    ...rig.skull([...hair(look.hair, 0.1, false), ...face(look), ...plaits(look.hair, p.pale, 0.15, 0.03), ...reedHat(STRAW, p.cloth), ...heronFeathers([0.082, 0.07, 0.03], 0.15, [-0.3, 0, -0.75])], 1.0),
    ...shoulderCap(p, rig, 1, stoneGuard(p, 3), 0.4),
    ...arrow(p, add(hands[0], [0.012, 0.05, -0.012]), [0.28, -1, -0.18], 0.22),
    ...fist(look.skin, rig.arms[0], [-0.28, 1, 0.18]),
    ...set(longbow(p, 0.94, 0), hands[1], facing(stave, [0.7, 0, 0.7])),
    ...fist(p.steel, rig.arms[1], stave),
  ];
}
