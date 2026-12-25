import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, type Vec } from '../../avatars/piece.ts';
import { around, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { tabard } from './armour.ts';
import { bodice, cord, freckled, girdle, grasp, forward, necklace, palm, pouch, prayer, skirt, sleeve, trouser } from './cloth.ts';
import { beard, braid, hair, visage } from './face.ts';
import { frameOf, held, lifted } from './frame.ts';
import { hands } from './garb.ts';
import { flower, ruin, site, SOLE } from './ground.ts';
import { strawhat } from './hats.ts';
import { paintOf } from './paint.ts';
import { basket, goose, pitchfork, scythe, sheaf, turnip } from './tools.ts';

const barley = (spots: readonly (readonly [number, number])[]): Piece[] =>
  spots.flatMap(([x, z], k) => {
    const top: Vec = [x + 0.012 * Math.sin(k * 2), 0.2 + (k % 3) * 0.022, z + 0.01 * Math.cos(k * 3)];
    return [tube('#b89545', [x, 0.06, z], top, [0.003, 0.003]), ...[0, 1, 2, 3].map((n) => bead(n % 2 ? '#d3ad57' : '#c09a45', [top[0] + 0.004 * Math.sin(n * 2.6), top[1] + n * 0.011, top[2]], [0.013, 0.018, 0.013]))];
  });

export function reaper(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#e2b08a';
  const pole: Vec = [0.05, 1, 0.02];
  const locks = '#a4672f';
  const frame = frameOf({ hips: [0.015, 0.5, 0], lean: [0.0, 0.12, -0.05], look: [-0.06, 0.1, 0.08], feet: [[-0.1, 0, 0.06], [0.1, 0, -0.05]], toes: [-0.35, 0.4], hands: [[-0.26, 0.64, 0.14], [0.12, 0.6, 0.17]], elbows: [[-1, -0.6, -0.3], [1, -0.7, -0.3]], broad: 0.12 });
  const body = [
    ...trouser(frame, 0, { color: '#5a4a44', boot: paint.leather, robed: true }),
    ...trouser(frame, 1, { color: '#5a4a44', boot: paint.leather, robed: true }),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.092, 0.078], hem: [0.18, 0.165], from: [0, 0.012, 0], to: [0.02, -0.33, -0.005], count: 26, seed: 7, stride: 0.03 }),
      ...bodice({ color: paint.cream, wide: 0.96, collar: shade(paint.cream, 0.9) }),
      ...bodice({ color: paint.crimson, wide: 0.985 }).slice(0, 1).map((p) => ({ ...p, size: [p.size[0], p.size[1] * 0.56, p.size[2] * 1.03] as Vec, at: [0, 0.075, 0.001] as Vec })),
      ...[0, 1, 2, 3].flatMap((k) => [-1, 1].map((s) => tube(paint.gold, [s * 0.016, 0.05 + k * 0.03, 0.0775 + k * 0.0012], [-s * 0.016, 0.074 + k * 0.03, 0.079 + k * 0.0012], [0.003, 0.003]))),
      ...tabard(paint, { from: [0, 0.012, 0.05], to: [0.012, -0.27, 0.185], wide: [0.15, 0.2], color: paint.cream, hem: paint.cloth, badge: 0, deep: 0.16 }),
      ...girdle(paint, 0.012, [0.099, 0.086], paint.leather, 0.028),
      ...necklace(paint, 0.21, 0.03, 0.08),
      ...pouch(paint.hide, [-0.088, -0.01, 0.052], -1),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, rolled: true }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, rolled: true }),
    ...frame.head([...visage({ skin, hair: '#8a5226', mood: 'warm', iris: '#5c8a4a', soft: true }), ...freckled(skin, 6), ...hair(locks, { long: 0.045, fringe: 1.0, layers: 1 }), ...braid(locks, [[-0.05, -0.02, -0.03], [-0.062, -0.07, 0.0], [-0.056, -0.12, 0.035], [-0.052, -0.18, 0.05]], 0.032, paint.crimson), ...braid(locks, [[0.05, -0.02, -0.03], [0.062, -0.07, 0.0], [0.056, -0.12, 0.035], [0.052, -0.18, 0.05]], 0.032, paint.crimson), ...set(strawhat(paint), [0, 0.0, -0.004], [-0.14, 0, 0.05])], 1.1),
    ...held(scythe(paint), frame.arms[0].end, pole, [-0.3, 0, 1]),
    ...sheaf([0.17, 0.66, 0.16], [0.42, 1, -0.05], 1.05),
    ...hands(skin, frame, [pole, [0.42, 1, -0.05]]),
  ];
  return [
    ...site(paint, { seed: 15, earth: '#56442c', stones: [[0.0, 0.0, 0.15, 0.4], [-0.02, 0.2, 0.16, 0.7], [-0.23, 0.03, 0.12, 1]], steps: [[-0.11, 0.08, 0.18, SOLE], [0.11, -0.04, 0.18, SOLE]], moss: [[-0.2, 0.17], [0.09, 0.26], [-0.24, -0.08], [0.02, -0.26]], grass: [[-0.12, 0.25], [0.14, 0.23], [-0.27, 0.07]], rubble: [[0.06, 0.2]], rune: 1 }),
    ...barley([[0.22, 0.05], [0.25, 0.0], [0.2, 0.0], [0.24, 0.09], [0.26, -0.05], [0.21, -0.07], [0.17, -0.14], [0.22, -0.13], [0.13, -0.19], [0.18, -0.2], [0.08, -0.23], [0.26, 0.05], [0.12, -0.25], [0.2, 0.13]]),
    ...ruin([-0.15, 0.06, -0.19], 0.18, 0.12, [0, 0.4, 0.1]),
    ...flower('#c8453a', [0.2, 0.066, 0.17], 1.2),
    ...flower('#c8453a', [-0.17, 0.066, 0.22], 1),
    ...flower('#c4d2f4', [0.24, 0.066, 0.14], 1),
    ...lifted(body, SOLE),
  ];
}

export function gooseherd(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#a86f4c';
  const pole: Vec = [-0.1, 1, -0.05];
  const frame = frameOf({ hips: [-0.01, 0.49, 0], lean: [0.06, -0.1, 0.03], look: [0.12, 0.35, -0.06], feet: [[-0.12, 0, -0.03], [0.11, 0, 0.09]], toes: [-0.45, 0.35], hands: [[-0.27, 0.68, 0.12], [0.24, 0.53, 0.2]], elbows: [[-1, -0.6, -0.4], [0.9, -0.7, -0.5]], broad: 0.13 });
  const body = [
    ...trouser(frame, 0, { color: '#6b5b45', boot: '#4e3728', wrap: '#b5a684' }),
    ...trouser(frame, 1, { color: '#6b5b45', boot: '#4e3728', wrap: '#b5a684' }),
    ...frame.torso([
      ...skirt({ color: '#7d6f55', trim: paint.cloth, top: [0.108, 0.098], hem: [0.156, 0.146], from: [0, 0.015, 0], to: [0, -0.15, 0], count: 22, seed: 8 }),
      ...bodice({ color: '#7d6f55', wide: 1.06, belly: 0.026, collar: paint.cream }),
      ...[-1, 1].flatMap((s) => tubeStrap(shade(paint.cloth, 0.9), s)),
      ...girdle(paint, 0.02, [0.121, 0.118], paint.leather, 0.036),
      ...necklace(paint, 0.2, -0.005, 0.1),
      ...pouch(paint.hide, [-0.1, 0.0, 0.07], -0.9, 1.1),
      ...prayer(paint, [[0.03, 0.02, 0.122], [0.045, -0.05, 0.178], [0.03, -0.1, 0.195], [0.04, -0.15, 0.215]], 0.03),
      ...set(turnip([0, 0, 0], 0.045), [-0.082, 0.03, 0.105], [0.3, 0, 0.5]),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cloth, skin, rolled: true }),
    ...sleeve(frame.arms[1], { color: paint.cloth, skin, rolled: true }),
    ...frame.head([...visage({ skin, hair: '#d6cfc0', mood: 'glee', iris: '#5a3a20', age: 1, slim: 1.04 }), ...hair('#cfc7b7', { long: 0.036, fringe: 1.15, layers: 1 }), ...beard('#d6cfc0', 0.022, 1.2), ...set(strawhat(paint, paint.crimson), [0, 0.002, -0.004], [-0.2, 0, -0.06])], 1.12),
    ...held(pitchfork(paint, -0.6, 0.46), frame.arms[0].end, pole, [0, 0, 1]),
    ...grasp(skin, frame.arms[0].end, pole, forward(frame.arms[0])),
    ...palm(skin, frame.arms[1].end, [-0.7, -0.05, 0.6], [0.1, 1, 0.2], true, 0.6),
    ...set(basket('#9a7544', 0.2), [0.24, 0.5, 0.21]),
    ...cord('#8a6638', [[0.15, 0.55, 0.21], [0.17, 0.65, 0.2], [0.24, 0.7, 0.19], [0.31, 0.65, 0.2], [0.33, 0.55, 0.21]], 0.0095, 0.0095, 5),
    ...[[0.2, 0.57, 0.24, 0.058], [0.28, 0.572, 0.24, 0.054], [0.24, 0.578, 0.17, 0.06], [0.3, 0.57, 0.18, 0.046]].flatMap(([x, y, z, size], k) => turnip([x, y, z], size, k % 2 ? '#c0762f' : '#a4577c')),
  ];
  return [
    ...site(paint, { seed: 16, earth: '#56442c', stones: [[0.02, 0.0, 0.16, 0.4], [-0.22, 0.05, 0.13, 0.7], [0.02, -0.21, 0.16, 1]], steps: [[-0.13, -0.05, 0.19, SOLE], [0.11, 0.1, 0.19, SOLE]], moss: [[-0.25, 0.1], [0.27, 0.05], [0.13, -0.25], [0.05, 0.27]], grass: [[0.02, 0.24], [0.26, 0.12], [-0.26, -0.03], [-0.22, 0.17]], rubble: [[0.24, -0.06], [-0.03, 0.18]] }),
    ...goose([-0.13, 0.068, 0.18], 0.55, 1.12),
    ...goose([0.2, 0.068, -0.14], -2.1, 0.95),
    ...ruin([-0.15, 0.06, -0.19], 0.13, 0.12, [0, 0.4, 0.1]),
    ...turnip([0.21, 0.085, 0.19], 0.05),
    ...flower('#e9e4f2', [0.25, 0.066, 0.0], 1.1),
    ...around(5, (a, k) => bead('#d9b765', [-0.05 + Math.sin(a) * (0.02 + k * 0.004), 0.071, 0.245 + Math.cos(a) * 0.018], [0.009, 0.006, 0.007], [0, a, 0])),
    ...lifted(body, SOLE),
  ];
}

const tubeStrap = (color: string, s: number): Piece[] => cord(color, [[s * 0.066, 0.03, 0.115], [s * 0.062, 0.15, 0.108], [s * 0.072, 0.27, 0.066], [s * 0.07, 0.315, -0.01], [s * 0.03, 0.2, -0.09], [-s * 0.05, 0.04, -0.09]], 0.0115, 0.0115, 5);
