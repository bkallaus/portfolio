import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, drum, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { rock, tube } from '../parts.ts';
import { haft, smithHammer, tongs } from './arms.ts';
import { civilian, HAIRS, SKINS } from './cast.ts';
import { ash, BASALT, cinders, crag, gravel, shards, stump } from './crag.ts';
import { drake, type Hide } from './drakes.ts';
import { beard, bun, goggles, kerchief, swept } from './faces.ts';
import { apron, belt, tunic, vest } from './garb.ts';
import { band, both, minus, orient, type Paint, paintOf, pouch, spike } from './parts.ts';

const anvil = (paint: Paint): Piece[] => [
  ...metal(
    slab(paint.iron, [0, 0.014, 0], [0.13, 0.03, 0.09]),
    slab(shade(paint.iron, 0.86), [0, 0.046, 0], [0.07, 0.05, 0.056]),
    slab(paint.iron, [0.006, 0.088, 0], [0.15, 0.044, 0.078]),
    slab(paint.edge, [0.006, 0.111, 0], [0.146, 0.008, 0.072]),
    tube(paint.iron, [-0.05, 0.09, 0], [-0.15, 0.103, 0], [0.033, 0.031, 0.026, 0.017, 0.004]),
  ),
  ...both([spike(paint.bronze, [0.05, 0.02, 0.044], [0.062, 0.03, 0.064], 0.008)]),
];

export function forgewife(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const strike: Vec = [-0.27, 1.0, 0.18];
  const swing: Vec = [-0.4, 1, -0.05];
  const clamp: Vec = [0.265, 0.55, 0.2];
  const billet: Vec = [0.105, 0.4, 0.215];
  const { pieces } = civilian(
    paint,
    {
      hips: [-0.03, 0.575, -0.05],
      yaw: 0.1,
      torso: [0.22, 0.12, 0.05],
      gaze: [0.32, 0.22, 0],
      feet: [{ at: [-0.17, 0.08, 0.03], toe: -0.45 }, { at: [0.13, 0.08, -0.14], toe: 0.5 }],
      hands: [strike, clamp],
      elbows: [[-1, 0, -0.1], [1, -0.5, -0.3]],
      broad: 0.99,
    },
    {
      look: { skin: SKINS.umber, hair: HAIRS.coal, mood: 'calm', iris: '#6b3d18', jaw: 0.88, soot: true },
      top: [...swept(HAIRS.coal, -0.01, 11, 0.002), ...bun(HAIRS.coal, paint.bronze), ...goggles(paint)],
      body: [...tunic(paint, '#5e211b', paint.bronze, { slim: 0.94, bust: true }), ...apron(paint, '#5f3b28'), ...belt(paint, { wide: 0.12, deep: 0.94 }), ...set(pouch(paint.strap, paint.brass), [0.1, -0.006, -0.03], [0, 1.9, 0]), ...set(smithHammer(paint), [-0.11, -0.06, -0.03], [Math.PI, 0.4, 0.1], 0.62)],
      skirts: [{ cloth: '#5e211b', trim: paint.bronze, long: 0.17, open: 0.62, count: 13 }],
      flap: { hide: '#5f3b28', long: 0.3 },
      cloth: '#5e211b',
      trousers: '#3b3236',
      arms: ['bare', 'bare'],
      holds: [{ pole: swing }, { pole: minus(billet, clamp) }],
      sooty: true,
      scales: [null, [paint.red, paint.deep]],
      brawn: 1.02,
      size: 1.04,
    },
  );
  return [
    ...crag(paint, { seed: 1.4, count: 12, gap: 0.014 }),
    ...stump([0.105, 0.07, 0.19], 0.068, 0.17, paint),
    ...set(anvil(paint), [0.105, 0.243, 0.2], [0, 0.15, 0], 1.08),
    ...set([...metal(tube(paint.iron, [0, 0, 0], [0, 0.11, 0], [0.05, 0.058, 0.056, 0.06])), ...[0.03, 0.085].map((y) => band(paint.bronze, [0, y, 0], [0, 1, 0], 0.058, 0.012)), drum('#23465a', [0, 0.104, 0], [0.1, 0.004, 0.1])], [-0.21, 0.075, -0.16]),
    ...set(tongs(paint).slice(0, 25), [-0.2, 0.27, -0.16], [0.2, 0.4, 0.2], 0.8),
    ...cinders(paint, [-0.02, 0.24], 0.06, 2, 20),
    ...gravel([[-0.24, 0.13], [0.26, 0.05], [0.02, -0.24]]),
    ...ash([-0.27, 0.0], 0.07, 1),
    ...ash([0.21, -0.18], 0.09, 2),
    ...pieces,
    ...set(smithHammer(paint), strike, orient(swing, [0, 0.1, 1]), 1.2),
    ...set(tongs(paint), clamp, orient(minus(billet, clamp), [0, 1, 0]), 1.0),
  ];
}

const stoneDrake = (): Hide => ({ hide: '#7d7477', belly: '#625a5e', horn: '#8f8586', tip: '#a89e9c', eye: '#3a3336', maw: '#3f383b' });

export function gargoyleMason(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const mallet: Vec = [-0.31, 0.83, 0.2];
  const swing: Vec = [-0.5, 1, 0.1];
  const bit: Vec = [0.1, 0.63, 0.24];
  const point: Vec = [0.15, 0.5, 0.18];
  const cloth = '#a18a62';
  const { pieces } = civilian(
    paint,
    {
      hips: [-0.06, 0.57, -0.06],
      yaw: 0.2,
      torso: [0.24, 0.24, 0.02],
      gaze: [0.36, 0.4, 0.04],
      feet: [{ at: [-0.18, 0.08, -0.06], toe: -0.5 }, { at: [0.02, 0.08, -0.16], toe: 0.4 }],
      hands: [mallet, bit],
      elbows: [[-1, -0.4, -0.2], [0.9, -0.7, 0]],
      broad: 1.06,
    },
    {
      look: { skin: SKINS.ruddy, hair: HAIRS.straw, mood: 'grim', iris: '#3f6a78', jaw: 1.06 },
      top: [...kerchief('#6e1f1a'), ...beard(HAIRS.straw, 0.085)],
      body: [...tunic(paint, cloth, paint.red), ...vest(paint, '#5a3626', { furry: false }), ...belt(paint, { wide: 0.108, deep: 0.84 }), ...set(pouch(paint.leather, paint.brass, 1.1), [-0.108, -0.016, 0.076], [0, -0.9, 0]), ...set(spareChisels(paint), [0.1, 0.0, 0.04], [0, 0.9, 0])],
      skirts: [{ cloth, trim: paint.red, long: 0.115 }],
      cloth,
      trousers: '#4a3d38',
      knee: '#5a3626',
      arms: ['rolled', 'rolled'],
      holds: [{ pole: swing }, { pole: minus(point, bit) }],
      scales: [[paint.bronze, shade(paint.bronze, 0.8)], null],
      brawn: 1.1,
    },
  );
  return [
    ...crag(paint, { seed: 2.9 }),
    ...set([slab(shade(BASALT, 1.1), [0, 0.12, 0], [0.2, 0.24, 0.19]), slab(shade(BASALT, 1.28), [0, 0.02, 0], [0.225, 0.05, 0.215]), slab(shade(BASALT, 1.32), [0, 0.236, 0], [0.18, 0.02, 0.17]), rock(shade(BASALT, 1.2), [0.0, 0.26, -0.02], [0.17, 0.05, 0.15], 0.4)], [0.155, 0.07, 0.115], [0, 0.35, 0]),
    ...set(drake(stoneDrake(), { open: 0.4, horns: 0.8 }), [0.17, 0.395, 0.135], [0.12, 0.42, 0], 1.18),
    ...set(drake(stoneDrake(), { open: 0.1, horns: 0 }), [0.187, 0.19, 0.205], [0.1, 0.35, 0], 0.62),
    ...gravel([[0.0, 0.22], [0.05, 0.26], [-0.06, 0.17], [0.27, -0.03], [0.02, 0.1], [-0.1, 0.24]], shade(BASALT, 1.35), 0.032),
    ...shards([-0.18, 0.07, -0.21], 0.14, 2),
    ...cinders(paint, [-0.18, 0.12], 0.05, 1, 12),
    ...ash([-0.27, 0.02], 0.08, 1),
    ...ash([0.16, -0.23], 0.09, 2),
    ...pieces,
    ...set(woodMallet(paint), mallet, orient(swing, [0.1, 0, 1]), 1.2),
    ...set(metal(tube(paint.edge, [0, 0.03, 0], [0, 0.14, 0], [0.0105, 0.01, 0.009, 0.0025]), tube(paint.bronze, [0, -0.06, 0], [0, 0.03, 0], [0.0125, 0.0115, 0.012])), bit, orient(minus(point, bit), [0, 0, 1])),
  ];
}

const spareChisels = (paint: Paint): Piece[] => [slab(paint.strap, [0, -0.03, 0.012], [0.062, 0.05, 0.02]), ...[-0.018, 0, 0.018].flatMap((x, k) => metal(tube(paint.bronze, [x, -0.01, 0.014], [x, 0.034 + k * 0.006, 0.014], [0.0065, 0.0075, 0.0085])))];

const woodMallet = (paint: Paint): Piece[] => [
  ...haft('#6a452e', -0.1, 0.18, 0.0125, 3),
  tube('#8a5f3a', [-0.075, 0.2, 0], [0.075, 0.2, 0], [0.043, 0.047, 0.045, 0.047, 0.043]),
  ...metal(...[-0.05, 0.05].map((x) => tube(paint.bronze, [x - 0.008, 0.2, 0], [x + 0.008, 0.2, 0], [0.048, 0.0495, 0.048]))),
  bead(paint.brass, [0, 0.246, 0], [0.02, 0.012, 0.02]),
];
