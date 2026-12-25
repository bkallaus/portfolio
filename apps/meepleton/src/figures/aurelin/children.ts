import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { ball, bead, drum, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { around, metal, set } from '../kit.ts';
import { type Outline, plate, star, tube } from '../parts.ts';
import { haft } from './arms.ts';
import { lioness } from './armour.ts';
import { apron, band, bodice, cord, forward, freckled, girdle, grasp, lathe, palm, pouch, skirt, sleeve, token, trouser } from './cloth.ts';
import { braid, cherub, hair } from './face.ts';
import { frameOf, held, lifted, plus } from './frame.ts';
import { cape } from './garb.ts';
import { block, flower, ruin, site, SOLE, STONE } from './ground.ts';
import { type Paint, paintOf } from './paint.ts';

const { cos, sin, PI } = Math;
const SMALL = 0.66;
const DISC: Outline = around(24, (a) => [sin(a) * 0.5, cos(a) * 0.5]);
const FIVE: Outline = around(10, (a, k) => [sin(a) * (k % 2 ? 0.23 : 0.5), cos(a) * (k % 2 ? 0.23 : 0.5)]);

function starkite(paint: Paint): Piece[] {
  const tail = (x: number, sway: number): Vec[] => [[x, -0.12, 0], [x + 0.04 * sway, -0.2, 0.02], [x - 0.03 * sway, -0.29, -0.01], [x + 0.05 * sway, -0.38, 0.03], [x + 0.01, -0.46, 0.0]];
  const patch = around(5, (a, k): Piece[] => {
    const at: Vec = [sin(a) * 0.1, cos(a) * 0.1, 0.007];
    return [plate(k % 2 ? paint.crimson : paint.cream, [[0, 0.5], [0.32, -0.2], [0, -0.5], [-0.32, -0.2]], at, [0.1, 0.16, 0.006], [0, 0, -a], 0.4)];
  });
  const bows = [tail(0.05, 1), tail(-0.05, -1)].flatMap((path, k) => [
    ...cord(paint.cream, path, 0.0035, 0.003, 4),
    ...path.slice(1).flatMap((at, n) => [-1, 1].map((s) => plate([paint.crimson, paint.cloth, paint.gold][(n + k) % 3], [[-0.5, 0.5], [0.5, 0.1], [0.5, -0.1], [-0.5, -0.5]], plus(at, [s * 0.022, 0, 0]), [0.042, 0.036, 0.006], [0, s > 0 ? PI : 0, 0.15], 0.6))),
  ]);
  return [plate(paint.cloth, FIVE, [0, 0, 0], [0.42, 0.42, 0.012], undefined, 0.5), ...patch.flat(), ...around(5, (a) => tube(paint.gold, [0, 0, 0.004], [sin(a) * 0.212, cos(a) * 0.212, 0.002], [0.0055, 0.0035])), ...star(paint.pale, [0, 0, 0.014], 0.09), ...bows];
}

export function kiterunner(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#b67a55';
  const grip: Vec = [-0.18, 0.95, 0.1];
  const kite: Vec = [-0.34, 1.52, -0.12];
  const frame = frameOf({ hips: [0, 0.44, 0.0], lean: [0.26, 0.1, 0.05], look: [-0.36, -0.22, 0.08], feet: [[-0.07, 0.16, -0.3], [0.06, 0.0, 0.09]], toes: [-0.1, 0.12], pitch: [1.15, 0], hands: [grip, [0.3, 0.64, -0.02]], elbows: [[-1, -0.6, 0.2], [0.7, -0.9, -0.6]], broad: 0.105, stride: 0.88, neck: 0.44 });
  const body = [
    ...trouser(frame, 0, { color: '#6d5c4a', boot: '#5a3c2a', wrap: paint.cream, thigh: 0.92 }),
    ...trouser(frame, 1, { color: '#6d5c4a', boot: '#5a3c2a', wrap: paint.cream, thigh: 0.92 }),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.09, 0.078], hem: [0.14, 0.132], from: [0, 0.012, 0], to: [0, -0.12, -0.02], count: 20, seed: 1, ragged: 0.08 }),
      ...bodice({ color: paint.cloth, wide: 0.92, collar: paint.cream }),
      ...girdle(paint, 0.012, [0.096, 0.082], paint.leather, 0.034),
      ...token(paint, [0, 0.2, 0.088], 0.05),
      ...pouch(paint.hide, [0.09, 0, 0.03], 1.2),
      ...set([ball('#c23b34', [0, 0, 0], [0.05, 0.048, 0.05]), tube('#5b3d24', [0, 0.02, 0], [0.004, 0.036, 0], [0.003, 0.002])], [0.098, 0.022, 0.05]),
    ]),
    ...frame.torso([-1, 1].flatMap((s) => band(paint.crimson, [[s * 0.02, 0.31, -0.07], [s * 0.05, 0.29, -0.16], [s * 0.03 + 0.02, 0.3, -0.24], [s * 0.07, 0.25 + s * 0.03, -0.33]], [0.05, 0.07], 0.01, [0, 1, 0.3], 6))),
    ...frame.torso(cord(paint.crimson, [[-0.05, 0.31, -0.04], [-0.06, 0.315, 0.02], [0, 0.295, 0.062], [0.06, 0.315, 0.02], [0.05, 0.31, -0.04], [0, 0.31, -0.07], [-0.05, 0.31, -0.04]], 0.02, 0.02, 4)),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, rolled: true, slim: 0.86 }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, rolled: true, slim: 0.86 }),
    ...frame.head([...cherub({ skin, hair: '#2c1b14', iris: '#6a4322' }), ...hair('#33201a', { long: 0.046, wide: 0.032, fringe: 0.95, wave: 1.2 })], 1.45),
    ...grasp(skin, frame.arms[0].end, [-0.9, 0.5, 0], forward(frame.arms[0])),
    ...palm(skin, frame.arms[1].end, [0.8, 0.3, -0.3], [0, 1, 0.4], true, 0.35),
    ...held([haft(paint.wood, -0.035, 0.035, 0.011), ...[-1, 0, 1].map((k) => ring(paint.cream, [0, k * 0.008, 0], [0.032, 0.032, 0.012], [PI / 2, 0, 0]))], grip, [-0.9, 0.5, 0]),
    ...cord('#e9e2cd', [grip, [-0.21, 1.1, 0.08], [-0.27, 1.32, 0.0], [kite[0], kite[1] - 0.01, kite[2]]], 0.0032, 0.0032, 6),
    ...set(starkite(paint), kite, [-0.2, 0.25, 0.22], 1.1),
  ];
  return [
    ...site(paint, { seed: 19, earth: '#46402a', stones: [[0.0, -0.06, 0.16, 0.4], [-0.14, 0.13, 0.17, 0.7], [0.21, 0.03, 0.14, 1], [-0.2, -0.07, 0.12, 2]], steps: [[0.045, 0.07, 0.19, SOLE]], moss: [[-0.23, 0.18], [0.07, 0.26], [0.26, 0.1], [0.08, -0.25], [-0.07, 0.25]], grass: [[-0.18, 0.23], [0.25, 0.15], [-0.27, 0.03], [0.18, 0.21]], rubble: [[-0.02, 0.22]], rune: 1 }),
    ...ruin([0.17, 0.06, -0.17], 0.12, 0.12, [0, 0.4, -0.05]),
    ...ruin([-0.02, 0.11, -0.2], 0.17, 0.09, [0.12, 0.3, 1.45]),
    ...[[-0.25, 0.12], [-0.21, 0.2], [0.2, 0.17], [0.14, 0.24], [0.27, 0.05]].flatMap(([x, z], k) => flower(['#e9e4f2', '#c4d2f4', '#e8c04f'][k % 3], [x, 0.066, z], 1.1)),
    ...lifted(body, SOLE, SMALL),
  ];
}

function saucepan(paint: Paint): Piece[] {
  return [
    ...metal(
      lathe(paint.steel, [[0.057, 0.1], [0.064, -0.5], [0.069, -0.5], [0.0665, -0.4], [0.0645, 0.3], [0.058, 0.46], [0.0, 0.5]], [0, 0.072, -0.012], [1, 0.086, 1.08]),
      ring('#9aa3ae', [0, 0.031, -0.012], [0.146, 0.157, 0.014], [PI / 2, 0, 0]),
      tube(paint.steel, [0.055, 0.05, -0.03], [0.16, 0.078, -0.06], [0.0085, 0.007, 0.0105]),
      ring(paint.steel, [0.172, 0.081, -0.063], [0.028, 0.028, 0.012], [PI / 2, 0, 0]),
    ),
    ...star(paint.pale, [0, 0.062, 0.062], 0.056),
  ];
}

function toylion(paint: Paint, at: Vec, spin: number): Piece[] {
  const wood = '#b98a50';
  return set(
    [
      lathe(wood, [[0.02, -0.5], [0.036, -0.36], [0.036, 0.3], [0.024, 0.5]], [0, 0.062, -0.01], [1, 0.1, 1], [PI / 2, 0, 0]),
      ...[-1, 1].flatMap((s) => [-0.04, 0.03].flatMap((z) => [slab(shade(wood, 0.85), [s * 0.024, 0.035, z], [0.014, 0.04, 0.018]), drum(paint.crimson, [s * 0.035, 0.016, z], [0.034, 0.012, 0.034], 1, [0, 0, PI / 2]), bead(paint.pale, [s * 0.042, 0.016, z], [0.01, 0.01, 0.01])])),
      ...set(lioness(paint, 2), [0, 0.088, 0.036], [0, 0, 0], 0.55),
      ...cord(wood, [[0, 0.075, -0.055], [0, 0.11, -0.08], [0.01, 0.14, -0.07]], 0.006, 0.004, 3),
      bead(paint.gold, [0.012, 0.145, -0.068], [0.02, 0.024, 0.02]),
      ...cord(paint.crimson, [[0, 0.045, 0.045], [0.01, 0.015, 0.09], [0.04, 0.008, 0.12], [0.07, 0.008, 0.11]], 0.003, 0.003, 4),
    ],
    at,
    [0, spin, 0],
  );
}

export function potknight(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#e8bb98';
  const locks = '#d79b45';
  const blade: Vec = [-0.35, 1, 0.12];
  const plank = '#c59a5e';
  const frame = frameOf({ hips: [0.005, 0.43, 0], lean: [-0.02, 0.22, 0], look: [-0.1, -0.1, 0.05], feet: [[-0.13, 0, -0.03], [0.1, 0.1, 0.09]], toes: [-0.45, 0.3], hands: [[-0.25, 0.86, 0.1], [0.2, 0.56, 0.2]], elbows: [[-1, -0.5, -0.1], [1, -0.7, -0.3]], broad: 0.102, stride: 0.88, neck: 0.44 });
  const wooden = [
    plate(plank, [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.34], [0, 0.5], [-0.5, 0.34]], [0, 0.23, 0], [0.05, 0.36, 0.018], undefined, 0.2),
    slab(shade(plank, 0.8), [0, 0.05, 0], [0.15, 0.032, 0.034]),
    haft(shade(plank, 0.75), -0.075, 0.05, 0.0125),
    ball(shade(plank, 0.9), [0, -0.085, 0], [0.036, 0.036, 0.036]),
    ...[0, 1, 2].map((k) => ring(k % 2 ? paint.crimson : paint.cream, [0, 0.038 + k * 0.012, 0], [0.05, 0.05, 0.016], [PI / 2, 0, 0.3])),
  ];
  const lid = [
    ...metal(plate(paint.steel, DISC, [0, 0, 0], [0.29, 0.29, 0.02], undefined, 1.5), ring('#9aa3ae', [0, 0, 0.004], [0.306, 0.306, 0.02])),
    plate(paint.cloth, DISC, [0, 0, 0.008], [0.2, 0.2, 0.018], undefined, 1.2),
    ...star(paint.pale, [0, 0, 0.036], 0.18),
    ball(plank, [0, 0, 0.05], [0.04, 0.04, 0.034]),
  ];
  const body = [
    ...trouser(frame, 0, { color: '#575066', boot: '#6a4630', thigh: 0.92, cuff: paint.cream }),
    ...trouser(frame, 1, { color: '#575066', boot: '#6a4630', thigh: 0.92, cuff: paint.cream }),
    ...frame.torso([
      ...skirt({ color: paint.cream, trim: paint.cloth, top: [0.09, 0.078], hem: [0.155, 0.145], from: [0, 0.012, 0], to: [0, -0.17, 0], gap: [0.9, 5.6], count: 16, seed: 2 }),
      ...bodice({ color: paint.cream, wide: 0.92 }),
      ...apron(paint.cloth, paint.gold, [0, 0.26, 0.07], [0, 0.03, 0.082], [0.11, 0.14], 0.9),
      ...star(paint.pale, [0, 0.15, 0.098], 0.085),
      ...girdle(paint, 0.012, [0.098, 0.084], paint.leather, 0.04),
      ...cord(paint.leather, [[-0.07, 0.03, 0.05], [-0.075, 0.2, 0.06], [-0.066, 0.3, 0.0], [-0.07, 0.2, -0.07], [-0.07, 0.03, -0.06]], 0.0085, 0.0085, 4),
      ...cord(paint.leather, [[0.07, 0.03, 0.05], [0.075, 0.2, 0.06], [0.066, 0.3, 0.0], [0.07, 0.2, -0.07], [0.07, 0.03, -0.06]], 0.0085, 0.0085, 4),
    ]),
    ...cape(paint, frame, { color: paint.crimson, long: 0.5, wide: 0.38, sway: 0.25, lift: 0.4, torn: 0.05 }),
    ...sleeve(frame.arms[0], { color: paint.cloth, skin, slim: 0.86 }),
    ...sleeve(frame.arms[1], { color: paint.cloth, skin, slim: 0.86 }),
    ...frame.head([...cherub({ skin, hair: '#b07a34', iris: '#3f7fb0' }), ...freckled(skin, 6), ...hair(locks, { long: 0.04, fringe: 0.85, layers: 1 }), ...braid(locks, [[-0.05, -0.015, -0.03], [-0.085, -0.03, -0.035], [-0.1, -0.065, -0.03], [-0.115, -0.1, -0.02]], 0.03, paint.cloth), ...braid(locks, [[0.05, -0.015, -0.03], [0.085, -0.03, -0.035], [0.1, -0.065, -0.03], [0.115, -0.1, -0.02]], 0.03, paint.cloth), ...set(saucepan(paint), [0, 0.002, 0], [-0.12, 0, 0.09])], 1.45),
    ...held(wooden, frame.arms[0].end, blade, [0.2, 0, 1]),
    ...grasp(skin, frame.arms[0].end, blade, forward(frame.arms[0])),
    ...grasp(skin, frame.arms[1].end, [0.2, 1, 0], forward(frame.arms[1]), true),
    ...held(lid, plus(frame.arms[1].end, [0.02, 0.005, 0.045]), [0, 1, -0.1], [0.3, 0, 1]),
  ];
  return [
    ...site(paint, { seed: 20, stones: [[0.0, -0.06, 0.17, 0.4], [-0.02, 0.19, 0.17, 0.7], [0.23, -0.07, 0.13, 1]], steps: [[-0.09, -0.02, 0.18, SOLE]], moss: [[-0.24, 0.02], [0.08, 0.26], [0.27, 0.05], [-0.05, -0.26]], grass: [[0.02, 0.27], [0.27, 0.0], [-0.27, -0.04]], rubble: [[0.18, 0.17], [0.03, 0.12], [0.2, -0.15]] }),
    ...block([0.075, 0.106, 0.06], [0.17, 0.1, 0.14], [0, 0.3, 0], 1),
    ...toylion(paint, [-0.18, 0.072, 0.14], 0.5),
    ...ruin([-0.16, 0.06, -0.19], 0.14, 0.12, [0, 0.4, 0.06]),
    ...ruin([0.14, 0.06, -0.2], 0.08, 0.11, [0, 0.8, -0.1]),
    ...flower('#e9e4f2', [0.21, 0.066, 0.18], 1.1),
    ...flower('#e8c04f', [0.24, 0.066, 0.13], 1),
    drum(shade(STONE, 0.9), [0.24, 0.08, 0.02], [0.05, 0.03, 0.05]),
    ...lifted(body, SOLE, SMALL),
  ];
}
