import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, drum, gem, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { along, blade, metal, set } from '../kit.ts';
import { glow, plate, tube } from '../parts.ts';
import { apron, belt, bracer, clothArm, clothLeg, fist, kit, tunic, vest } from './body.ts';
import { beard, face, flatCap, HAIRS, hair, kerchief, plaits, SKINS, whiskers } from './faces.ts';
import { add, facing, rigOf } from './frame.ts';
import { bar, flow, glyph, knotRing, menhir, type Paint, paintOf, plait, pouch, spiral, strand, triskele, wrapped } from './parts.ts';
import { ashlar, cove, island, lily, pebbles, planks, reeds, ripple, step, tufts, turf } from './shore.ts';

const { PI, sin, cos } = Math;

function mallet(p: Paint): Piece[] {
  return [
    tube(p.wood, [0, -0.09, 0], [0, 0.16, 0], [0.0125, 0.0115, 0.014]),
    ...wrapped(p.strap, -0.07, 0.03, 0.013, 7),
    tube(shade(p.wood, 0.78), [-0.075, 0.185, 0], [0.075, 0.185, 0], [0.046, 0.05, 0.047, 0.05, 0.046]),
    ...metal(...[-0.05, 0.05].map((x) => ring(p.steel, [x, 0.185, 0], [0.112, 0.112, 0.016], [0, PI / 2, 0]))),
    ...[-1, 1].map((s) => drum(shade(p.wood, 1.2), [s * 0.0755, 0.185, 0], [0.078, 0.006, 0.078], 1, [0, 0, PI / 2])),
    ...spiral(p.iron, [0, 0.185, 0.051], 0.045, [0, 0, 0], 1, 0.12),
  ];
}

const chisel = (p: Paint): Piece[] => [tube(p.wood, [0, 0.01, 0], [0, 0.085, 0], [0.0105, 0.0125, 0.0125, 0.0105]), ...metal(ring(p.steel, [0, 0.086, 0], [0.032, 0.032, 0.01], [PI / 2, 0, 0]), tube(p.steel, [0, -0.07, 0], [0, 0.015, 0], [0.0085, 0.0075, 0.0095]), blade(p.pale, [0, -0.086, 0], [0.03, 0.05, 0.01], [PI, 0, 0], 0.7))];

const square = (p: Paint, at: Vec, turn: Vec): Piece[] => set([...metal(slab(p.pale, [0, 0, 0], [0.014, 0.13, 0.005]), slab(p.pale, [0.035, 0.058, 0], [0.076, 0.014, 0.005])), ...Array.from({ length: 6 }, (_, k) => slab(p.iron, [0.004, -0.05 + k * 0.018, 0.003], [0.005, 0.0022, 0.002]))], at, turn);

const chips = (p: Paint, spots: readonly (readonly [number, number])[]): Piece[] => spots.flatMap(([x, z], k) => [gem(shade(p.stone, 1.08 + (k % 3) * 0.08), [x, 0.076, z], [0.028, 0.014, 0.02], [0.2 * k, k * 1.3, 0.2]), gem(shade(p.stone, 1.2), [x + 0.02 * sin(k * 2), 0.074, z + 0.02 * cos(k * 2)], [0.013, 0.01, 0.012], [k, k, 0])]);

export function menhirMason(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.ruddy, hair: HAIRS.white, old: true, eyes: '#4a7fa0', frown: 0.002 };
  const bite: Vec = [0.135, 0.535, 0.2];
  const drive: Vec = [-0.82, 0.42, 0.38];
  const chiselHand = add(bite, drive, 0.115);
  const hands: [Vec, Vec] = [[-0.245, 0.755, 0.16], chiselHand];
  const rig = rigOf({ wide: 0.98, hips: [-0.05, 0.435, -0.05], lean: [0.1, 0.35, -0.04], look: [0.14, 0.42, -0.04], feet: [[-0.19, 0.09, -0.06], [0.03, 0.09, 0.03]], toes: [-0.4, 0.55], hands, elbows: [[-1, -0.7, -0.2], [0.6, -1, 0]] });
  const boots = { leather: '#5c4330', cuff: '#a59a84', trousers: '#4d5350', wrap: p.leather };
  const swing: Vec = [-0.35, 1, -0.1];
  return [
    ...island(p),
    ...cove(p, -2.3, 0.7),
    ...lily([-0.2, -0.16], 0.07, 1.4, true),
    ...menhir(p, [0.2, 0.06, 0.09], 0.62, 0.21, -0.55, 0, 0.02),
    ...triskele(shade(p.stone, 0.55), [0.166, 0.55, 0.162], 0.09, [0.02, -0.55, 0]),
    ...ashlar(p, [-0.12, 0.098, 0.2], [0.13, 0.07, 0.085], [0, 0.3, 0], 1),
    ...ashlar(p, [0.02, 0.092, 0.235], [0.1, 0.056, 0.075], [0.02, -0.25, 0], 2),
    ...ashlar(p, [-0.115, 0.16, 0.2], [0.11, 0.055, 0.075], [0, -0.14, 0.02], 3),
    ...step(p, -0.19, -0.06, 0.18, 0.024, 0.6),
    ...step(p, 0.03, 0.04, 0.17, 0.024, 1.9),
    ...chips(p, [[0.1, 0.17], [0.13, 0.23], [0.04, 0.15], [0.2, 0.2], [-0.02, 0.15], [0.09, 0.1]]),
    ...pebbles(p, [[0.24, -0.05], [-0.25, 0.08], [0.02, -0.12]]),
    ...reeds([0.1, -0.2], 12, 0.3, 3),
    ...turf([[0.14, -0.03], [-0.22, 0.05], [0.03, -0.22], [0.2, -0.13], [-0.09, -0.15]]),
    ...tufts([[0.25, 0.02], [-0.25, 0.02], [-0.02, -0.22]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, p.cloth, p.cream, 0.13), ...apron(p.leather, p.strap, p.pale), ...belt(p, 0.012, 0.126, 0.92), ...kit(p, ['pouch', 'pouch', 'keys', 'bag'], 0.136), ...square(p, [-0.118, -0.04, 0.07], [0, -0.9, 0.14])]),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 0, 1),
    ...clothArm(p.cloth, p.cream, look.skin, rig, 1, 1),
    ...bracer(p, rig, 1),
    ...rig.skull([...hair(look.hair, 0.0, false), ...face(look), ...beard(look.hair, 0.13, 1.1), ...whiskers(look.hair, 0.05), ...plait(look.hair, [[0, -0.07, 0.076], [0, -0.13, 0.108], [0, -0.21, 0.112]], 0.032, p.pale, [0.4, 0.92]), ...flatCap(p.deep, p.cream)], 1.04),
    ...set(mallet(p), hands[0], facing(swing, [0.5, 0, 1])),
    ...fist(look.skin, rig.arms[0], swing),
    ...set(chisel(p), chiselHand, facing(drive, [0, 0, 1])),
    ...fist(look.skin, rig.arms[1], drive),
    ...glow(gem(p.rune, bite, [0.02, 0.02, 0.02])),
  ];
}

function hull(p: Paint): Piece[] {
  const rib = (t: number, high: number): Vec[] => {
    const wide = 0.105 * sin(PI * (0.12 + t * 0.82)) ** 0.7;
    return [-1, -0.92, -0.6, 0, 0.6, 0.92, 1].map((s): Vec => [s * wide, high * Math.abs(s) ** 2.2 + (t > 0.7 ? (t - 0.7) * 0.22 : 0), -0.26 + t * 0.52]);
  };
  const stations = [0, 0.12, 0.26, 0.42, 0.58, 0.74, 0.88, 1].map((t) => rib(t, 0.1));
  const strakes = [0, 1, 2, 3, 4, 5].flatMap((lane) =>
    stations.slice(1).map((station, k) => {
      if (k > 3 && (lane === 0 || lane === 5)) return bar(shade(p.wood, 0.5), along(stations[k][lane], stations[k][lane + 1], 0.5), along(station[lane], station[lane + 1], 0.5), 0.008, 0.008, [0, 1, 0]);
      const a = along(stations[k][lane], stations[k][lane + 1], 0.5);
      const b = along(station[lane], station[lane + 1], 0.5);
      const out: Vec = [a[0], -0.06, 0];
      const wide = Math.hypot(station[lane + 1][0] - station[lane][0], station[lane + 1][1] - station[lane][1]) * 1.14;
      return bar(shade(p.wood, 0.76 + ((lane + k) % 3) * 0.1), a, b, wide, 0.011, out);
    }),
  );
  return [
    ...strakes,
    ...stations.slice(1, -1).flatMap((station) => strand(shade(p.wood, 1.16), flow(station.map((v): Vec => [v[0] * 0.94, v[1] + 0.009, v[2]]), 1), [0.0095, 0.0095])),
    ...strand(shade(p.wood, 0.6), [stations[0][3], stations[3][3], stations[6][3], stations[7][3]].map((v) => add(v, [0, -0.008, 0])), [0.012, 0.012]),
    ...strand(shade(p.wood, 0.7), flow([[0, 0.04, 0.25], [0, 0.12, 0.29], [0, 0.2, 0.275], [0, 0.225, 0.245]], 3), [0.019, 0.016, 0.012]),
    ...spiral(p.pale, [0.0, 0.215, 0.24], 0.05, [0, PI / 2, 0], 1, 0.22),
    ...[0, 6].flatMap((lane) => strand(shade(p.wood, 1.05), stations.map((station) => add(station[lane], [0, 0.006, 0])), [0.0095, 0.0095]).slice(0, lane ? 7 : 4)),
  ];
}

function adze(p: Paint): Piece[] {
  return [
    ...strand(p.wood, flow([[0, -0.13, 0], [0.008, 0, 0], [0, 0.14, 0], [-0.004, 0.235, 0]], 3), [0.0135, 0.012, 0.0135]),
    ...wrapped(p.cloth, -0.05, 0.045, 0.0155, 8),
    ...metal(slab(p.steel, [0, 0.235, 0], [0.042, 0.046, 0.044]), blade(p.steel, [0.052, 0.232, 0], [0.036, 0.07, 0.04], [0, 0, -PI / 2], 0.8), plate(p.pale, [[-0.5, 0.3], [0.2, 0.34], [0.5, -0.1], [0.42, -0.5], [0.1, 0], [-0.5, -0.1]], [0.1, 0.222, 0], [0.12, 0.09, 0.07], undefined, 0.1), bead(p.steel, [-0.036, 0.236, 0], [0.044, 0.036, 0.036])),
    ...glyph(4, p.rune, [0, 0.235, 0.0235], 0.03),
  ];
}

function oar(p: Paint): Piece[] {
  return [
    tube(p.wood, [0, -0.46, 0], [0, 0.42, 0], [0.013, 0.0125, 0.0135]),
    ...wrapped(p.leather, -0.06, 0.05, 0.0145, 8),
    plate(shade(p.wood, 1.08), [[-0.22, -0.5], [0.22, -0.5], [0.46, -0.1], [0.5, 0.26], [0.36, 0.46], [0, 0.5], [-0.36, 0.46], [-0.5, 0.26], [-0.46, -0.1]], [0, 0.5, 0], [0.105, 0.27, 0.017], undefined, 0.3),
    plate(p.cloth, [[-0.5, -0.4], [0.5, -0.4], [0.42, 0.3], [0, 0.5], [-0.42, 0.3]], [0, 0.575, 0.002], [0.098, 0.115, 0.019], undefined, 0.3),
    ...spiral(p.cream, [0, 0.565, 0.0165], 0.05, [0, 0, 0], 1, 0.12),
    ...spiral(p.cream, [0, 0.565, -0.013], 0.05, [0, PI, 0], 1, 0.12),
    ...knotRing(p.cream, [0, 0.33, 0], [0.0145, 0.0145], 0.03, 6, 0.0035),
    ...metal(ring(p.steel, [0, 0.355, 0], [0.036, 0.036, 0.014], [PI / 2, 0, 0]), tube(p.steel, [0, -0.475, 0], [0, -0.43, 0], [0.01, 0.0165, 0.015])),
  ];
}

const coil = (at: Vec, turn: Vec): Piece[] => set([0, 1, 2, 3, 4].map((n) => ring(shade('#b8a06a', 0.82 + (n % 3) * 0.12), [sin(n * 2) * 0.004, cos(n * 2) * 0.004, n * 0.0125 - 0.025], [0.2 + (n % 2) * 0.014, 0.24, 0.02], [0, sin(n) * 0.06, 0])), at, turn);

export function ferryWright(livery: Livery): Piece[] {
  const p = paintOf(livery);
  const look = { skin: SKINS.tan, hair: HAIRS.copper, soft: true, eyes: '#4d7a4a', frown: 0.0, smile: true };
  const hands: [Vec, Vec] = [[-0.215, 0.665, 0.13], [0.26, 0.56, 0.12]];
  const rig = rigOf({ wide: 0.92, hips: [0.03, 0.435, -0.05], lean: [0.02, -0.14, -0.05], look: [0.0, -0.1, 0.05], feet: [[-0.095, 0.178, 0.08], [0.14, 0.088, -0.07]], toes: [-0.3, 0.6], hands, elbows: [[-1, -1, 0], [1, -0.6, -0.3]], knees: [[-0.5, 0.2, 1], [0.3, 0, 1]] });
  const boots = { leather: '#4c3a2c', cuff: '#7c7a68', trousers: shade(p.cream, 0.62), wrap: p.deep };
  const lift: Vec = [-0.28, 1, -0.55];
  const denim = mix(p.cloth, p.cream, 0.12);
  return [
    ...island(p),
    ...cove(p, 1.1, 0.95),
    ...ripple(p, [0.22, 0.12], 0.08),
    ...lily([0.24, 0.02], 0.065, 0.6, true),
    ...lily([0.17, 0.21], 0.055, 2.1),
    ...set(hull(p), [-0.09, 0.115, 0.05], [0, -1.02, 0.0], 0.98),
    ...[[-0.2, 0.0], [0.04, 0.12]].flatMap(([x, z]) => [slab(shade(p.wood, 0.55), [x, 0.09, z], [0.04, 0.05, 0.17], [0, -1.02 + PI / 2, 0])]),
    ...planks(p, [0.15, -0.09], 0.5, 4, 0.19, 0.074),
    ...pebbles(p, [[0.02, 0.24], [-0.05, 0.25], [-0.21, -0.12], [0.02, -0.2]]),
    ...reeds([-0.12, -0.21], 13, 0.3, 1),
    ...reeds([0.23, -0.15], 6, 0.2, 3),
    ...turf([[-0.02, -0.1], [-0.23, -0.07], [0.05, -0.23], [0.06, 0.24]]),
    ...tufts([[-0.02, -0.17], [-0.25, -0.02], [0.1, -0.23]]),
    ...clothLeg(p, rig, 0, boots),
    ...clothLeg(p, rig, 1, boots),
    ...rig.torso([...tunic(p, denim, p.cream, 0.12), ...vest(p.leather, '#a89c82', p.pale), ...belt(p, 0, 0.128, 0.88, 'tower'), ...kit(p, ['bag', 'knife', 'pouch', 'net'], 0.136), ...coil([0.06, 0.2, 0.01], [0.1, 0.4, 0.72])]),
    ...clothArm(denim, p.cream, look.skin, rig, 0, 1),
    ...clothArm(denim, p.cream, look.skin, rig, 1, 0.3),
    ...rig.skull([...hair(look.hair, 0.09, false), ...face(look), ...plaits(look.hair, p.pale, 0.13, 0.032), ...kerchief(p.bright, p.cream)]),
    ...set(adze(p), hands[0], facing(lift, [1, 0, 0.6])),
    ...fist(look.skin, rig.arms[0], lift),
    ...set(oar(p), hands[1], [0, 0.1, -0.05]),
    ...fist(look.skin, rig.arms[1], [0.05, 1, 0]),
    ...bracer(p, rig, 0, p.strap),
    ...pouch(p.leather, p.pale, rig.spot([-0.11, -0.03, 0.07]), [-0.1, -1, 0], 0.9),
  ];
}
