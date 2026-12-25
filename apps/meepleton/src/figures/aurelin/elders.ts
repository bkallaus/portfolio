import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, ring, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { star, tube } from '../parts.ts';
import { candlestaff, halostaff, tome } from './tools.ts';
import { halo } from './arms.ts';
import { tabard } from './armour.ts';
import { band, bodice, forward, girdle, grasp, mantle, necklace, palm, prayer, skirt, sleeve, trouser } from './cloth.ts';
import { beard, hair, visage } from './face.ts';
import { type Frame, frameOf, held, lifted } from './frame.ts';
import { cape } from './garb.ts';
import { block, candle, flower, ruin, site, SOLE } from './ground.ts';
import { wimple } from './hats.ts';
import { type Paint, paintOf } from './paint.ts';

function stole(paint: Paint, frame: Frame, color: string, long: number, belly = 0): Piece[] {
  const side = (s: number): Vec[] => [[s * 0.06, 0.24, 0.078 + belly * 0.4], [s * 0.058, 0.13, 0.092 + belly], [s * 0.06, 0.02, 0.1 + belly], [s * 0.066, -long * 0.5, 0.155], [s * 0.072, -long, 0.198]];
  return frame.torso([1, -1].flatMap((s) => {
    const path = side(s);
    return [
      ...metal(...band(paint.gold, path, [0.052, 0.06], 0.008, [0, 0.35, 1], 5)),
      ...band(color, path, [0.041, 0.048], 0.0135, [0, 0.35, 1], 5),
      ...star(paint.pale, [s * 0.069, -long * 0.74, 0.19], 0.044, [-0.2, 0, 0]),
      ...star(paint.pale, [s * 0.062, 0.16, 0.102 + belly], 0.036),
      ...[-1, 0, 1].map((n) => tube(paint.gold, [s * 0.072 + n * 0.018, -long, 0.198], [s * 0.072 + n * 0.019, -long - 0.032, 0.206], [0.0035, 0.005])),
    ];
  }));
}

export function reader(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#dcae90';
  const pole: Vec = [-0.05, 1, 0.02];
  const frame = frameOf({ hips: [0, 0.48, -0.01], lean: [0.2, 0.08, 0], look: [0.2, 0.32, 0], feet: [[-0.085, 0, -0.03], [0.085, 0, 0.035]], toes: [-0.35, 0.3], hands: [[-0.27, 0.65, 0.17], [0.15, 0.54, 0.2]], elbows: [[-1, -0.7, -0.3], [1, -0.7, -0.3]], broad: 0.118 });
  const book: Vec = [0.155, 0.618, 0.275];
  const body = [
    ...trouser(frame, 0, { color: '#4a4552', boot: '#5a4030', robed: true, tall: 0.1 }),
    ...trouser(frame, 1, { color: '#4a4552', boot: '#5a4030', robed: true, tall: 0.1 }),
    ...frame.torso([
      ...skirt({ color: paint.deep, trim: paint.gold, top: [0.094, 0.082], hem: [0.17, 0.182], from: [0, 0.012, 0], to: [0, -0.425, -0.0], count: 26, seed: 3, stride: 0.02 }),
      ...bodice({ color: paint.deep, wide: 0.98 }),
      ...girdle(paint, 0.012, [0.101, 0.088], paint.crimson, 0.034),
    ]),
    ...cape(paint, frame, { color: paint.cloth, long: 0.68, wide: 0.42, sway: -0.08, lift: 0.3, clasp: false }),
    ...sleeve(frame.arms[0], { color: paint.deep, cuff: paint.gold, skin, bell: 0.026 }),
    ...sleeve(frame.arms[1], { color: paint.deep, cuff: paint.gold, skin, bell: 0.01 }),
    ...frame.torso(mantle(paint.cloth, paint.gold, 0.14, 0.075, 3)),
    ...stole(paint, frame, paint.cream, 0.3),
    ...frame.head([...visage({ skin, hair: '#e4dfd3', mood: 'calm', iris: '#4c86b0', age: 1 }), ...hair('#ddd7ca', { long: 0.062, fringe: 1.15, layers: 2, wide: 0.024 }), ...beard('#e2dccf', 0.2, 1.25, 0.95), ...set(halo(paint, 0.088, 13, 0.052, -1.75, 3.5), [0, 0.03, -0.055], [-0.1, 0, 0]), ...metal(ring(paint.gold, [-0.0215, 0.002, 0.0655], [0.036, 0.034, 0.007], [0, -0.22, 0]), ring(paint.gold, [0.0215, 0.002, 0.0655], [0.036, 0.034, 0.007], [0, 0.22, 0]), tube(paint.gold, [-0.006, 0.004, 0.069], [0.006, 0.004, 0.069], [0.0017, 0.0017]), tube(paint.gold, [-0.037, 0.004, 0.062], [-0.054, 0.004, 0.0], [0.0015, 0.0015]), tube(paint.gold, [0.037, 0.004, 0.062], [0.054, 0.004, 0.0], [0.0015, 0.0015]))], 1.1),
    ...held(halostaff(paint, -0.63, 0.38), frame.arms[0].end, pole),
    ...grasp(skin, frame.arms[0].end, pole, forward(frame.arms[0])),
    ...set(tome(paint, 1.08), book, [0.62, 0.18, -0.06]),
    ...palm(skin, [book[0], book[1] - 0.052, book[2] - 0.02], [-0.3, 0.55, 0.9], [0.0, 1, -0.5], true, 0.2),
    ...prayer(paint, [[0.2, 0.575, 0.33], [0.225, 0.5, 0.36], [0.2, 0.43, 0.35], [0.235, 0.36, 0.37], [0.21, 0.29, 0.355]], 0.034),
  ];
  return [
    ...site(paint, { seed: 17, stones: [[0.0, 0.1, 0.18, 0.4], [-0.18, 0.13, 0.16, 0.7], [0.16, 0.18, 0.15, 1], [0.23, 0.0, 0.13, 2], [0.0, -0.22, 0.15, 0.3], [-0.23, -0.06, 0.13, 1.4]], steps: [[-0.09, -0.02, 0.17, SOLE], [0.09, 0.05, 0.17, SOLE]], moss: [[-0.26, 0.05], [0.05, 0.27], [0.27, 0.09], [0.12, -0.25]], grass: [[-0.08, 0.25], [0.28, -0.05]], rubble: [[0.08, 0.25]], rune: 0 }),
    ...ruin([0.18, 0.06, -0.17], 0.27, 0.13, [0, 0.4, -0.05]),
    ...stack(paint, [-0.19, 0.075, -0.17]),
    ...candle(paint, [-0.19, 0.172, -0.17], 0.06, 0.013),
    ...candle(paint, [0.24, 0.066, 0.13], 0.04),
    ...lifted(body, SOLE),
  ];
}

function stack(paint: Paint, at: Vec): Piece[] {
  return set(
    [paint.wine, paint.cloth, paint.hide].flatMap((color, k) => {
      const y = 0.018 + k * 0.033;
      const turn: Vec = [0, k * 0.5 - 0.3, 0];
      return set([slab(color, [0, 0, 0], [0.14, 0.032, 0.1]), slab('#dccba2', [0.006, 0, 0.004], [0.136, 0.022, 0.1]), ...metal(slab(paint.gold, [-0.05, 0, 0], [0.01, 0.034, 0.103]), slab(paint.gold, [0.04, 0, 0], [0.008, 0.034, 0.103]))], [0, y, 0], turn);
    }),
    at,
  );
}

export function matriarch(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#8f5f45';
  const pole: Vec = [0.05, 1, 0.03];
  const frame = frameOf({ hips: [0, 0.455, -0.02], lean: [0.34, -0.1, 0], look: [-0.24, -0.08, 0.06], feet: [[-0.08, 0, 0.05], [0.085, 0, -0.03]], toes: [-0.25, 0.4], hands: [[-0.18, 0.62, 0.3], [0.24, 0.6, 0.26]], elbows: [[-1, -0.7, -0.2], [1, -0.6, -0.3]], broad: 0.112 });
  const body = [
    ...trouser(frame, 0, { color: '#4a4552', boot: '#4e3728', robed: true, tall: 0.1 }),
    ...trouser(frame, 1, { color: '#4a4552', boot: '#4e3728', robed: true, tall: 0.1 }),
    ...frame.torso(bodice({ color: paint.cloth, wide: 0.98, belly: 0.01 })),
    ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.1, 0.09], hem: [0.18, 0.18], from: [0, 0.475, -0.015], to: [0, 0.045, 0.01], count: 28, seed: 9, stride: 0.02 }),
    ...tabard(paint, { from: [0, 0.475, 0.055], to: [0, 0.1, 0.175], wide: [0.14, 0.19], color: paint.cream, deep: 0.13, badge: 0.6 }),
    ...set(girdle(paint, 0, [0.112, 0.101], paint.leather, 0.034), [0, 0.476, -0.013], [0.08, 0, 0]),
    ...keys(paint, [0.09, 0.44, 0.08]),
    ...sleeve(frame.arms[0], { color: paint.cloth, cuff: paint.gold, skin, bell: 0.022 }),
    ...sleeve(frame.arms[1], { color: paint.cloth, cuff: paint.gold, skin, bell: 0.022 }),
    ...cape(paint, frame, { color: paint.crimson, long: 0.62, wide: 0.42, sway: 0.1, lift: 0.4, deep: 0.3, clasp: false }),
    ...frame.torso([...mantle(paint.crimson, paint.gold, 0.15, 0.085, 7), ...necklace(paint, 0.21, 0.02, 0.098)]),
    ...frame.head([...visage({ skin, hair: '#d9d3c6', mood: 'warm', iris: '#4a3018', age: 1, soft: true, slim: 0.95 }), ...hair('#d9d3c6', { layers: 1, long: 0.02, fringe: 1.0 }).slice(0, 3), ...wimple(paint)], 1.1),
    ...held(candlestaff(paint, -0.6, 0.34), frame.arms[0].end, pole),
    ...grasp(skin, frame.arms[0].end, pole, forward(frame.arms[0])),
    ...palm(skin, frame.arms[1].end, [0.25, 0.25, 1], [-0.1, 1, -0.2], true, 0.45),
    ...metal(set([tube(paint.gold, [0, 0, 0], [0, 0.02, 0], [0.018, 0.034, 0.04])], [0.247, 0.622, 0.29])[0]),
    ...candle(paint, [0.247, 0.638, 0.29], 0.07, 0.017),
    ...prayer(paint, [[-0.05, 0.44, 0.13], [-0.075, 0.36, 0.17], [-0.06, 0.28, 0.18], [-0.085, 0.2, 0.2]], 0.03),
  ];
  return [
    ...site(paint, { seed: 18, stones: [[0.0, 0.13, 0.18, 0.4], [-0.2, 0.09, 0.14, 0.7], [0.17, 0.12, 0.15, 1], [0.02, -0.21, 0.16, 0.3], [0.24, -0.04, 0.12, 2]], steps: [[-0.085, 0.03, 0.17, SOLE], [0.09, -0.04, 0.17, SOLE]], moss: [[-0.26, 0.02], [0.02, 0.27], [0.27, 0.06], [-0.1, -0.25]], grass: [[-0.14, 0.24], [0.27, -0.1]], rubble: [[0.1, 0.24]], rune: 0 }),
    ...block([-0.17, 0.115, -0.18], [0.17, 0.11, 0.12], [0, 0.5, 0], 1),
    ...[[-0.22, 0.17, -0.155, 0.05], [-0.18, 0.17, -0.18, 0.08], [-0.13, 0.17, -0.2, 0.035], [-0.155, 0.17, -0.145, 0.03], [0.21, 0.066, 0.17, 0.045], [0.245, 0.066, 0.13, 0.03], [0.17, 0.066, 0.215, 0.03], [-0.22, 0.066, 0.16, 0.05]].flatMap(([x, y, z, tall]) => candle(paint, [x, y, z], tall, 0.0125)),
    ...ruin([0.18, 0.06, -0.17], 0.14, 0.12, [0, 0.4, -0.1]),
    ...flower('#e9e4f2', [-0.17, 0.066, 0.2], 1),
    ...lifted(body, SOLE),
  ];
}

function keys(paint: Paint, at: Vec): Piece[] {
  const [x, y, z] = at;
  return metal(tube(paint.gold, [x, y, z], [x, y + 0.03, z - 0.01], [0.004, 0.004]), ...[-1, 0, 1].flatMap((k) => [tube(k ? paint.steel : paint.pale, [x, y, z], [x + k * 0.018, y - 0.055, z + 0.02], [0.004, 0.004]), bead(k ? paint.steel : paint.pale, [x + k * 0.018 + 0.005, y - 0.052, z + 0.02], [0.016, 0.012, 0.006])]), bead(shade(paint.gold, 1.05), [x, y + 0.002, z], [0.024, 0.024, 0.01]));
}
