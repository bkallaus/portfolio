import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { gem, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { rock } from '../parts.ts';
import { tabard } from './armour.ts';
import { apron, bodice, cord, forward, girdle, grasp, necklace, palm, pouch, prayer, skirt, sleeve, trouser } from './cloth.ts';
import { beard, hair, visage } from './face.ts';
import { frameOf, held, lifted } from './frame.ts';
import { hands } from './garb.ts';
import { candle, ruin, site, SOLE, STONE } from './ground.ts';
import { minercap, wimple } from './hats.ts';
import { paintOf } from './paint.ts';
import { basket, crystal, lantern, pick, reliquary } from './tools.ts';

export function delver(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#d39d78';
  const shaft: Vec = [0.18, 0.75, -0.55];
  const prize: Vec = [-0.27, 0.86, 0.22];
  const frame = frameOf({ hips: [0, 0.48, 0], lean: [0.02, -0.12, 0.03], look: [-0.12, -0.5, 0.06], feet: [[-0.12, 0.0, 0.06], [0.13, 0, -0.05]], toes: [-0.35, 0.6], hands: [prize, [0.2, 0.62, 0.17]], elbows: [[-0.8, -1, 0.1], [1, -0.7, -0.1]], broad: 0.132 });
  const straps = [-1, 1].flatMap((s) => cord(paint.leather, [[s * 0.07, 0.09, -0.09], [s * 0.086, 0.24, -0.1], [s * 0.082, 0.315, -0.02], [s * 0.084, 0.25, 0.075], [s * 0.1, 0.13, 0.05], [s * 0.085, 0.07, -0.07]], 0.0105, 0.0105, 5));
  const body = [
    ...trouser(frame, 0, { color: '#544c4a', boot: '#4a3426', wrap: '#94846a' }),
    ...trouser(frame, 1, { color: '#544c4a', boot: '#4a3426', wrap: '#94846a' }),
    ...frame.torso([
      ...skirt({ color: '#7a6a58', trim: paint.cloth, top: [0.102, 0.09], hem: [0.148, 0.138], from: [0, 0.015, 0], to: [0, -0.13, 0], count: 22, seed: 3 }),
      ...bodice({ color: '#7a6a58', wide: 1.05, belly: 0.016, collar: paint.cloth }),
      ...apron(paint.leather, shade(paint.leather, 0.6), [0, 0.22, 0.094], [0, 0.03, 0.114], [0.1, 0.14], 0.9),
      ...tabard(paint, { from: [0, 0.015, 0.072], to: [0, -0.2, 0.2], wide: [0.14, 0.18], color: paint.leather, hem: shade(paint.leather, 0.6), badge: 0, deep: 0.16 }),
      ...girdle(paint, 0.018, [0.113, 0.105], paint.hide, 0.036),
      ...necklace(paint, 0.2, 0.0, 0.1),
      ...pouch(paint.hide, [0.1, 0.0, 0.045], 1.2, 1.1),
      ...set(crystal(paint.rune, [0, 0, 0], 0.05, 2), [0.108, 0.0, 0.062]),
      ...straps,
      ...set(reliquary(paint), [0, 0.2, -0.15], [-0.05, 0, 0], 1.12),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cloth, skin, rolled: true, brace: paint.hide }),
    ...sleeve(frame.arms[1], { color: paint.cloth, skin, rolled: true, brace: paint.hide }),
    ...frame.head([...visage({ skin, hair: '#8c8378', mood: 'warm', iris: '#4c86b0', age: 1 }), ...hair('#9a9084', { long: 0.036, fringe: 1.2, layers: 1 }), ...beard('#a59b8e', 0.13, 1.25), ...minercap(paint)], 1.12),
    ...held(pick(paint, -0.2, 0.36), frame.arms[1].end, shaft, [0, 1, 0.8]),
    ...grasp(skin, frame.arms[1].end, shaft, forward(frame.arms[1]), true),
    ...palm(skin, frame.arms[0].end, [-0.2, 0.55, 0.8], [0.2, 1, -0.4], false, 0.75),
    ...held(crystal(paint.rune, [0, 0, 0], 0.13, 1), [prize[0] - 0.004, prize[1] + 0.018, prize[2] + 0.012], [0.05, 1, 0.1]),
  ];
  return [
    ...site(paint, { seed: 13, stones: [[0.02, 0.05, 0.17, 0.4], [0.0, 0.21, 0.17, 0.7], [0.22, 0.09, 0.13, 1], [-0.23, -0.02, 0.12, 2]], steps: [[-0.13, 0.08, 0.19, SOLE], [0.14, -0.04, 0.19, SOLE]], moss: [[-0.24, 0.13], [0.13, 0.25], [0.27, -0.06]], grass: [[-0.14, 0.23], [0.27, 0.03]], rubble: [[-0.05, 0.24], [0.2, 0.19], [0.1, -0.2], [-0.05, -0.25], [0.24, 0.16]], rune: 1 }),
    rock(shade(STONE, 0.72), [-0.13, 0.13, -0.18], [0.24, 0.15, 0.17], 0.4, 7),
    rock(shade(STONE, 0.84), [-0.1, 0.23, -0.2], [0.16, 0.09, 0.12], 1.4, 6),
    ...crystal(paint.rune, [-0.2, 0.18, -0.12], 0.13, 1),
    ...crystal(paint.rune, [-0.02, 0.1, -0.13], 0.1, 3),
    ...crystal(paint.rune, [0.23, 0.07, 0.17], 0.08, 5),
    ...ruin([0.19, 0.06, -0.19], 0.12, 0.11, [0, 0.4, -0.12]),
    ...lifted(body, SOLE),
  ];
}

export function lampbearer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#6f4633';
  const lamp: Vec = [0.24, 0.95, 0.2];
  const shaft: Vec = [-0.42, 0.42, 0.55];
  const frame = frameOf({ hips: [0, 0.48, 0.01], lean: [0.16, 0.16, 0.02], look: [-0.04, 0.18, 0.02], feet: [[-0.1, 0.03, -0.15], [0.1, 0, 0.12]], toes: [-0.35, 0.2], pitch: [0.5, 0], hands: [[-0.25, 0.47, 0.1], lamp], elbows: [[-1, 0.1, -0.7], [1, -0.7, -0.1]], broad: 0.12 });
  const body = [
    ...trouser(frame, 0, { color: '#4a4552', boot: '#4a3426', wrap: '#8d8274', thigh: 0.84 }),
    ...trouser(frame, 1, { color: '#4a4552', boot: '#4a3426', wrap: '#8d8274', thigh: 0.84 }),
    ...frame.torso([
      ...skirt({ color: paint.deep, trim: paint.gold, top: [0.093, 0.08], hem: [0.16, 0.16], from: [0, 0.012, 0], to: [0, -0.2, -0.01], count: 22, seed: 6, ragged: 0.06, stride: 0.075 }),
      ...bodice({ color: paint.deep, wide: 0.97, collar: paint.cream }),
      ...tabard(paint, { from: [0, 0.01, 0.055], to: [0.01, -0.22, 0.22], wide: [0.13, 0.17], color: paint.leather, hem: shade(paint.leather, 0.6), badge: 0, deep: 0.16 }),
      ...girdle(paint, 0.012, [0.1, 0.087], paint.hide, 0.036),
      ...necklace(paint, 0.2, 0.02, 0.083),
      ...pouch(paint.hide, [0.088, 0, 0.055], 0.95),
      ...set(basket('#8a6a40', 0.17), [0, 0.16, -0.165], [-0.1, 0, 0]),
      ...[[0, 0, 0], [0.04, 0.01, 0.03], [-0.04, 0.005, 0.02], [0.01, 0.02, -0.04], [-0.03, 0.02, -0.03]].map(([x, y, z], k) => gem(k % 2 ? '#8b8c92' : shade(STONE, 0.8), [x, 0.215 + y, -0.17 + z], [0.066, 0.056, 0.06], [k, k * 2, 0.3])),
      ...metal(gem(paint.gold, [0.035, 0.24, -0.17], [0.045, 0.04, 0.04], [0.4, 1, 0]), gem(paint.pale, [-0.03, 0.245, -0.19], [0.036, 0.034, 0.034], [1.4, 1, 0])),
      ...set(crystal(paint.rune, [0, 0, 0], 0.085, 1), [-0.045, 0.21, -0.14], [0, 0, 0.3]),
      ...[-1, 1].flatMap((s) => cord(paint.leather, [[s * 0.06, 0.08, -0.09], [s * 0.076, 0.24, -0.09], [s * 0.073, 0.312, -0.02], [s * 0.076, 0.25, 0.07], [s * 0.092, 0.13, 0.05], [s * 0.08, 0.07, -0.07]], 0.0095, 0.0095, 5)),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, rolled: true, brace: paint.leather }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, rolled: true, brace: paint.leather }),
    ...frame.head([...visage({ skin, hair: '#1b1311', mood: 'calm', iris: '#7a4d24', soft: true, gaze: 0.0015 }), ...wimple(paint, paint.cloth, paint.gold, 0.18), ...set(minercap(paint), [0, -0.004, 0.0], [-0.06, 0, 0], 1.05)], 1.1),
    ...held(pick(paint, -0.2, 0.26), frame.arms[0].end, shaft, [0.6, 0.4, 0.4]),
    ...held(lantern(paint), [lamp[0], lamp[1] - 0.006, lamp[2]], [0.06, 1, 0], [0, 0, 1], 1.2),
    ...hands(skin, frame, [shaft, [1, 0, 0.2]]),
    ...prayer(paint, [frame.spot([-0.06, 0.0, 0.1]), frame.spot([-0.09, -0.07, 0.16]), frame.spot([-0.075, -0.13, 0.185]), frame.spot([-0.1, -0.19, 0.2])], 0.027),
  ];
  return [
    ...site(paint, { seed: 14, stones: [[0.0, 0.0, 0.16, 0.4], [-0.09, 0.18, 0.18, 0.7], [0.22, 0.03, 0.13, 1], [0.0, -0.22, 0.14, 2]], steps: [[0.11, 0.13, 0.19, SOLE], [-0.11, -0.13, 0.18, SOLE]], moss: [[-0.25, 0.09], [0.03, 0.27], [0.27, -0.02], [-0.24, -0.1]], grass: [[-0.21, 0.19], [0.26, 0.09]], rubble: [[0.02, 0.24], [0.24, 0.15], [-0.24, 0.02], [0.13, -0.24]], rune: 1 }),
    ...[-0.05, 0.05, 0.15].map((z, k) => slab(shade(paint.wood, 0.8 + k * 0.1), [0.16, 0.077, -0.2 + z], [0.15, 0.02, 0.035], [0, 0.25, 0])),
    ...metal(slab('#777d86', [0.115, 0.094, -0.15], [0.012, 0.016, 0.26], [0, 0.25, 0]), slab('#777d86', [0.205, 0.094, -0.13], [0.012, 0.016, 0.2], [0, 0.25, 0])),
    ...crystal(paint.rune, [-0.2, 0.07, -0.13], 0.16, 1),
    ...crystal(paint.rune, [-0.14, 0.07, -0.2], 0.1, 3),
    ...crystal(paint.rune, [0.21, 0.08, 0.13], 0.07, 3),
    ...candle(paint, [-0.23, 0.066, 0.13], 0.045),
    ...lifted(body, SOLE),
  ];
}
