import type { Livery } from '../../avatars/livery.ts';
import type { Piece } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import { fireAxe } from './arms.ts';
import { HAIRS, SKINS, warrior, wield } from './cast.ts';
import { ash, boulder, brokenShield, cinders, crag, gravel, lostSword, relic, ribs, shards } from './crag.ts';
import { drakeWing, ironDrake, redDrake, whelp } from './drakes.ts';
import { beard, bullHorns, openHelm, sweptHorns } from './faces.ts';
import { harness } from './garb.ts';
import { paintOf, plus } from './parts.ts';
import { spot } from './rig.ts';

export function wingwarden(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const high = [-0.3, 0.99, 0.17] as const;
  const low = [-0.17, 0.665, 0.25] as const;
  const { rig, pieces } = warrior(
    paint,
    {
      hips: [0, 0.645, 0],
      torso: [0.17, -0.12, 0.02],
      gaze: [0.06, 0.12, -0.03],
      feet: [{ at: [-0.215, 0.135, -0.02], toe: -0.5 }, { at: [0.21, 0.165, 0.15], toe: 0.35 }],
      hands: [high, low],
      elbows: [[-1, -0.15, -0.3], [0.8, -0.7, 0.2]],
      broad: 1.1,
    },
    {
      look: { skin: SKINS.ruddy, hair: HAIRS.rust, mood: 'fierce', iris: '#ff8a1c', scar: true, stripe: paint.red, jaw: 1.08 },
      helm: [...openHelm(paint), ...bullHorns(paint, 1.3, 1.25), ...sweptHorns(paint, 0.8), ...beard(HAIRS.rust, 0.11, 1.05)],
      guards: ['iron', 'skull'],
      guardSize: 1.12,
      holds: [{ pole: plus(high, low, -1) }, { pole: plus(high, low, -1) }],
      over: harness(paint, -1),
      cloak: { wide: 0.62, long: 0.84, turn: [0.3, 0.16, -0.12], sway: -0.18, torn: 0.2, sign: 0.2 },
      fur: 0.1,
      tabard: 0.3,
      buckle: ironDrake(paint),
    },
  );
  const root = spot(rig.torso, [0.12, 0.27, -0.12]);
  return [
    ...crag(paint, { wide: 0.98, seed: 2.2, count: 24, gap: 0.014 }),
    ...boulder([-0.23, 0.07, -0.02], 0.34, 0.075, 0.6, paint),
    ...boulder([0.23, 0.07, 0.13], 0.36, 0.1, 2.4, paint),
    ...shards([-0.33, 0.07, -0.22], 0.26, 0.4),
    ...shards([0.05, 0.07, -0.33], 0.17, 2),
    ...ribs(paint, [0.27, 0.07, -0.2], [0, 0.9, 0], 0.95, 4),
    ...relic(paint, [-0.22, 0.115, 0.31], 0.35, 1.05),
    ...brokenShield(paint, [0.04, 0.092, 0.36], [-1.32, 0.05, 0.4], 0.9),
    ...lostSword([-0.39, 0.3, 0.06], [0.12, 0.7, 0.22], 1),
    ...gravel([[-0.08, 0.2], [0.1, 0.18], [-0.32, 0.17], [-0.1, -0.2], [0.4, 0.0], [0.13, 0.4], [-0.12, 0.42], [-0.42, -0.06]]),
    ...cinders(paint, [-0.02, 0.05], 0.08, 1, 20),
    ...cinders(paint, [-0.2, -0.34], 0.07, 3, 14),
    ...ash([-0.39, 0.18], 0.1, 1),
    ...ash([0.14, -0.38], 0.11, 2),
    ...ash([0.42, -0.08], 0.09, 3),
    ...ash([-0.1, 0.4], 0.07, 4),
    ...pieces,
    ...wield(fireAxe(paint), low, high, -0.25, [0.05, 0, -1], 1.02),
    ...set(drakeWing({ bone: paint.iron, skin: paint.cloak, claw: paint.bone, torn: true, glowing: paint.ember }), root, [-0.16, 0.3, -0.12], 1.12),
    ...whelp(redDrake(paint), {
      spine: [[0.16, 0.12, 0.42], [0.24, 0.1, 0.44], [0.36, 0.1, 0.38], [0.42, 0.12, 0.27], [0.4, 0.17, 0.2], [0.35, 0.24, 0.22], [0.36, 0.32, 0.27]],
      thick: 0.042,
      look: [-0.7, 0.35, 0.7],
      feet: [[0.42, 0.085, 0.36], [0.33, 0.085, 0.31], [0.45, 0.085, 0.2], [0.35, 0.1, 0.17]],
      wings: { at: 0.66, lift: 0.3, size: 0.26, spread: 0.7 },
      open: 0.35,
      head: 0.82,
    }),
  ];
}
