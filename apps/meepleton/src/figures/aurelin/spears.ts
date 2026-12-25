import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { along, drape, metal, set } from '../kit.ts';
import { bones, star } from '../parts.ts';
import { kiteshield, lance, starhalberd } from './arms.ts';
import { cuirass, greave, mailskirt, pauldron, tabard, tassets, vambrace } from './armour.ts';
import { band, girdle, pouch, prayer, skirt } from './cloth.ts';
import { beard, visage } from './face.ts';
import { frameOf, held, lifted, minus, placed, plus } from './frame.ts';
import { cape, gauntlets } from './garb.ts';
import { block, candle, flower, ruin, site, SOLE } from './ground.ts';
import { coif, sunhat, wingedhelm } from './helms.ts';
import { type Paint, paintOf } from './paint.ts';

function pennant(paint: Paint, root: Vec, long: number): Piece[] {
  const sheet = (color: string, at: Vec, size: Vec, flare: number, sway: number, out: number): Piece => ({ ...drape(color, [at[0], at[1] - size[1] / 2, at[2] + out], size, [0, 0, 0], flare, sway), shape: [[0, 0]] });
  const deep = 0.17;
  const body = [...metal(sheet(paint.gold, [0, 0, 0], [0.15, long * 0.66, deep], 0.88, -0.1, 0)), sheet(paint.cloth, [0, 0, 0], [0.124, long * 0.664, deep], 0.88, -0.1, 0.007), sheet(paint.cloth, [0, 0, 0], [0.124, long * 0.664, deep], 0.88, -0.1, -0.015)];
  const tail = (side: number, color: string): Piece[] => {
    const at: Vec = [-0.015 + side * 0.036, -long * 0.6, -deep * 0.3];
    return [...metal(sheet(paint.gold, at, [0.016, long * 0.46, 0.05], 0.2, side * 2.6 - 1, 0)), sheet(color, at, [0.012, long * 0.42, 0.05], 0.2, side * 3 - 1, 0.006), sheet(color, at, [0.012, long * 0.42, 0.05], 0.2, side * 3 - 1, -0.006)];
  };
  const badge = [...star(paint.pale, [0, -long * 0.24, -0.052], 0.1), ...star(paint.pale, [0, -long * 0.24, -0.085], 0.1, [0, Math.PI, 0])];
  return held([...body, ...tail(1, paint.cloth), ...tail(-1, paint.crimson), ...badge], root, [-1, 0.12, 0], [0, 0, 1]);
}

export function lancer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const right: Vec = [-0.27, 0.72, 0.17];
  const way: Vec = [-0.08, 1, 0.02];
  const top = plus(right, [way[0] * 0.62, 0.62, 0.012]);
  const frame = frameOf({ hips: [-0.01, 0.51, -0.01], lean: [0.02, -0.16, 0.03], look: [-0.08, 0.4, 0], feet: [[-0.11, 0, -0.07], [0.12, 0.15, 0.09]], toes: [-0.45, 0.3], hands: [right, [0.27, 0.62, 0.12]], elbows: [[-1, -0.6, -0.3], [0.9, -0.5, -0.5]], broad: 0.138 });
  const body = [
    ...greave(paint, frame, 0, { knee: 'plain' }),
    ...greave(paint, frame, 1, { knee: 'star' }),
    ...frame.torso([...mailskirt(paint, 0.15, 0.135), ...cuirass(paint, { crest: 'star' }), ...girdle(paint, 0.004, [0.112, 0.094]), ...tassets(paint, [-1.5, -0.6, 1.5]), ...tabard(paint, { from: [0, -0.005, 0.08], to: [-0.03, -0.29, 0.09], wide: [0.084, 0.124], sway: -0.2, color: paint.crimson })]),
    ...cape(paint, frame, { color: paint.cloth, long: 0.62, wide: 0.44, sway: 0.3, lift: 0.3 }),
    ...vambrace(paint, frame.arms[0]),
    ...vambrace(paint, frame.arms[1]),
    ...pauldron(paint, frame, 0, { badge: 'wing' }),
    ...pauldron(paint, frame, 1, { badge: 'star' }),
    ...frame.head([...visage({ skin: '#cf9a74', hair: '#3a261b', mood: 'calm', iris: '#4f7fa8' }), ...beard('#4a3021', 0.045), ...wingedhelm(paint)], 1.1),
    ...held(lance(paint, -0.64), right, way),
    ...pennant(paint, along(right, top, 0.86), 0.62),
    ...gauntlets(paint, frame, [way, [0.2, 1, 0.2]]),
    ...held(kiteshield(paint, 0.98), [0.31, 0.6, 0.18], [0.1, 1, -0.1], [0.55, 0, 1]),
  ];
  return [
    ...site(paint, { seed: 4, stones: [[-0.05, 0.13, 0.17, 0.4], [-0.21, 0.1, 0.15, 2], [0.0, -0.19, 0.16, 0.3], [-0.2, -0.17, 0.14, 1]], steps: [[-0.12, -0.05, 0.2, SOLE]], moss: [[-0.25, 0.04], [-0.02, 0.26], [0.27, 0.02], [0.05, -0.27], [0.12, 0.25]], grass: [[-0.14, 0.23], [0.27, -0.03], [-0.24, -0.1]], rubble: [[-0.08, 0.24], [0.24, 0.17], [-0.13, -0.25], [0.02, 0.05]], rune: 0 }),
    ...ruin([0.13, 0.05, 0.08], 0.175, 0.2, [0, 0.4, 0]),
    ...block([0.13, 0.228, 0.08], [0.18, 0.022, 0.17], [0, 0.35, 0], 1.04),
    ...ruin([0.13, 0.06, -0.21], 0.09, 0.11, [0.05, 0.2, -0.12]),
    ...flower('#e9e4f2', [-0.24, 0.066, 0.14], 1),
    ...bones([[[0.02, 0.088, 0.21], 0.2]], 0.75),
    ...lifted(body, SOLE),
  ];
}

export function halberdier(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const right: Vec = [-0.24, 0.57, 0.08];
  const left: Vec = [0.08, 0.6, 0.27];
  const way = minus(left, right);
  const frame = frameOf({ hips: [-0.03, 0.42, -0.02], lean: [0.2, 0.42, -0.02], look: [-0.16, 0.08, 0], feet: [[-0.21, 0, -0.13], [0.15, 0, 0.13]], toes: [-0.95, 0.35], hands: [right, left], elbows: [[-0.9, 0.3, -0.8], [0.8, -0.8, 0]], broad: 0.13 });
  const body = [
    ...greave(paint, frame, 0, { thin: 0.94, knee: 'plain' }),
    ...greave(paint, frame, 1, { thin: 0.94, knee: 'star' }),
    ...frame.torso([
      ...skirt({ color: paint.cloth, trim: paint.gold, top: [0.092, 0.076], hem: [0.19, 0.17], from: [0, 0.01, 0], to: [-0.03, -0.2, -0.04], gap: [0.5, 5.78], count: 19, seed: 4 }),
      ...cuirass(paint, { slim: 0.93, crest: 'rays' }),
      ...girdle(paint, 0.004, [0.104, 0.088], paint.wine),
      ...tassets(paint, [-1.3, 1.3], 0.95),
      ...set(prayer(paint, [[0, 0, 0], [0.01, -0.07, 0.02], [-0.01, -0.13, 0.012], [0.01, -0.2, 0.03]], 0.034), [-0.02, 0.0, 0.094]),
      ...pouch(paint.hide, [0.1, -0.02, -0.05], 2.2),
      ...metal(...[0, 1, 2].map((k) => ({ ...star(paint.pale, [0.066 + k * 0.004, 0.255 - k * 0.035, 0.074], 0.028)[0] }))),
    ]),
    ...vambrace(paint, frame.arms[0]),
    ...vambrace(paint, frame.arms[1]),
    ...pauldron(paint, frame, 0, { badge: 'star', size: 0.96 }),
    ...pauldron(paint, frame, 1, { badge: 'lion', size: 0.98 }),
    ...frame.head([...coif(paint), ...visage({ skin: '#e0b08c', hair: '#5a3824', mood: 'stern', iris: '#3f7fb0', soft: true }), ...set(sunhat(paint), [0, 0.004, 0], [-0.1, 0, 0])], 1.1),
    ...held(starhalberd(paint, -0.36, 0.72), right, way, [0, 0.3, 1]),
    ...gauntlets(paint, frame, [way, way]),
    ...band(paint.crimson, [placed([0, 0, 0], [0, 0, 0], frame.spot([0, 0.3, -0.09])), frame.spot([-0.09, 0.27, -0.17]), frame.spot([-0.2, 0.28, -0.2]), frame.spot([-0.3, 0.22, -0.25])], [0.06, 0.075], 0.008, [0, 1, 0.6], 6),
    ...band(paint.crimson, [frame.spot([0, 0.3, -0.09]), frame.spot([-0.06, 0.22, -0.16]), frame.spot([-0.15, 0.2, -0.2]), frame.spot([-0.22, 0.12, -0.22])], [0.06, 0.07], 0.008, [0, 1, 0.6], 6),
  ];
  return [
    ...site(paint, { seed: 6, stones: [[-0.02, 0.0, 0.18, 0.4], [-0.02, 0.21, 0.17, 0.7], [-0.17, 0.1, 0.15, 2], [0.05, -0.18, 0.17, 0.3], [0.22, -0.04, 0.15, 1]], steps: [[-0.2, -0.12, 0.18, SOLE], [0.16, 0.15, 0.2, SOLE]], moss: [[-0.26, 0.05], [0.07, 0.26], [0.27, 0.06], [-0.08, -0.26]], grass: [[-0.12, 0.24], [0.27, 0.02], [-0.02, -0.27]], rubble: [[-0.18, 0.2], [0.24, 0.13], [-0.12, -0.22]], rune: 1 }),
    ...ruin([0.17, 0.06, -0.19], 0.34, 0.12, [0.04, 0.4, -0.08]),
    ...candle(paint, [-0.24, 0.066, 0.13], 0.045),
    ...candle(paint, [-0.21, 0.066, 0.165], 0.028),
    ...lifted(body, SOLE),
  ];
}
