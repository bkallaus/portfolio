import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { type Piece, ring, type Vec } from '../../avatars/piece.ts';
import { along, metal, set } from '../kit.ts';
import { bones } from '../parts.ts';
import { bellmaul, greataxe, halo } from './arms.ts';
import { cuirass, greave, mailskirt, pauldron, tassets, vambrace } from './armour.ts';
import { apron, bandage, bodice, girdle, mantle, hood, pouch, prayer, skirt, sleeve, smooth, token } from './cloth.ts';
import { hair, visage } from './face.ts';
import { facing, frameOf, held, lifted, minus, plus, scaled, span } from './frame.ts';
import { cape, gauntlets, hands } from './garb.ts';
import { block, candle, plaque, ruin, site, SOLE } from './ground.ts';
import { sorrowmask } from './helms.ts';
import { paintOf } from './paint.ts';

export function chain(color: string, path: readonly Vec[], size = 0.024): Piece[] {
  const points = smooth(path, 12);
  const links: Vec[] = [points[0]];
  for (const point of points) if (span(point, links[links.length - 1]) > size * 0.68) links.push(point);
  return metal(
    ...links.slice(1).map((point, k) => {
      const way = minus(point, links[k]);
      const [x, y, z] = facing(way, [0, 0, 1]);
      return set([ring(k % 2 ? color : shade(color, 0.82), [0, 0, 0], [size * 0.74, size * 1.16, size * 0.62], [0, k % 2 ? 1.35 : 0.2, 0])], along(links[k], point, 0.5), [x, y, z])[0];
    }),
  );
}

export function penitent(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#b98360';
  const low: Vec = [0.12, 0.58, 0.21];
  const high: Vec = [-0.18, 0.77, 0.17];
  const way = minus(high, low);
  const frame = frameOf({ hips: [0, 0.475, 0], lean: [0.08, 0.2, 0.05], look: [0.1, -0.15, -0.08], feet: [[-0.12, 0, -0.09], [0.14, 0, 0.1]], toes: [-0.75, 0.3], hands: [high, low], elbows: [[-1, 0.0, -0.2], [0.9, -0.5, -0.4]], broad: 0.145 });
  const shoulder = (k: 0 | 1): Piece[] => {
    const top = plus(frame.arms[k].top, scaled(minus(frame.spot([k ? 0.13 : -0.13, 0.32, -0.02]), frame.arms[k].top), 0.8));
    return [[-0.02, 0.05, -0.02], [0.016, 0.034, 0.006], [0.0, 0.065, 0.02], [-0.03, 0.028, 0.026]].flatMap(([x, tall, z]) => candle(paint, plus(top, [x, 0.018, z]), tall, 0.0115));
  };
  const iron = '#6b6a70';
  const body = [
    ...greave(paint, frame, 0),
    ...greave(paint, frame, 1),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.deep, top: [0.092, 0.076], hem: [0.175, 0.15], from: [0, 0.01, 0], to: [0.01, -0.29, -0.01], gap: [0.55, 5.73], count: 19, seed: 5, ragged: 0.12 }),
      ...bodice({ color: paint.deep, wide: 1.06 }),
      ...apron(paint.cloth, paint.gold, [0, -0.005, 0.088], [0.01, -0.28, 0.13], [0.09, 0.12]),
      ...girdle(paint, 0.004, [0.104, 0.084], paint.leather, 0.04),
      ...chain(iron, [[-0.115, 0.27, 0.03], [-0.07, 0.2, 0.09], [0.0, 0.13, 0.099], [0.07, 0.06, 0.086], [0.108, 0.01, 0.03]], 0.034),
      ...chain(iron, [[0.115, 0.27, 0.03], [0.07, 0.2, 0.093], [0.0, 0.135, 0.108], [-0.07, 0.06, 0.09], [-0.108, 0.01, 0.03]], 0.034),
      ...metal(ring(paint.gold, [0, 0.135, 0.108], [0.066, 0.066, 0.02])),
      ...token(paint, [0, 0.135, 0.112], 0.042),
      ...chain(paint.gold, [[-0.1, 0.0, 0.03], [-0.11, -0.08, 0.075], [-0.06, -0.12, 0.13], [-0.02, -0.07, 0.115], [0, 0, 0.09]], 0.022),
    ]),
    ...frame.torso(mantle(paint.wine, paint.gold, 0.15, 0.085, 3)),
    ...frame.head([...hood(paint.wine), ...sorrowmask(paint), ...set(halo(paint, 0.098, 13, 0.07, -1.9, 3.8), [0, 0.02, -0.045], [-0.1, 0, 0])], 1.12),
    ...sleeve(frame.arms[0], { color: paint.deep, skin, rolled: true }),
    ...sleeve(frame.arms[1], { color: paint.deep, skin, rolled: true }),
    ...bandage(frame.arms[0], '#cbbd9c', 0.42, 0.84, 0.078),
    ...bandage(frame.arms[1], '#cbbd9c', 0.42, 0.84, 0.078),
    ...shoulder(0),
    ...shoulder(1),
    ...held(greataxe(paint, 0.56), low, way, [0.1, 0, 1]),
    ...hands(skin, frame, [way, way]),
    ...prayer(paint, [[0.1, 0.48, 0.07], [0.16, 0.42, 0.12], [0.17, 0.33, 0.11], [0.22, 0.27, 0.14]], 0.032),
    ...prayer(paint, [[-0.1, 0.47, 0.06], [-0.15, 0.4, 0.1], [-0.17, 0.33, 0.09]], 0.028),
  ];
  return [
    ...site(paint, { seed: 5, stones: [[0.0, 0.03, 0.17, 0.4], [-0.07, 0.19, 0.17, 0.7], [-0.21, 0.07, 0.13, 2], [0.04, -0.19, 0.17, 0.3], [0.21, -0.1, 0.14, 1]], steps: [[-0.13, -0.08, 0.2, SOLE], [0.15, 0.12, 0.21, SOLE]], moss: [[-0.24, 0.12], [0.03, 0.27], [0.27, 0.05], [-0.27, -0.04]], grass: [[-0.18, 0.21], [0.27, 0.0], [-0.02, -0.27]], rubble: [[-0.17, 0.2], [0.06, 0.23], [0.17, -0.2]], rune: 1 }),
    ...block([-0.17, 0.12, -0.19], [0.17, 0.12, 0.13], [0.05, 0.5, 0.1], 0.94),
    ...[[-0.21, 0.18, -0.16, 0.06], [-0.17, 0.18, -0.19, 0.04], [-0.12, 0.178, -0.21, 0.055], [0.25, 0.068, -0.05, 0.035], [0.23, 0.068, -0.02, 0.05]].flatMap(([x, y, z, tall]) => candle(paint, [x, y, z], tall, 0.012)),
    ...bones([[[-0.02, 0.09, 0.2], 0.3], [[0.24, 0.084, 0.13], 0.6]], 0.78),
    ...lifted(body, SOLE),
  ];
}

export function bellringer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const right: Vec = [-0.12, 0.62, 0.2];
  const left: Vec = [0.12, 0.55, 0.25];
  const way = minus(left, right);
  const frame = frameOf({ hips: [-0.01, 0.46, 0], lean: [0.16, 0.38, -0.06], look: [-0.04, 0.05, 0.05], feet: [[-0.16, 0, -0.06], [0.15, 0, 0.07]], toes: [-0.65, 0.55], hands: [right, left], elbows: [[-1, -0.2, -0.3], [0.9, -0.6, -0.5]], broad: 0.138 });
  const body = [
    ...greave(paint, frame, 0, { knee: 'star' }),
    ...greave(paint, frame, 1, { knee: 'plain' }),
    ...frame.torso([...mailskirt(paint, 0.17, 0.15), ...cuirass(paint, { crest: 'lion' }), ...girdle(paint, 0.004, [0.112, 0.094], paint.wine), ...tassets(paint, [-1.45, -0.5, 0.5, 1.45], 1.02), ...pouch(paint.hide, [0.1, -0.02, -0.06], 2.3)]),
    ...cape(paint, frame, { color: paint.crimson, long: 0.52, wide: 0.44, sway: -0.35, torn: 0.14, lift: 0.36 }),
    ...vambrace(paint, frame.arms[0]),
    ...vambrace(paint, frame.arms[1]),
    ...pauldron(paint, frame, 0, { badge: 'star', size: 1.1 }),
    ...pauldron(paint, frame, 1, { badge: 'wing', size: 1.04 }),
    ...frame.head([...visage({ skin: '#7d4f38', hair: '#1d1512', mood: 'stern', iris: '#8a5a2c', soft: true }), ...hair('#d9d2c2', { long: 0.034, wide: 0.024, count: 15, fringe: 1.0, wave: 0.9 }), ...set(halo(paint, 0.092, 13, 0.06, -1.7, 3.4), [0, 0.03, -0.05], [-0.12, 0, 0])], 1.1),
    ...held(bellmaul(paint, 0.52), right, way, [0, 0.4, 1]),
    ...gauntlets(paint, frame, [way, way]),
    ...prayer(paint, [[-0.02, 0.44, 0.12], [-0.05, 0.36, 0.16], [-0.03, 0.29, 0.15], [-0.06, 0.22, 0.17]], 0.034),
  ];
  return [
    ...site(paint, { seed: 2, stones: [[0.0, 0.0, 0.17, 0.4], [0.02, 0.19, 0.19, 0.7], [-0.17, 0.13, 0.15, 2], [0.04, -0.19, 0.17, 0.3], [0.22, -0.09, 0.14, 1], [-0.13, -0.2, 0.13, 0.5]], steps: [[-0.17, -0.05, 0.2, SOLE], [0.16, 0.09, 0.2, SOLE]], moss: [[-0.25, 0.09], [0.14, 0.24], [0.27, -0.02], [-0.05, -0.27]], grass: [[-0.1, 0.25], [0.25, 0.09], [-0.24, -0.13]], rubble: [[-0.1, 0.22], [0.23, 0.17], [0.13, -0.24]], rune: 1 }),
    ...ruin([-0.2, 0.06, -0.17], 0.16, 0.12, [0.05, 0.4, 0.14]),
    ...plaque(paint, [0.03, 0.0915, 0.19], 0.3),
    ...lifted(body, SOLE),
  ];
}
