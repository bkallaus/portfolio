import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { ball, bead, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { star, tube } from '../parts.ts';
import { apron, bodice, cord, girdle, lathe, necklace, pouch, prayer, skirt, sleeve, trouser } from './cloth.ts';
import { tabard } from './armour.ts';
import { beard, hair, visage } from './face.ts';
import { frameOf, held, lifted } from './frame.ts';
import { hands } from './garb.ts';
import { block, plaque, ruin, site, SOLE, STONE } from './ground.ts';
import { cap, kerchief } from './hats.ts';
import { paintOf } from './paint.ts';
import { chisel, hod, mallet, trowel } from './tools.ts';

export function mason(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#cf9670';
  const swing: Vec = [-0.35, 1, -0.35];
  const point: Vec = [0.12, 1, -0.12];
  const frame = frameOf({ hips: [-0.03, 0.48, -0.03], lean: [0.28, 0.24, 0], look: [0.1, 0.12, 0.05], feet: [[-0.14, 0, -0.08], [0.06, 0, 0.06]], toes: [-0.6, 0.15], hands: [[-0.27, 0.8, 0.12], [0.155, 0.445, 0.19]], elbows: [[-1, -0.4, -0.4], [1, -0.4, -0.3]], broad: 0.13 });
  const body = [
    ...trouser(frame, 0, { color: '#575049', boot: paint.leather, wrap: '#a39373' }),
    ...trouser(frame, 1, { color: '#575049', boot: paint.leather, wrap: '#a39373' }),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.1, 0.088], hem: [0.142, 0.13], from: [0, 0.015, 0], to: [0, -0.13, 0], count: 22, seed: 2 }),
      ...bodice({ color: paint.cloth, wide: 1.05, belly: 0.018, collar: paint.cream }),
      ...apron(paint.hide, shade(paint.hide, 0.6), [0, 0.25, 0.092], [0, 0.03, 0.118], [0.11, 0.15], 0.9),
      ...tabard(paint, { from: [0, 0.015, 0.074], to: [0, -0.24, 0.175], wide: [0.15, 0.2], color: paint.hide, hem: shade(paint.hide, 0.6), badge: 0, deep: 0.16 }),
      ...girdle(paint, 0.018, [0.114, 0.107], paint.leather, 0.034),
      ...necklace(paint, 0.22, 0.03, 0.09),
      ...pouch(paint.leather, [-0.095, 0.0, 0.055], -1),
      ...set(chisel(paint), [0.075, 0.05, 0.098], [0.1, 0.4, 0.1], 0.8),
      ...set(chisel(paint), [0.095, 0.045, 0.078], [0.1, 0.7, -0.1], 0.7),
      ...cord(paint.leather, [[-0.05, 0.25, 0.085], [-0.07, 0.31, 0.03], [-0.05, 0.3, -0.06], [0.02, 0.18, -0.09], [0.075, 0.03, -0.075]], 0.008, 0.008, 4),
      ...cord(paint.leather, [[0.05, 0.25, 0.085], [0.07, 0.31, 0.03], [0.05, 0.3, -0.06], [-0.02, 0.18, -0.094], [-0.075, 0.03, -0.075]], 0.008, 0.008, 4),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, rolled: true, brace: paint.leather }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, rolled: true, brace: paint.leather }),
    ...frame.head([...visage({ skin, hair: '#5b3a24', mood: 'warm', iris: '#4a7a9c', age: 1 }), ...hair('#6b4429', { long: 0.034, fringe: 1.25, layers: 2 }), ...beard('#6b4429', 0.085, 1.15), ...cap(paint, paint.cloth)], 1.12),
    ...held(mallet(paint), frame.arms[0].end, swing),
    ...held(chisel(paint), frame.arms[1].end, point),
    ...hands(skin, frame, [swing, point]),
  ];
  return [
    ...site(paint, { seed: 9, stones: [[-0.04, 0.02, 0.17, 0.4], [-0.1, 0.19, 0.16, 0.7], [0.0, -0.2, 0.17, 0.3], [0.22, -0.08, 0.14, 1], [-0.24, 0.06, 0.12, 0.5]], steps: [[-0.15, -0.08, 0.19, SOLE], [0.06, 0.05, 0.17, SOLE]], moss: [[-0.24, 0.14], [0.26, -0.03], [0.08, -0.26], [-0.02, 0.27]], grass: [[-0.19, 0.2], [0.27, 0.04], [-0.12, -0.24]], rubble: [[0.02, 0.2], [0.27, 0.14], [-0.03, 0.25], [0.06, 0.26]] }),
    ...block([0.18, 0.2, 0.17], [0.19, 0.29, 0.16], [0, -0.22, 0], 1.12),
    ...set([slab(shade(STONE, 1.24), [0, 0.158, 0], [0.22, 0.03, 0.19]), slab(shade(STONE, 0.9), [0, 0.02, 0.079], [0.14, 0.17, 0.008]), ...star(paint.pale, [0, 0.02, 0.088], 0.15)], [0.18, 0.2, 0.17], [0, -0.22, 0]),
    ...ruin([-0.16, 0.06, -0.2], 0.17, 0.12, [0, 0.4, 0.08]),
    ...[[0.03, 0.17], [0.07, 0.22], [0.0, 0.23], [0.28, 0.08], [0.1, 0.27]].map(([x, z], k) => slab(shade(STONE, 1.2), [x, 0.083, z], [0.026, 0.012, 0.02], [0.3, k, 0.1])),
    ...lifted(body, SOLE),
  ];
}

export function raiser(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#8a5a40';
  const pole: Vec = [0.04, 1, -0.3];
  const flat: Vec = [0.62, 0.32, 0.5];
  const frame = frameOf({ hips: [0.02, 0.5, 0], lean: [-0.03, -0.12, 0.07], look: [0.04, 0.35, -0.06], feet: [[-0.1, 0, -0.1], [0.11, 0, 0.09]], toes: [-0.35, 0.25], pitch: [0.0, 0], hands: [[-0.225, 0.63, 0.13], [0.27, 0.55, 0.16]], elbows: [[-1, -0.8, -0.1], [0.8, -0.6, -0.6]], broad: 0.12 });
  const body = [
    ...trouser(frame, 0, { color: '#4b4650', boot: paint.leather, robed: true }),
    ...trouser(frame, 1, { color: '#4b4650', boot: paint.leather, robed: true }),
    ...frame.torso([
      ...skirt({ color: '#80745f', trim: paint.cloth, stride: 0.03, top: [0.094, 0.08], hem: [0.17, 0.155], from: [0, 0.012, 0], to: [0.0, -0.29, 0], count: 24, seed: 4 }),
      ...bodice({ color: '#80745f', wide: 0.96, collar: paint.cream }),
      ...bodice({ color: paint.cloth, wide: 0.99 }).slice(0, 1).map((p) => ({ ...p, size: [p.size[0], p.size[1] * 0.62, p.size[2] * 1.02] as Vec, at: [0, 0.08, 0.001] as Vec })),
      ...tabard(paint, { from: [0, 0.01, 0.056], to: [0, -0.24, 0.17], wide: [0.14, 0.18], color: paint.cream, hem: paint.cloth, badge: 0, deep: 0.16 }),
      ...girdle(paint, 0.01, [0.1, 0.087], paint.leather, 0.03),
      ...necklace(paint, 0.2, 0.03, 0.08),
      ...pouch(paint.leather, [0.09, -0.01, 0.05], 1.0),
      ...set([...metal(slab(paint.gold, [0, 0, 0], [0.013, 0.13, 0.008]), slab(paint.gold, [0.035, -0.06, 0], [0.08, 0.013, 0.008])), tube(paint.leather, [0, 0.03, 0.004], [0, 0.08, 0.0], [0.004, 0.004])], [-0.088, -0.045, 0.078], [0.15, -0.7, 0]),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, rolled: true }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, rolled: true }),
    ...frame.head([...visage({ skin, hair: '#241813', mood: 'glee', iris: '#6a4525', soft: true }), ...hair('#2c1d17', { long: 0.032, fringe: 1.15, layers: 1 }).slice(1), ...kerchief(paint.cloth, paint.gold)], 1.1),
    ...set([ball(shade(paint.cloth, 0.8), [0, 0, 0], [0.1, 0.045, 0.1])], frame.spot([-0.115, 0.335, 0])),
    ...held(hod(paint), frame.arms[0].end, pole, [0.25, 0, 1]),
    ...held(trowel(paint), frame.arms[1].end, flat, [0, 1, 0.2]),
    ...hands(skin, frame, [pole, flat]),
    ...prayer(paint, [frame.spot([0.05, 0.0, 0.1]), frame.spot([0.075, -0.07, 0.14]), frame.spot([0.06, -0.13, 0.15]), frame.spot([0.08, -0.19, 0.17])], 0.026),
  ];
  const brick = (x: number, y: number, z: number, spin: number, k: number): Piece => slab(['#8f7f70', '#a28f7c', '#7d7064'][k % 3], [x, y, z], [0.082, 0.042, 0.052], [0, spin, 0]);
  return [
    ...site(paint, { seed: 10, stones: [[0.0, 0.0, 0.17, 0.4], [-0.02, 0.2, 0.17, 0.7], [-0.21, 0.09, 0.14, 2], [0.22, 0.02, 0.13, 1]], steps: [[-0.11, -0.09, 0.18, SOLE], [0.12, 0.1, 0.19, SOLE]], moss: [[-0.26, 0.05], [0.13, 0.25], [0.28, -0.03]], grass: [[-0.14, 0.24], [0.27, 0.1]], rubble: [[0.03, 0.25]], rune: 1 }),
    ...[0, 1, 2, 3, 4].flatMap((k) => [brick(-0.17 + k * 0.086, 0.09, -0.22 + Math.abs(k - 2) * -0.004, 0.02 * (k - 2), k), ...(k < 4 ? [brick(-0.127 + k * 0.086, 0.133, -0.22, 0, k + 1)] : []), ...(k > 0 && k < 3 ? [brick(-0.17 + k * 0.086, 0.176, -0.22, 0.03, k + 2)] : [])]),
    brick(0.24, 0.09, -0.12, 0.6, 1),
    lathe(shade(paint.wood, 1.1), [[0.04, -0.5], [0.05, 0.5], [0.045, 0.5], [0.04, 0.2]], [-0.21, 0.115, 0.16], [1, 0.08, 1]),
    ...metal(...[-0.02, 0.022].map((y) => lathe(paint.gold, [[0.045, -0.5], [0.05, 0.5]], [-0.21, 0.115 + y, 0.16], [1.02, 0.009, 1.02]))),
    bead('#cfc8b8', [-0.21, 0.148, 0.16], [0.086, 0.03, 0.086]),
    ...plaque(paint, [0.2, 0.09, 0.19], 0.2),
    ...lifted(body, SOLE),
  ];
}
