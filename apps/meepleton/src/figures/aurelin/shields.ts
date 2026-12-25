import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { bones } from '../parts.ts';
import { dawnwall, roundel, starmace, sword } from './arms.ts';
import { cuirass, greave, mailskirt, pauldron, tabard, tassets, vambrace } from './armour.ts';
import { girdle, pouch, prayer, skirt } from './cloth.ts';
import { braid, hair, visage } from './face.ts';
import { frameOf, held, lifted } from './frame.ts';
import { cape, gauntlets } from './garb.ts';
import { block, candle, flower, ruin, site, SOLE } from './ground.ts';
import { circlet, sunhelm } from './helms.ts';
import { paintOf } from './paint.ts';

export function sentinel(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const mace: Vec = [-0.7, 0.75, 0.42];
  const frame = frameOf({ hips: [0, 0.482, 0], lean: [0.1, 0.22, 0.02], look: [-0.04, -0.12, 0], feet: [[-0.135, 0, -0.07], [0.115, 0, 0.09]], toes: [-0.55, 0.25], hands: [[-0.33, 0.84, 0.11], [0.2, 0.52, 0.17]], elbows: [[-0.9, -0.5, -0.2], [0.8, -0.8, -0.2]], broad: 0.142 });
  const body = [
    ...greave(paint, frame, 0, { knee: 'star' }),
    ...greave(paint, frame, 1, { knee: 'star' }),
    ...frame.torso([...mailskirt(paint), ...cuirass(paint, { crest: 'rays' }), ...girdle(paint, 0.004, [0.112, 0.094]), ...tassets(paint, [-1.5, -0.62, 0.62, 1.5]), ...tabard(paint, { from: [0, -0.005, 0.08], to: [-0.02, -0.28, 0.1], wide: [0.086, 0.12], sway: -0.1 }), ...pouch(paint.hide, [-0.1, -0.02, -0.06], -2.2)]),
    ...cape(paint, frame, { color: paint.cloth, long: 0.6, wide: 0.42, sway: -0.12 }),
    ...vambrace(paint, frame.arms[0]),
    ...vambrace(paint, frame.arms[1]),
    ...pauldron(paint, frame, 0, { badge: 'star', size: 1.06 }),
    ...pauldron(paint, frame, 1, { badge: 'lion', size: 1.06 }),
    ...frame.head(sunhelm(paint), 1.06),
    ...held(starmace(paint), frame.arms[0].end, mace, [0.4, 0, 1]),
    ...gauntlets(paint, frame, [mace, [0.1, 1, 0]]),
    ...held(dawnwall(paint), [0.235, 0.41, 0.235], [0, 1, -0.06], [0.42, 0, 1]),
    ...prayer(paint, [[-0.115, 0.5, 0.07], [-0.17, 0.44, 0.12], [-0.19, 0.36, 0.11], [-0.24, 0.31, 0.14]], 0.03),
  ];
  return [
    ...site(paint, { seed: 1, stones: [[-0.02, 0.02, 0.17, 0.4], [-0.05, 0.2, 0.16, 1.2], [-0.2, 0.09, 0.14, 2], [0.03, -0.17, 0.18, 0.3], [0.21, -0.07, 0.15, 1], [-0.15, -0.2, 0.13, 2.2]], steps: [[-0.14, -0.05, 0.2, SOLE], [0.12, 0.11, 0.22, SOLE]], moss: [[-0.22, 0.17], [0.12, 0.25], [0.25, 0.05], [-0.25, -0.05], [0.02, -0.26]], grass: [[-0.23, 0.13], [0.06, 0.26], [0.24, -0.15], [-0.05, -0.24]], rubble: [[-0.13, 0.22], [0.25, 0.13], [-0.04, 0.27], [-0.24, 0.02]], rune: 1 }),
    ...ruin([0.15, 0.06, -0.2], 0.24, 0.12, [-0.05, 0.4, -0.1]),
    ...bones([[[-0.2, 0.084, 0.2], -0.5]], 0.8),
    ...candle(paint, [0.24, 0.066, -0.11], 0.05),
    ...candle(paint, [0.265, 0.066, -0.07], 0.03),
    ...lifted(body, SOLE),
  ];
}

export function lionheart(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const edge: Vec = [-0.82, 0.42, 0.36];
  const locks = '#b0693a';
  const frame = frameOf({ hips: [0.01, 0.5, 0.0], lean: [0.12, 0.34, -0.05], look: [-0.06, -0.3, 0.03], feet: [[-0.17, 0, -0.1], [0.12, 0.1, 0.12]], toes: [-0.7, 0.2], hands: [[-0.33, 0.56, 0.14], [0.27, 0.83, 0.17]], elbows: [[-0.6, -0.5, -0.7], [0.8, -0.8, 0]], broad: 0.13 });
  const body = [
    ...greave(paint, frame, 0, { thin: 0.94, knee: 'plain' }),
    ...greave(paint, frame, 1, { thin: 0.94, knee: 'lion' }),
    ...frame.torso([
      ...skirt({ color: paint.crimson, trim: paint.gold, top: [0.092, 0.076], hem: [0.17, 0.15], from: [0, 0.01, 0], to: [-0.015, -0.24, -0.02], gap: [0.75, 5.5], count: 17, seed: 2 }),
      ...cuirass(paint, { slim: 0.93 }),
      ...girdle(paint, 0.004, [0.104, 0.088]),
      ...tassets(paint, [-1.25, 1.25], 0.95),
      ...pouch(paint.hide, [0.095, -0.03, -0.045], 2.1),
    ]),
    ...vambrace(paint, frame.arms[0]),
    ...vambrace(paint, frame.arms[1]),
    ...pauldron(paint, frame, 0, { badge: 'wing' }),
    ...pauldron(paint, frame, 1, { badge: 'star', size: 0.96 }),
    ...cape(paint, frame, { color: paint.cloth, long: 0.46, wide: 0.36, sway: -0.3, lift: 0.4 }),
    ...frame.head([...visage({ skin: '#d9a57e', hair: '#8d4f2b', mood: 'shout', iris: '#4a8f6a', soft: true }), ...hair(locks, { long: 0.045, count: 15, fringe: 1.05 }), ...circlet(paint), ...braid(locks, [[-0.02, -0.02, -0.066], [-0.045, -0.06, -0.09], [-0.09, -0.09, -0.11], [-0.14, -0.1, -0.12], [-0.18, -0.13, -0.13], [-0.21, -0.18, -0.12]], 0.036, paint.gold)], 1.12),
    ...held(sword(paint, 0.4), frame.arms[0].end, edge, [0.3, 0.3, 1]),
    ...gauntlets(paint, frame, [edge, [0.1, 1, 0.1]]),
    ...held(roundel(paint, 0.35), [0.3, 0.84, 0.235], [-0.08, 1, -0.12], [0.35, 0.05, 1]),
    ...prayer(paint, [[0.02, 0.5, 0.11], [0.0, 0.42, 0.15], [-0.03, 0.35, 0.135], [-0.02, 0.27, 0.16]], 0.032),
  ];
  return [
    ...site(paint, { seed: 3, stones: [[-0.03, 0.08, 0.16, 0.9], [-0.18, 0.13, 0.15, 0.2], [0.0, -0.13, 0.17, 1.3], [0.2, -0.09, 0.16, 2], [-0.05, 0.24, 0.12, 0.5]], steps: [[-0.17, -0.09, 0.2, SOLE]], moss: [[-0.24, 0.06], [0.02, 0.26], [0.26, -0.02], [0.1, -0.24], [-0.1, -0.25]], grass: [[-0.13, 0.23], [0.25, 0.02], [0.15, -0.23], [-0.26, 0.02]], rubble: [[0.03, 0.18], [0.27, 0.07], [-0.2, 0.2], [0.24, -0.18]], rune: 1 }),
    ...block([0.13, 0.122, 0.13], [0.24, 0.13, 0.2], [0.03, 0.3, 0.02], 0.98),
    ...ruin([-0.03, 0.115, -0.21], 0.3, 0.11, [0.1, 0.4, 1.35]),
    ...flower('#e9e4f2', [-0.22, 0.066, 0.16], 1.1),
    ...flower('#e9e4f2', [-0.1, 0.066, 0.25], 0.9),
    ...flower('#c4d2f4', [0.23, 0.066, 0.12], 1),
    ...lifted(body, SOLE),
  ];
}
