import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import { arrow, planted, quiver, sunbow, wingtip } from './arms.ts';
import { cuirass, greave, pauldron, tassets } from './armour.ts';
import { bodice, girdle, hood, mantle, necklace, pouch, prayer, skirt, sleeve, token, trouser } from './cloth.ts';
import { beard, bun, hair, visage } from './face.ts';
import { frameOf, held, lifted, minus, scaled, span, unit } from './frame.ts';
import { baldric, hands } from './garb.ts';
import { block, candle, flower, ruin, site, SOLE } from './ground.ts';
import { circlet } from './helms.ts';
import { type Paint, paintOf } from './paint.ts';

const wingedquiver = (paint: Paint): Piece[] => [...quiver(paint, 10), ...set(wingtip(paint, 1, 0.24, 6), [0.036, 0.075, 0.0], [0, -0.3, 0]), ...set(wingtip(paint, -1, 0.24, 6), [-0.036, 0.075, 0.0], [0, 0.3, 0])];

export function sunarcher(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#e3b792';
  const bow: Vec = [0.36, 0.88, 0.2];
  const draw: Vec = [-0.09, 0.8, 0.13];
  const aim = minus(bow, draw);
  const frame = frameOf({ hips: [0, 0.49, 0], lean: [0.02, -0.28, 0.1], look: [-0.08, 0.95, 0], feet: [[-0.13, 0, -0.02], [0.13, 0, 0.06]], toes: [-0.5, 0.75], hands: [draw, bow], elbows: [[-1, 0.25, -0.35], [0.5, -1, -0.2]], broad: 0.13 });
  const locks = '#b4853a';
  const body = [
    ...greave(paint, frame, 0, { thin: 0.92 }),
    ...greave(paint, frame, 1, { thin: 0.92 }),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.09, 0.075], hem: [0.165, 0.145], from: [0, 0.01, 0], to: [-0.02, -0.25, -0.01], gap: [0.35, 5.93], count: 20, seed: 2 }),
      ...cuirass(paint, { slim: 0.92, crest: 'star' }),
      ...baldric(paint.leather, -1, 0.96),
      ...girdle(paint, 0.004, [0.104, 0.088]),
      ...tassets(paint, [-1.2, 1.2], 0.92),
      ...pouch(paint.hide, [0.045, -0.035, 0.1], 0.35, 0.9),
      ...set(wingedquiver(paint), [-0.03, 0.2, -0.135], [-0.08, Math.PI, 0.35], 1),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, brace: paint.hide }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, brace: paint.hide }),
    ...pauldron(paint, frame, 1, { badge: 'wing', size: 0.94 }),
    ...frame.torso(mantle(paint.cloth, paint.gold, 0.135, 0.075, 2)),
    ...frame.head([...visage({ skin, hair: '#a87a35', mood: 'calm', iris: '#3f7fb0', soft: true }), ...hair(locks, { long: 0.042, fringe: 1.1 }), ...bun(locks, [0, 0.05, -0.085], 0.062), ...circlet(paint)], 1.1),
    ...held(sunbow(paint, span(bow, draw) - 0.01, 0.74), bow, [-0.12, 1, 0.1], aim),
    ...held(arrow(paint, span(bow, draw) + 0.05, true), draw, aim, [0, 1, 0]),
    ...hands(skin, frame, [[0.1, 1, 0], [-0.12, 1, 0.1]]),
  ];
  return [
    ...site(paint, { seed: 7, stones: [[0, 0.05, 0.16, 0.4], [-0.06, 0.2, 0.17, 0.7], [-0.22, 0.1, 0.13, 2], [0.02, -0.17, 0.17, 0.3], [0.22, -0.09, 0.14, 1]], steps: [[-0.14, -0.01, 0.19, SOLE], [0.15, 0.08, 0.2, SOLE]], moss: [[-0.24, 0.14], [0.05, 0.26], [0.27, 0.0], [0.05, -0.26]], grass: [[-0.15, 0.24], [0.26, 0.12], [-0.1, -0.25]], rubble: [[0.1, 0.22], [-0.25, 0.02], [0.13, -0.22]], rune: 1 }),
    ...ruin([-0.17, 0.06, -0.19], 0.2, 0.12, [0.0, 0.4, 0.1]),
    ...[[0.22, 0.14, 0.2], [0.24, 0.1, 0.35], [0.19, 0.18, 0.05]].flatMap(([x, z, tilt]) => planted(paint, [x, 0.07, z], [tilt, 1, 0.12])),
    ...flower('#c4d2f4', [-0.2, 0.066, 0.19], 1),
    ...lifted(body, SOLE),
  ];
}

export function kneeler(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const skin = '#9a6547';
  const bow: Vec = [0.25, 0.5, 0.27];
  const up: Vec = [0.35, 1, 0.05];
  const nocked: Vec = [-0.27, 0.72, 0.1];
  const shaft: Vec = [-0.35, 1, 0.1];
  const frame = frameOf({ hips: [-0.01, 0.31, -0.03], lean: [0.05, 0.12, -0.02], look: [-0.16, -0.35, 0.05], feet: [[-0.13, 0.03, -0.25], [0.12, 0, 0.16]], toes: [-0.25, 0.25], pitch: [1.0, 0], knees: [[-0.25, -1, 0.7], [0.25, 1, 0.6]], hands: [nocked, bow], elbows: [[-1, -0.7, 0], [0.9, -0.5, -0.2]], broad: 0.135 });
  const body = [
    ...trouser(frame, 0, { color: '#4a463f', boot: paint.leather, wrap: '#a0906f' }),
    ...greave(paint, frame, 1),
    ...frame.torso([
      ...skirt({ color: paint.deep, trim: paint.gold, top: [0.094, 0.078], hem: [0.17, 0.17], from: [0, 0.01, 0], to: [-0.02, -0.17, -0.03], gap: [1.0, 5.6], count: 16, seed: 3 }),
      ...bodice({ color: paint.deep, wide: 1.05 }),
      ...girdle(paint, 0.004, [0.108, 0.088], paint.leather, 0.036),
      ...necklace(paint, 0.2, 0.0, 0.085),
      ...baldric(paint.hide, -1),
      ...pouch(paint.hide, [0.09, -0.03, 0.05], 1.0),
      ...set(quiver(paint, 9), [0.11, 0.0, -0.1], [-0.45, Math.PI, -0.5], 1),
      ...token(paint, [-0.055, 0.225, 0.088], 0.04),
    ]),
    ...sleeve(frame.arms[0], { color: paint.cream, skin, brace: paint.leather }),
    ...sleeve(frame.arms[1], { color: paint.cream, skin, brace: paint.leather }),
    ...pauldron(paint, frame, 0, { badge: 'star', size: 0.94 }),
    ...frame.torso(mantle(paint.cloth, paint.gold, 0.155, 0.09, 5)),
    ...frame.head([...set(hood(paint.cloth), [0, 0.002, 0], [0, 0, 0], 0.95), ...visage({ skin, hair: '#1e1614', mood: 'warm', iris: '#7a5a30', age: 1 }), ...beard('#2a1f1b', 0.075)], 1.1),
    ...held(sunbow(paint, 0.115, 0.66), bow, up, [0.75, -0.2, 0.7]),
    ...held(arrow(paint, 0.4, true), minusHalf(nocked, shaft, 0.12), shaft),
    ...hands(skin, frame, [shaft, up]),
    ...prayer(paint, [[-0.05, 0.31, 0.06], [-0.07, 0.25, 0.12], [-0.05, 0.19, 0.12], [-0.07, 0.12, 0.15]], 0.03),
  ];
  return [
    ...site(paint, { seed: 8, stones: [[0.0, 0.0, 0.18, 0.4], [-0.08, 0.2, 0.17, 0.7], [-0.21, 0.06, 0.15, 2], [0.03, -0.2, 0.17, 0.3], [0.22, -0.02, 0.15, 1]], steps: [[0.13, 0.19, 0.19, SOLE], [-0.09, -0.02, 0.17, SOLE], [-0.13, -0.24, 0.13, SOLE]], moss: [[-0.25, 0.12], [0.02, 0.27], [0.27, 0.1], [0.12, -0.25]], grass: [[-0.16, 0.24], [0.27, 0.03], [-0.27, -0.03]], rubble: [[-0.02, 0.25], [0.24, -0.1]], rune: 1 }),
    ...ruin([0.18, 0.06, -0.17], 0.14, 0.13, [0.0, 0.4, -0.06]),
    ...block([-0.23, 0.1, -0.08], [0.09, 0.09, 0.12], [0.05, 0.3, 0.12], 0.94),
    ...candle(paint, [-0.23, 0.145, -0.08], 0.05),
    ...[[-0.21, 0.13, -0.2], [-0.23, 0.08, -0.35], [-0.18, 0.18, -0.06]].flatMap(([x, z, tilt]) => planted(paint, [x, 0.07, z], [tilt, 1, 0.12])),
    ...lifted(body, SOLE),
  ];
}

const minusHalf = (at: Vec, way: Vec, back: number): Vec => minus(at, scaled(unit(way), back));
