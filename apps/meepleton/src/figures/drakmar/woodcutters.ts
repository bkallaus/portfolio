import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { around, set } from '../kit.ts';
import { feller, reaver } from './arms.ts';
import { civilian, HAIRS, SKINS } from './cast.ts';
import { ash, cinders, crag, gravel, log, shards, stump } from './crag.ts';
import { beard, braid, circlet, swept } from './faces.ts';
import { belt, harness, tunic, vest } from './garb.ts';
import { cord, crack, dagger, mantle, orient, paintOf, pouch, spike, taper } from './parts.ts';
import { spot } from './rig.ts';

export function charwoodFeller(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const grasp: Vec = [-0.235, 0.735, 0.2];
  const rest: Vec = [-0.42, 1, -0.32];
  const cloth = '#5e211b';
  const { pieces } = civilian(
    paint,
    {
      hips: [-0.02, 0.59, -0.03],
      yaw: 0.1,
      torso: [0.04, 0.06, -0.05],
      gaze: [-0.02, -0.18, 0.05],
      feet: [{ at: [-0.14, 0.08, -0.08], toe: -0.5 }, { at: [0.13, 0.19, 0.12], toe: 0.35 }],
      hands: [grasp, [0.165, 0.635, 0.085]],
      elbows: [[-0.8, -0.8, -0.2], [1, 0.1, -0.15]],
      broad: 1.08,
    },
    {
      look: { skin: SKINS.ruddy, hair: HAIRS.rust, mood: 'merry', iris: '#4c7a5a', jaw: 1.08 },
      top: [...swept(HAIRS.rust, 0.02, 13, 0.003), ...beard(HAIRS.rust, 0.1, 1.08)],
      body: [...tunic(paint, cloth, paint.bronze), ...vest(paint, '#513424'), ...belt(paint, { wide: 0.11, deep: 0.86 }), ...set(dagger(paint, 0.13), [0.115, 0, 0.02], [0.1, 0.5, 0.35]), ...set(pouch(paint.leather, paint.brass), [-0.106, -0.016, 0.08], [0, -0.85, 0]), ...mantle(paint, { long: 0.055, wide: 0.15, deep: 0.1 })],
      skirts: [{ cloth, trim: paint.bronze, long: 0.125 }],
      cloth,
      trousers: '#4b423d',
      furry: true,
      arms: ['rolled', 'rolled'],
      holds: [{ pole: rest }, { pole: [0.1, 0.35, 1] }],
      scales: [null, [paint.iron, paint.soot]],
      brawn: 1.14,
      size: 1.07,
    },
  );
  return [
    ...crag(paint, { seed: 3.1 }),
    ...log([0.09, 0.128, 0.14], [0, 1.25, 0], 0.36, 0.056, '#3f2d26'),
    ...crack(paint.ember, [[0.0, 0.185, 0.17], [0.05, 0.19, 0.165], [0.08, 0.185, 0.18], [0.15, 0.19, 0.155]], 0.005),
    ...stump([-0.19, 0.07, 0.15], 0.058, 0.09),
    ...set(reaver(paint, false), [-0.18, 0.29, 0.15], [0.1, 0.4, Math.PI - 0.55], 0.55),
    ...shards([0.12, 0.07, -0.22], 0.17, 1.5),
    ...cinders(paint, [-0.04, -0.2], 0.055, 2),
    ...gravel([[-0.02, 0.05], [0.26, -0.05], [-0.26, -0.06]]),
    ...around(9, (a, k) => spike('#b98a58', [-0.05 + Math.sin(a) * 0.03, 0.084, 0.2 + Math.cos(a) * 0.03], [-0.05 + Math.sin(a) * 0.052, 0.088 + (k % 3) * 0.006, 0.2 + Math.cos(a) * 0.052], 0.006)).map((p) => ({ ...p, metal: false })),
    ...ash([-0.27, 0.06], 0.08, 1),
    ...ash([0.24, 0.0], 0.09, 2),
    ...ash([-0.1, -0.27], 0.08, 3),
    ...pieces,
    ...set(feller(paint), grasp, orient(rest, [0.25, 0, -1]), 1.05),
  ];
}

export function timberHauler(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const cloth = '#4d4145';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [0, 0.575, 0],
      yaw: -0.15,
      torso: [0.3, -0.06, -0.05],
      gaze: [0.02, 0.1, -0.02],
      feet: [{ at: [-0.13, 0.08, 0.13], toe: -0.2 }, { at: [0.13, 0.08, -0.14], toe: 0.45, heel: 0.045 }],
      hands: [[-0.31, 0.985, 0.075], [0.32, 0.93, 0.055]],
      elbows: [[-0.6, -1, 0.35], [0.6, -1, 0.35]],
      broad: 1.02,
    },
    {
      look: { skin: SKINS.olive, hair: HAIRS.bark, mood: 'grim', iris: '#6c5a24', jaw: 0.88, stripe: paint.red },
      top: [...swept(HAIRS.bark, 0.0, 11, 0.003), ...circlet(paint), ...braid(HAIRS.bark, paint.brass, [[0.05, -0.02, 0.0], [0.074, -0.09, 0.03], [0.076, -0.2, 0.05]], 0.022), ...braid(HAIRS.bark, paint.brass, [[-0.05, -0.02, 0.0], [-0.074, -0.09, 0.03], [-0.076, -0.2, 0.05]], 0.022)],
      body: [...tunic(paint, cloth, paint.red, { slim: 0.94, bust: true }), ...harness(paint, 1), ...belt(paint, { wide: 0.104, deep: 0.86 }), ...set(reaver(paint, false), [0.12, -0.07, 0.03], [0.1, 1.4, 0.1], 0.6), ...set(pouch(paint.leather, paint.brass, 1.1), [-0.108, -0.016, 0.072], [0, -0.95, 0])],
      skirts: [{ cloth, trim: paint.red, long: 0.2 }],
      cloth,
      trousers: '#571f1a',
      knee: '#5a3626',
      furry: true,
      arms: ['rolled', 'rolled'],
      holds: [{ out: [0.1, 0.75, -0.65], curl: 0.8 }, { out: [-0.1, 0.75, -0.65], curl: 0.8 }],
      scales: [[paint.red, paint.deep], [paint.red, paint.deep]],
      size: 1.04,
    },
  );
  const nape = spot(rig.torso, [0, 0.36, -0.125]);
  return [
    ...crag(paint, { seed: 5.7, count: 12 }),
    ...stump([0.2, 0.07, 0.13], 0.062, 0.12, paint),
    ...log([-0.18, 0.1, -0.16], [0, 0.6, 0], 0.17, 0.036),
    ...log([-0.12, 0.1, -0.2], [0, 0.7, 0], 0.17, 0.034, '#3a2822'),
    ...gravel([[0.0, 0.2], [-0.24, 0.05], [0.25, 0.0], [0.02, 0.02]]),
    ...cinders(paint, [0.05, 0.06], 0.05, 3),
    ...ash([-0.25, 0.12], 0.08, 1),
    ...ash([0.24, -0.1], 0.1, 2),
    ...ash([0.03, 0.27], 0.07, 3),
    ...pieces,
    ...log(nape, [0.02, Math.PI / 2, 0.0], 0.92, 0.062, '#46322a'),
    ...[[-0.36, 0.05, 0.03], [0.24, 0.055, 0.02], [0.4, -0.02, 0.05]].flatMap(([x, y, z], k) => cord('#4a352a', [[nape[0] + x, nape[1] + y * 0.6, nape[2] + z * 0.6], [nape[0] + x * 1.03, nape[1] + y * 1.7 + 0.03, nape[2] + z * 1.6], [nape[0] + x * 1.1, nape[1] + y * 2 + 0.06 + k * 0.01, nape[2] + z * 1.8]], taper(0.016, 0.007), 2)),
    ...[-0.2, 0.2].flatMap((x) => [0, 1, 2].flatMap((k) => cord('#8a7048', around(13, (a): Vec => [nape[0] + x + k * 0.013, nape[1] + Math.sin(a) * 0.0765, nape[2] + Math.cos(a) * 0.0765], 0, Math.PI * 2 - 0.001), () => 0.0068, 1))),
  ];
}
