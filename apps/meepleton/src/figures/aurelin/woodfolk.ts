import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { feather, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { tabard } from './armour.ts';
import { bodice, cord, girdle, hood, mantle, necklace, pouch, prayer, skirt, sleeve, trouser } from './cloth.ts';
import { beard, braid, hair, visage } from './face.ts';
import { frameOf, held, lifted, minus } from './frame.ts';
import { baldric, hands } from './garb.ts';
import { block, candle, flower, plaque, ruin, site, SOLE } from './ground.ts';
import { headband } from './hats.ts';
import { paintOf } from './paint.ts';
import { chips, fellingaxe, lantern, logs, stump } from './tools.ts';

export function sapling(at: Vec, tall: number, seed = 0): Piece[] {
  const greens = ['#4f6230', '#61773a', '#3f5029'];
  return [
    tube('#6a4a30', at, [at[0] + 0.01, at[1] + tall, at[2]], [0.009, 0.006, 0.003]),
    ...Array.from({ length: 26 }, (_, k) => {
      const t = 0.25 + (k / 26) * 0.78;
      const a = k * 2.4 + seed;
      const r = tall * 0.34 * (1.08 - t);
      return feather(greens[k % 3], [at[0] + 0.01 * t + Math.sin(a) * r * 0.7, at[1] + tall * t - r * 0.2, at[2] + Math.cos(a) * r * 0.7], [0.028, r * 1.7 + 0.02, 0.009], [Math.PI - Math.cos(a) * 1.05, 0, -Math.sin(a) * 1.05]);
    }),
  ];
}

export function grovewalker(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#c98f6a';
  const green = '#58633a';
  const shaft: Vec = [0.3, 0.72, -0.62];
  const lamp: Vec = [0.2, 0.52, 0.24];
  const frame = frameOf({ hips: [0, 0.5, 0.01], lean: [0.12, 0.1, 0], look: [-0.06, -0.22, 0.04], feet: [[-0.07, 0.035, -0.17], [0.08, 0, 0.13]], toes: [-0.2, 0.2], pitch: [0.6, 0], hands: [[-0.2, 0.66, 0.15], lamp], elbows: [[-1, -0.7, -0.1], [0.8, -0.7, -0.4]], broad: 0.125 });
  const body = [
    ...trouser(frame, 0, { color: '#5b4a3a', boot: paint.leather, wrap: '#8f8a68' }),
    ...trouser(frame, 1, { color: '#5b4a3a', boot: paint.leather, wrap: '#8f8a68' }),
    ...frame.torso([
      ...skirt({ color: green, trim: paint.gold, top: [0.096, 0.082], hem: [0.158, 0.155], from: [0, 0.012, 0], to: [-0.0, -0.19, -0.005], count: 22, seed: 1, ragged: 0.07 }),
      ...bodice({ color: green, wide: 1.02 }),
      ...girdle(paint, 0.01, [0.105, 0.088], paint.leather, 0.034),
      ...necklace(paint, 0.17, 0.02, 0.09),
      ...pouch(paint.hide, [-0.085, -0.01, 0.06], -0.9),
      ...pouch(paint.leather, [0.1, -0.01, 0.02], 1.4, 0.9),
      ...set(logs(paint, [4, 3, 2], 0.31, 0.056), [0, 0.1, -0.175], [-0.12, 0, 0]),
      ...[-0.09, 0.09].flatMap((x) => cord(paint.leather, [[x, 0.05, -0.085], [x * 1.02, 0.06, -0.28], [x, 0.2, -0.27], [x * 0.9, 0.31, -0.06], [x * 0.95, 0.25, 0.07], [x * 1.1, 0.12, 0.06], [x, 0.05, -0.05]], 0.0095, 0.0095, 5)),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, brace: paint.leather }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, brace: paint.leather }),
    ...frame.torso(mantle(paint.cloth, paint.gold, 0.158, 0.095, 6)),
    ...frame.head([...hood(paint.cloth), ...visage({ skin, hair: '#5a3a26', mood: 'warm', iris: '#59743c' }), ...beard('#6a452c', 0.075, 1.1, 0.75)], 1.1),
    ...held(fellingaxe(paint, -0.2, 0.36, 1.1), frame.arms[0].end, shaft, [0.8, -0.3, 0]),
    ...held(lantern(paint), [lamp[0], lamp[1] - 0.006, lamp[2]], [0, 1, 0]),
    ...hands(skin, frame, [shaft, [1, 0, 0.2]]),
  ];
  return [
    ...site(paint, { seed: 11, earth: '#46402a', stones: [[0.02, -0.02, 0.16, 0.4], [-0.12, 0.17, 0.17, 0.7], [0.22, 0.02, 0.12, 1]], steps: [[0.09, 0.14, 0.2, SOLE], [-0.08, -0.15, 0.18, SOLE]], moss: [[-0.24, 0.1], [0.0, 0.27], [0.27, 0.08], [0.13, -0.25], [-0.22, -0.02], [0.2, 0.2], [-0.02, -0.26]], grass: [[-0.2, 0.22], [0.27, 0.02], [0.03, 0.24], [-0.27, 0.0]], rubble: [[-0.02, 0.23]], rune: 1 }),
    ...sapling([-0.21, 0.065, -0.14], 0.3, 1),
    ...ruin([0.19, 0.06, -0.15], 0.15, 0.11, [0, 0.4, -0.1]),
    ...flower('#e9e4f2', [-0.25, 0.066, 0.13], 1),
    ...flower('#c4d2f4', [0.23, 0.066, 0.16], 1.1),
    ...toadstool('#a8432f', [0.17, 0.075, 0.22]),
    ...toadstool('#a8432f', [0.2, 0.072, 0.235], 0.75),
    ...lifted(body, SOLE),
  ];
}

function toadstool(color: string, at: Vec, size = 1): Piece[] {
  return [tube('#e6d9bd', at, [at[0], at[1] + 0.03 * size, at[2]], [0.009 * size, 0.007 * size]), bead(color, [at[0], at[1] + 0.035 * size, at[2]], [0.044 * size, 0.026 * size, 0.044 * size]), ...[0, 1, 2, 3].map((k) => bead('#f1e6cf', [at[0] + Math.sin(k * 1.7) * 0.013 * size, at[1] + 0.046 * size, at[2] + Math.cos(k * 1.7) * 0.013 * size], [0.007 * size, 0.004 * size, 0.007 * size]))];
}

export function feller(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#dba984';
  const high: Vec = [-0.11, 1.02, 0.04];
  const low: Vec = [0.05, 0.93, 0.14];
  const way = minus(high, low);
  const locks = '#8a3d22';
  const frame = frameOf({ hips: [-0.02, 0.49, -0.02], lean: [-0.08, -0.2, 0.08], look: [0.22, 0.42, -0.08], feet: [[-0.15, 0, -0.09], [0.1, 0.11, 0.09]], toes: [-0.6, 0.35], hands: [high, low], elbows: [[-1, 0.2, 0.2], [1, 0.1, 0.4]], broad: 0.122 });
  const body = [
    ...trouser(frame, 0, { color: '#4c4a57', boot: paint.leather }),
    ...trouser(frame, 1, { color: '#4c4a57', boot: paint.leather }),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.092, 0.078], hem: [0.158, 0.145], from: [0, 0.012, 0], to: [-0.01, -0.2, -0.02], gap: [0.75, 5.7], count: 18, seed: 2, ragged: 0.06 }),
      ...bodice({ color: paint.cloth, wide: 0.96, collar: paint.cream }),
      ...tabard(paint, { from: [0, 0.01, 0.056], to: [0.03, -0.2, 0.13], wide: [0.13, 0.17], color: paint.hide, hem: shade(paint.hide, 0.6), badge: 0, deep: 0.14 }),
      ...girdle(paint, 0.012, [0.099, 0.085], paint.leather, 0.034),
      ...baldric(paint.leather, 1, 0.92),
      ...necklace(paint, 0.2, 0.03, 0.084),
      ...pouch(paint.hide, [-0.09, -0.01, 0.05], -1),
      ...set(fellingaxe(paint, -0.05, 0.12, 0.62), [0.105, 0.0, -0.03], [Math.PI, 0.4, 0.1], 0.9),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, rolled: true, brace: paint.leather }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, rolled: true, brace: paint.leather }),
    ...frame.head([...visage({ skin, hair: '#7a3a22', mood: 'stern', iris: '#4d7f5a', soft: true }), ...hair(locks, { long: 0.04, fringe: 1.05 }), ...headband(paint), ...braid(locks, [[0.02, -0.01, -0.07], [0.06, -0.06, -0.1], [0.075, -0.12, -0.1], [0.11, -0.19, -0.09], [0.1, -0.26, -0.1]], 0.038, paint.gold)], 1.1),
    ...held(fellingaxe(paint, -0.12, 0.5, 1.25), low, way, [0.3, 0, 1]),
    ...hands(skin, frame, [way, way]),
    ...prayer(paint, [frame.spot([-0.055, 0.0, 0.095]), frame.spot([-0.09, -0.06, 0.13]), frame.spot([-0.08, -0.12, 0.13]), frame.spot([-0.11, -0.18, 0.15])], 0.026),
  ];
  return [
    ...site(paint, { seed: 12, earth: '#46402a', stones: [[-0.05, 0.03, 0.15, 0.4], [-0.21, 0.1, 0.13, 0.7], [0.0, -0.2, 0.15, 1]], steps: [[-0.16, -0.09, 0.19, SOLE]], moss: [[-0.25, 0.04], [-0.04, 0.26], [0.27, 0.0], [0.13, -0.24], [-0.14, 0.2]], grass: [[-0.2, 0.18], [0.27, 0.07], [-0.02, -0.26]], rubble: [[-0.25, 0.15]] }),
    ...set(logs(paint, [1], 0.4, 0.13), [0.12, 0.135, 0.1], [0, -0.35, 0]),
    ...stump(paint, [0.19, 0.06, -0.15], 0.16, 0.13),
    ...set([slab('#c79f68', [0, 0, 0], [0.05, 0.1, 0.03]), slab('#8a643c', [0, 0, -0.014], [0.054, 0.102, 0.012])], [0.19, 0.245, -0.15], [0.05, 0.5, 0.12]),
    ...chips([[-0.07, 0.2], [0.02, 0.24], [-0.1, 0.14], [0.05, 0.27], [-0.02, 0.14], [0.27, -0.05]]),
    ...candle(paint, [-0.2, 0.09, 0.1], 0.045),
    ...block([-0.17, 0.09, -0.21], [0.13, 0.07, 0.1], [0.04, 0.4, 0.08], 0.95),
    ...plaque(paint, [-0.05, 0.0905, 0.03], 0.4),
    ...flower('#e9e4f2', [0.24, 0.066, 0.19], 1),
    ...lifted(body, SOLE),
  ];
}
