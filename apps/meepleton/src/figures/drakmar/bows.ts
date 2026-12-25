import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import { boneBow, crossbow, emberArrow, quiver } from './arms.ts';
import { HAIRS, SKINS, warrior } from './cast.ts';
import { ash, boulder, brokenShield, campfire, cinders, crag, gravel, relic, shards, stump } from './crag.ts';
import { boneDrake } from './drakes.ts';
import { beard, braid, hood, scalp, skullMask, swept } from './faces.ts';
import { amulet, belt, harness, hauberk } from './garb.ts';
import { dagger, minus, orient, outward, paintOf, pouch, span } from './parts.ts';

export function emberhunter(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const draw: Vec = [-0.02, 0.89, 0.17];
  const bow: Vec = [0.49, 0.95, 0.23];
  const aim = minus(bow, draw);
  const { pieces } = warrior(
    paint,
    {
      hips: [0, 0.575, 0],
      yaw: 0.15,
      torso: [0.06, 0.24, -0.04],
      gaze: [-0.08, 0.72, 0.02],
      feet: [{ at: [-0.17, 0.08, -0.04], toe: -0.35 }, { at: [0.17, 0.15, 0.06], toe: 0.9 }],
      hands: [draw, bow],
      elbows: [[-1, 0.15, -0.25], [0.1, -1, -0.1]],
      broad: 0.95,
    },
    {
      look: { skin: SKINS.umber, hair: HAIRS.snow, mood: 'grim', iris: '#c9761c', jaw: 0.84, stripe: paint.bone },
      helm: [...scalp(HAIRS.snow), ...hood(paint.cloak, paint.bronze), ...braid(HAIRS.snow, paint.brass, [[-0.045, -0.04, 0.045], [-0.06, -0.1, 0.075], [-0.05, -0.19, 0.08]], 0.019)],
      guards: [null, 'bronze'],
      guardSize: 0.84,
      bare: [true, true],
      holds: [{ pole: [0.05, 1, 0.1] }, { pole: [0.08, 1, 0] }],
      chest: [...hauberk(paint, 0.92), ...belt(paint, { buckle: boneDrake(paint) })],
      over: [...harness(paint, -1), ...amulet(paint), ...set(quiver(paint), [-0.085, 0.2, -0.125], [-0.12, 0, 0.42]), ...set(pouch(paint.leather, paint.brass), [0.1, -0.01, 0.045], [0, 1.1, 0])],
      cloak: { wide: 0.38, long: 0.64, turn: [0.24, 0.1, -0.12], sway: -0.12, torn: 0.24 },
      fur: 0.06,
      tabard: 0.22,
      slim: 0.92,
      size: 1.03,
    },
  );
  return [
    ...crag(paint, { seed: 8.2, count: 12 }),
    ...boulder([0.18, 0.065, 0.05], 0.22, 0.095, 0.2, paint),
    ...relic(paint, [0.03, 0.1, 0.22], 0.2, 0.75),
    ...stump([-0.2, 0.07, -0.18], 0.045, 0.16, paint),
    ...gravel([[-0.12, 0.14], [-0.26, 0.04], [0.1, -0.16], [0.24, 0.17]]),
    ...cinders(paint, [-0.02, -0.12], 0.06, 2),
    ...ash([-0.22, 0.15], 0.09, 1),
    ...ash([0.12, -0.25], 0.1, 2),
    ...ash([-0.27, -0.06], 0.07, 3),
    ...pieces,
    ...set(boneBow(paint, [0, 0, -span(aim)]), bow, outward(aim, [0.12, 1, 0])),
    ...set(emberArrow(paint, 0.54), draw, orient(aim, [0, 1, 0])),
  ];
}

export function deadeye(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const trigger: Vec = [-0.09, 0.62, 0.19];
  const aim: Vec = [0.62, 0.1, 0.78];
  const fore: Vec = [0.045, 0.632, 0.36];
  const { pieces } = warrior(
    paint,
    {
      hips: [-0.02, 0.36, -0.03],
      yaw: 0.2,
      torso: [0.2, 0.32, 0],
      gaze: [0.04, 0.6, 0.06],
      feet: [{ at: [-0.15, 0.085, -0.2], toe: -0.15, heel: 0.05 }, { at: [0.17, 0.08, 0.1], toe: 0.4 }],
      hands: [trigger, fore],
      elbows: [[-1, -0.3, -0.2], [0.8, -1, 0]],
      knees: [[-0.25, -0.5, 1], [0.4, 0.3, 1]],
      broad: 1.06,
    },
    {
      look: { skin: SKINS.olive, hair: HAIRS.coal, mood: 'grim', jaw: 1.06 },
      helm: [...swept(HAIRS.coal, 0.1, 7), ...skullMask(paint, boneDrake(paint)), ...beard(HAIRS.coal, 0.08)],
      guards: ['spikes', 'lames'],
      guardSize: 1.02,
      bare: [false, false],
      holds: [{ pole: [0.1, 1, -0.4] }, { pole: aim }],
      over: [...harness(paint, 1), ...set(quiver(paint, 4), [0.1, 0.18, -0.13], [-0.1, 0, -0.45]), ...set(dagger(paint), [-0.115, 0.0, 0.03], [0.1, 0, -0.5])],
      cloak: { wide: 0.42, long: 0.44, turn: [0.36, 0, 0], sway: 0.04, sign: 0.13 },
      fur: 0.085,
      tabard: 0.17,
    },
  );
  return [
    ...crag(paint, { seed: 9.5 }),
    ...campfire(paint, [-0.19, 0.075, 0.15], 0.8, 1),
    ...brokenShield(paint, [0.23, 0.17, -0.06], [-0.25, 0.9, 0.5], 0.8, '#8a7d4a'),
    ...shards([0.1, 0.07, -0.23], 0.17, 3),
    ...gravel([[0.02, 0.12], [-0.26, 0.0], [0.27, 0.09], [-0.05, -0.27]]),
    ...ash([-0.27, -0.08], 0.1, 1),
    ...ash([0.21, 0.2], 0.07, 2),
    ...ash([0.0, -0.27], 0.08, 3),
    ...pieces,
    ...set(crossbow(paint), [trigger[0] + 0.012, trigger[1] + 0.045, trigger[2] + 0.02], orient(aim, [0, 1, -0.1]), 1.06),
  ];
}
