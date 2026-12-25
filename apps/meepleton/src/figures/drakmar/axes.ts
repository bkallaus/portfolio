import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import { maul, reaver } from './arms.ts';
import { HAIRS, SKINS, warrior, wield } from './cast.ts';
import { ash, boulder, brokenShield, cinders, crag, gravel, lostSword, relic, ribs, shards, stump } from './crag.ts';
import { boneDrake, bronzeDrake } from './drakes.ts';
import { beard, drakeHelm, mohawk } from './faces.ts';
import { amulet, belt, harness, hauberk } from './garb.ts';
import { minus, orient, paintOf } from './parts.ts';

export function twinReaver(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const right: Vec = [-0.3, 1.04, 0.1];
  const left: Vec = [0.36, 0.66, 0.2];
  const chop: Vec = [-0.35, 1, 0.1];
  const sweep: Vec = [0.75, 0.6, 0.35];
  const { pieces } = warrior(
    paint,
    {
      hips: [0.01, 0.55, 0.02],
      yaw: -0.2,
      torso: [0.26, -0.16, -0.1],
      gaze: [0.08, 0.06, 0.06],
      feet: [{ at: [-0.14, 0.13, 0.14], toe: -0.2 }, { at: [0.19, 0.08, -0.12], toe: 0.75, heel: 0.05 }],
      hands: [right, left],
      elbows: [[-1, -0.1, 0.1], [0.5, -1, -0.4]],
      broad: 1.08,
    },
    {
      look: { skin: SKINS.ash, hair: HAIRS.ember, mood: 'shout', iris: '#d98a1c', stripe: paint.red, jaw: 1.06, scar: true },
      helm: [...mohawk(HAIRS.ember, 0.1), ...beard(HAIRS.ember, 0.075)],
      guards: [null, 'spikes'],
      guardSize: 1.05,
      bare: [true, true],
      holds: [{ pole: chop }, { pole: sweep }],
      chest: [...hauberk(paint), ...belt(paint, { buckle: boneDrake(paint) })],
      over: [...harness(paint, 1), ...amulet(paint)],
      cloak: { wide: 0.34, long: 0.46, turn: [0.32, 0, 0.12], sway: 0.2, torn: 0.28 },
      fur: 0.075,
      tabard: 0.22,
      size: 1.08,
    },
  );
  return [
    ...crag(paint, { seed: 5.1, count: 12 }),
    ...boulder([-0.15, 0.065, 0.14], 0.21, 0.075, 0.3, paint),
    ...brokenShield(paint, [0.12, 0.1, 0.2], [-1.2, 0.1, -0.4], 0.75, '#4d6a86'),
    ...lostSword([-0.24, 0.25, -0.1], [0.2, 0.5, 0.35], 0.8),
    ...shards([0.02, 0.07, -0.24], 0.14, 1),
    ...gravel([[0.02, 0.05], [0.26, 0.05], [-0.04, 0.26], [-0.22, 0.02], [0.1, -0.1]]),
    ...cinders(paint, [0.0, -0.06], 0.06, 3),
    ...ash([0.25, 0.13], 0.08, 1),
    ...ash([-0.26, 0.05], 0.07, 2),
    ...ash([0.08, -0.26], 0.09, 3),
    ...pieces,
    ...set(reaver(paint), right, orient(chop, [0.15, 0.1, -1]), 1.15),
    ...set(reaver(paint), left, orient(sweep, [-0.3, 0.2, 1]), 1.15),
  ];
}

export function furnaceMaul(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const low: Vec = [-0.09, 0.66, 0.255];
  const high: Vec = [0.17, 0.87, 0.2];
  const { pieces } = warrior(
    paint,
    {
      hips: [0, 0.575, -0.01],
      yaw: 0.1,
      torso: [0.2, 0.18, 0.05],
      gaze: [0.1, -0.1, 0.02],
      feet: [{ at: [-0.18, 0.08, 0.06], toe: -0.5 }, { at: [0.18, 0.115, -0.02], toe: 0.6 }],
      hands: [low, high],
      elbows: [[-0.9, -0.6, 0.1], [1, -0.2, -0.3]],
      broad: 1.14,
    },
    {
      look: { skin: SKINS.olive, hair: HAIRS.bark, mood: 'grim', jaw: 0.9, iris: '#5f7a3a' },
      helm: drakeHelm(paint, bronzeDrake(paint)),
      guards: ['spikes', 'spikes'],
      guardSize: 1.14,
      holds: [{ pole: minus(high, low) }, { pole: minus(high, low) }],
      hot: false,
      cloak: { wide: 0.5, long: 0.7, turn: [0.2, -0.1, 0.06], sway: 0.08, sign: 0.17 },
      fur: 0.09,
      tabard: 0.27,
      buckle: bronzeDrake(paint),
    },
  );
  return [
    ...crag(paint, { seed: 7.4, count: 14, gap: 0.015 }),
    ...boulder([0.19, 0.065, -0.02], 0.2, 0.06, 2.8, paint),
    ...stump([-0.19, 0.07, -0.18], 0.05, 0.12, paint),
    ...relic(paint, [0.14, 0.1, 0.21], 0.4, 0.72),
    ...ribs(paint, [-0.05, 0.07, 0.24], [0, 1.4, 0], 0.4, 3),
    ...gravel([[-0.24, 0.17], [0.03, 0.12], [0.26, 0.12], [0.05, -0.22], [-0.26, -0.03]]),
    ...cinders(paint, [0.0, 0.03], 0.075, 5, 22),
    ...ash([-0.27, 0.09], 0.08, 1),
    ...ash([0.18, -0.2], 0.1, 2),
    ...pieces,
    ...wield(maul(paint), low, high, -0.2, [0, 0.1, 1], 1.0),
  ];
}
