import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import { falchion, mace, roundShield, scaleShield } from './arms.ts';
import { HAIRS, SKINS, warrior } from './cast.ts';
import { ash, boulder, brokenShield, cinders, crag, gravel, lostSword, relic, ribs, shards } from './crag.ts';
import { bronzeDrake } from './drakes.ts';
import { braid, fangedHelm, openHelm, ramHorns, sweptHorns } from './faces.ts';
import { dagger, orient, paintOf } from './parts.ts';

export function scalewarden(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const sword: Vec = [-0.31, 0.8, 0.1];
  const lunge: Vec = [-0.42, 1, 0.12];
  const { pieces } = warrior(
    paint,
    {
      hips: [-0.03, 0.565, -0.01],
      yaw: 0.2,
      torso: [0.24, 0.16, 0.03],
      gaze: [0.1, 0.05, 0],
      feet: [{ at: [-0.175, 0.08, -0.1], toe: -0.75 }, { at: [0.115, 0.1, 0.1], toe: 0.2 }],
      hands: [sword, [0.16, 0.65, 0.2]],
      elbows: [[-0.8, -0.8, -0.3], [1, -0.4, -0.2]],
      broad: 1.08,
    },
    {
      look: { skin: SKINS.tan, hair: HAIRS.coal },
      helm: [...fangedHelm(paint), ...ramHorns(paint, 1.05)],
      guards: ['spikes', 'lames'],
      guardSize: 1.05,
      holds: [{ pole: lunge }, { pole: [1, 0.1, 0] }],
      over: set(dagger(paint), [-0.1, 0.0, 0.075], [0.2, 0, -0.7]),
      cloak: { wide: 0.44, long: 0.66, turn: [0.3, 0.1, -0.08], sway: -0.12, sign: 0.15 },
      fur: 0.08,
      tabard: 0.24,
    },
  );
  return [
    ...crag(paint, { seed: 0.7 }),
    ...boulder([0.15, 0.065, 0.1], 0.2, 0.045, 0.9, paint),
    ...shards([-0.21, 0.07, -0.18], 0.17, 1.2),
    ...relic(paint, [-0.16, 0.1, 0.18], -0.3, 0.78),
    ...lostSword([0.23, 0.26, -0.1], [-0.2, 0.4, -0.3], 0.85),
    ...gravel([[0.02, 0.24], [-0.05, 0.1], [0.25, 0.02], [-0.25, 0.04], [0.06, -0.2]]),
    ...cinders(paint, [0.12, -0.2], 0.055, 1),
    ...ash([-0.25, 0.1], 0.08, 1),
    ...ash([0.2, -0.17], 0.09, 2),
    ...ash([0.2, 0.2], 0.06, 3),
    ...pieces,
    ...set(falchion(paint), sword, orient(lunge, [0.25, 0, -1]), 1.12),
    ...set(scaleShield(paint, 0.6), [0.175, 0.55, 0.265], [-0.1, 0.16, -0.05]),
  ];
}

export function skullbreaker(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const club: Vec = [-0.27, 1.02, 0.03];
  const swing: Vec = [-0.35, 1, -0.3];
  const { pieces } = warrior(
    paint,
    {
      hips: [0.0, 0.572, 0.01],
      yaw: -0.25,
      torso: [0.14, -0.3, -0.06],
      gaze: [0.04, 0.12, 0.05],
      feet: [{ at: [-0.12, 0.08, 0.13], toe: -0.15 }, { at: [0.17, 0.08, -0.12], toe: 0.7, heel: 0.045 }],
      hands: [club, [0.3, 0.72, 0.16]],
      elbows: [[-1, 0.1, 0.1], [0.4, -1, -0.2]],
      broad: 0.96,
    },
    {
      look: { skin: SKINS.umber, hair: HAIRS.coal, mood: 'shout', iris: '#7a3d12', jaw: 0.86, stripe: paint.cream },
      helm: [...openHelm(paint), ...sweptHorns(paint, 1.05), ...braid(HAIRS.coal, paint.brass, [[-0.05, -0.05, 0.02], [-0.066, -0.11, 0.046], [-0.06, -0.19, 0.06]], 0.019), ...braid(HAIRS.coal, paint.brass, [[0.05, -0.05, 0.02], [0.066, -0.11, 0.046], [0.06, -0.19, 0.06]], 0.019)],
      guards: ['bronze', 'lames'],
      guardSize: 0.92,
      holds: [{ pole: swing }, { pole: [0.2, 1, 0] }],
      cloak: { wide: 0.36, long: 0.5, turn: [0.42, -0.2, 0.2], sway: 0.24, torn: 0.24 },
      tabard: 0.24,
      slim: 0.92,
      size: 1.02,
      buckle: bronzeDrake(paint),
    },
  );
  return [
    ...crag(paint, { seed: 3.6, count: 12 }),
    ...ribs(paint, [0.17, 0.07, 0.17], [0, -0.7, 0], 0.62, 4),
    ...brokenShield(paint, [0.02, 0.1, 0.23], [-1.25, 0, 0.6], 0.62, '#5d6f45'),
    ...boulder([-0.2, 0.065, -0.17], 0.17, 0.1, 1.6, paint),
    ...shards([0.03, 0.07, -0.25], 0.15, 2.5),
    ...gravel([[-0.24, 0.05], [0.0, -0.06], [0.25, 0.0], [-0.2, 0.2], [0.12, -0.24]]),
    ...cinders(paint, [0.02, 0.05], 0.05, 2),
    ...ash([-0.27, -0.05], 0.09, 4),
    ...ash([0.26, 0.08], 0.07, 5),
    ...ash([-0.07, 0.26], 0.06, 6),
    ...pieces,
    ...set(mace(paint), club, orient(swing, [0, 0, 1]), 1.1),
    ...set(roundShield(paint, 0.43), [0.335, 0.72, 0.215], [-0.04, 0.42, -0.1]),
  ];
}
