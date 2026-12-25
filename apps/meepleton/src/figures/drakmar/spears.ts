import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, type Vec } from '../../avatars/piece.ts';
import { mix } from '../../avatars/dye.ts';
import { metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { drakeTail, glaive, warSpear } from './arms.ts';
import { HAIRS, SKINS, warrior, wield } from './cast.ts';
import { ash, banner, boulder, brokenShield, cinders, crag, gravel, ribs, shards } from './crag.ts';
import { boneDrake } from './drakes.ts';
import { beard, braid, bullHorns, circlet, openHelm, swept } from './faces.ts';
import { harness } from './garb.ts';
import { band, cord, dagger, minus, paintOf, plus, spike } from './parts.ts';
import { spot } from './rig.ts';

export function tailbanner(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const right: Vec = [-0.31, 0.8, 0.13];
  const { rig, pieces } = warrior(
    paint,
    {
      hips: [0.01, 0.585, 0],
      yaw: -0.1,
      torso: [0.1, -0.1, 0.04],
      gaze: [-0.1, 0.24, 0.03],
      feet: [{ at: [-0.12, 0.08, -0.04], toe: -0.5 }, { at: [0.15, 0.155, 0.12], toe: 0.3 }],
      hands: [right, [0.095, 0.955, 0.225]],
      elbows: [[-0.8, -0.8, -0.2], [1, -0.5, 0]],
      broad: 1.08,
    },
    {
      look: { skin: SKINS.ruddy, hair: HAIRS.ash, mood: 'calm', iris: '#4a5a66', jaw: 1.05 },
      helm: [...openHelm(paint), ...bullHorns(paint, 0.95, 1.1), ...beard(HAIRS.ash, 0.1)],
      guards: ['bronze', 'spikes'],
      guardSize: 1.02,
      holds: [{ pole: [0, 1, 0] }, { pole: [0.8, -0.2, 0.5] }],
      over: [...harness(paint, 1), ...set(dagger(paint), [0.11, -0.01, 0.06], [0.2, 0, 0.6])],
      cloak: { wide: 0.46, long: 0.72, turn: [0.2, 0, 0.05], sway: 0.1, sign: 0.16 },
      fur: 0.08,
      tabard: 0.26,
    },
  );
  const lips = spot(rig.head, [0, -0.044, 0.068]);
  return [
    ...crag(paint, { seed: 4.4 }),
    ...boulder([0.16, 0.065, 0.12], 0.23, 0.1, 1.3, paint),
    ...brokenShield(paint, [-0.05, 0.1, 0.24], [-1.25, 0, 0.3], 0.68, '#6b5a86'),
    ...shards([0.16, 0.07, -0.17], 0.18, 0.7),
    ...gravel([[0.02, 0.13], [-0.22, 0.13], [0.27, 0.0], [-0.04, -0.2]]),
    ...cinders(paint, [-0.1, -0.2], 0.06, 2),
    ...ash([-0.26, 0.05], 0.08, 1),
    ...ash([0.06, -0.26], 0.1, 2),
    ...ash([0.24, 0.17], 0.06, 3),
    ...pieces,
    ...set(warSpear(paint), right, [0, 0.3, 0.02], 1.02),
    ...set([...banner(paint.cloak, paint.bronze, paint.brass, paint.cream, 0.27, 0.4), ...metal(tube(paint.bronze, [-0.155, 0.002, 0], [0.155, 0.002, 0], [0.007, 0.009, 0.007]))], [right[0] - 0.012, 1.37, right[2] + 0.03], [0.03, 0.26, 0.02]),
    ...[-1, 1].map((s) => spike(paint.brass, [right[0] + s * 0.145, 1.37, right[2] + 0.03 - s * 0.04], [right[0] + s * 0.19, 1.385, right[2] + 0.03 - s * 0.05], 0.012)),
    ...drakeTail(paint, [right[0], 1.44, right[2]], [[0.0, 0, -0.01], [0.1, 0.03, -0.05], [0.22, -0.03, -0.09], [0.34, 0.03, -0.12], [0.46, 0.0, -0.13], [0.55, 0.07, -0.12]], 0.027),
    ...cord((t) => mix('#4a3a34', paint.bone, Math.min(1, t * 1.8)), [lips, plus(lips, [0.05, -0.012, 0.05]), plus(lips, [0.13, -0.005, 0.1]), plus(lips, [0.2, 0.055, 0.125]), plus(lips, [0.225, 0.14, 0.13])], (t) => 0.009 + t * 0.034, 5),
    ...[[0.075, -0.012, 0.067, 0.0205], [0.166, 0.018, 0.115, 0.0335], [0.225, 0.138, 0.13, 0.0425]].map(([x, y, z, r], k) => band(paint.brass, plus(lips, [x, y, z]), [[0.8, -0.1, 0.5], [0.75, 0.6, 0.25], [0.2, 1, 0.05]][k] as unknown as Vec, r, 0.018)),
    bead('#231717', plus(lips, [0.226, 0.143, 0.13]), [0.07, 0.02, 0.07]),
  ];
}

export function glaivelancer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const back: Vec = [-0.2, 0.62, 0.15];
  const front: Vec = [0.15, 0.73, 0.25];
  const { pieces } = warrior(
    paint,
    {
      hips: [-0.03, 0.5, -0.02],
      yaw: 0.3,
      torso: [0.24, 0.3, -0.1],
      gaze: [0.03, 0.5, 0],
      feet: [{ at: [-0.19, 0.08, -0.12], toe: -0.7 }, { at: [0.17, 0.08, 0.12], toe: 0.6 }],
      hands: [back, front],
      elbows: [[-1, -0.1, -0.5], [0.4, -1, 0]],
      broad: 0.96,
    },
    {
      look: { skin: SKINS.tan, hair: HAIRS.rust, mood: 'fierce', iris: '#4c8a4a', jaw: 0.84, stripe: paint.red },
      helm: [...swept(HAIRS.rust, 0.14, 13, 0.02), ...circlet(paint), ...braid(HAIRS.rust, paint.brass, [[0.05, 0.0, 0.02], [0.068, -0.06, 0.03], [0.07, -0.15, 0.03]], 0.018)],
      guards: ['spikes', 'skull'],
      guardSize: 0.92,
      holds: [{ pole: minus(front, back) }, { pole: minus(front, back) }],
      tabard: 0.22,
      slim: 0.9,
      size: 1.03,
      buckle: boneDrake(paint),
      cloak: { wide: 0.34, long: 0.52, turn: [0.5, 0.2, -0.25], sway: -0.25, torn: 0.26 },
    },
  );
  return [
    ...crag(paint, { seed: 6.3, count: 12, gap: 0.014 }),
    ...shards([-0.03, 0.07, -0.23], 0.2, 1.6),
    ...ribs(paint, [0.0, 0.07, 0.2], [0, 1.2, 0], 0.55, 4),
    ...boulder([0.23, 0.065, -0.09], 0.14, 0.09, 2.2, paint),
    ...gravel([[-0.1, 0.05], [0.05, 0.02], [-0.24, 0.06], [0.24, 0.2], [0.1, -0.2]]),
    ...cinders(paint, [0.02, -0.06], 0.06, 4),
    ...ash([-0.16, 0.22], 0.08, 1),
    ...ash([0.27, 0.02], 0.08, 2),
    ...ash([-0.12, -0.24], 0.1, 3),
    ...pieces,
    ...wield(glaive(paint), back, front, -0.24, [-0.2, 0.1, 1], 0.98),
  ];
}
