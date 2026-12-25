import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { limb, metal, set } from '../kit.ts';
import { glow, ribbon, rimmed, tube } from '../parts.ts';
import { haft, shardStaff, wrapped } from './arms.ts';
import { civilian, HAIRS, SKINS } from './cast.ts';
import { ash, boulder, campfire, cinders, crag, gravel, lostSword, relic, ribs, shards } from './crag.ts';
import { boneDrake, whelp } from './drakes.ts';
import { beard, bun, swept } from './faces.ts';
import { amulet, belt, chain, shawl, tunic } from './garb.ts';
import { band, cord, crest, flames, horn, mantle, type Paint, paintOf, plus, pouch, sash, spike, vial } from './parts.ts';

const fierySkin = (paint: Paint) => ({ hide: paint.ember, belly: paint.heat, horn: paint.heat, tip: '#ffb52e', eye: '#5a1200', maw: '#7a1c00' });

export function sagaTeller(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const staff: Vec = [-0.3, 0.84, 0.14];
  const offer: Vec = [0.31, 0.84, 0.22];
  const robe = '#5e211c';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [0, 0.57, 0],
      yaw: 0,
      torso: [0.1, 0.04, -0.03],
      gaze: [-0.02, 0.22, -0.05],
      feet: [{ at: [-0.1, 0.08, 0.02], toe: -0.3 }, { at: [0.11, 0.08, 0.05], toe: 0.3 }],
      hands: [staff, offer],
      elbows: [[-0.9, -0.8, -0.2], [0.7, -1, 0]],
      broad: 1.02,
    },
    {
      look: { skin: SKINS.ash, hair: HAIRS.snow, mood: 'shout', iris: '#4a6a7a', jaw: 1.02, old: true, scar: false, patch: paint.strap },
      top: [...swept(HAIRS.snow, 0.13, 13, 0.012), ...beard(HAIRS.snow, 0.19, 1.05)],
      body: [
        ...tunic(paint, robe, paint.bronze),
        ...belt(paint, { wide: 0.108, deep: 0.86, buckle: boneDrake(paint) }),
        ...mantle(paint, { long: 0.085, wide: 0.17, deep: 0.118 }),
        ...amulet(paint, 0.19, 0.12),
        ...set(pouch(paint.leather, paint.brass, 1.1), [0.115, -0.02, 0.07], [0, 1, 0]),
        ...set(vial(paint.ember, paint.leather), [-0.088, -0.016, 0.098]),
        ...set(vial('#4a8a5a', paint.leather), [-0.112, -0.016, 0.074]),
        ...[0.05, 0.075].flatMap((x, k) => cord(k ? paint.red : paint.bronze, [[x, -0.02, 0.098], [x + 0.01, -0.12, 0.125], [x + 0.004, -0.24 - k * 0.04, 0.145]], () => 0.0062, 3)),
      ],
      skirts: [{ cloth: paint.cream, trim: paint.red, long: 0.455, count: 15, from: [0.094, 0.076], to: [0.18, 0.15] }, { cloth: robe, trim: paint.bronze, long: 0.42, count: 17, to: [0.2, 0.17], open: 0.42, top: -0.004, from: [0.11, 0.092] }],
      robed: true,
      cloth: robe,
      trousers: '#4a3b34',
      arms: ['long', 'long'],
      holds: [{ pole: [0.03, 1, 0] }, { out: [0.1, 1, 0.2], spread: 0.32, curl: 0.5 }],
      size: 1.05,
      cloak: { wide: 0.46, long: 0.74, turn: [0.14, 0, 0.02], sway: 0.04, torn: 0.13, outer: paint.cloak, sign: 0.17 },
    },
  );
  const spirit = plus(rig.arms[1].hand, [0.012, 0.05, 0.01]);
  const at = (x: number, y: number, z: number) => plus(spirit, [x, y, z]);
  return [
    ...crag(paint, { seed: 9.1 }),
    ...relic(paint, [0.17, 0.1, 0.17], 0.45, 0.95),
    ...lostSword([-0.21, 0.27, -0.12], [0.18, 0.3, 0.3], 0.9),
    ...shards([0.18, 0.07, -0.18], 0.18, 1),
    ...ribs(paint, [-0.13, 0.07, 0.2], [0, 1.1, 0], 0.4, 3),
    ...gravel([[0.02, 0.23], [-0.26, 0.05], [0.27, 0.03]]),
    ...cinders(paint, [0.03, 0.2], 0.05, 2, 14),
    ...ash([-0.24, 0.13], 0.08, 1),
    ...ash([0.03, -0.27], 0.1, 2),
    ...pieces,
    ...set(shardStaff(paint), staff, [0, 0.25, 0.02], 1.06),
    ...flames(paint, plus(spirit, [0, -0.022, 0]), 0.12, 1, 5),
    ...glow(...whelp(fierySkin(paint), {
      spine: [at(0.02, 0.01, 0.0), at(0.07, 0.07, 0.03), at(0.03, 0.14, 0.06), at(-0.03, 0.2, 0.02), at(0.0, 0.28, -0.02), at(0.06, 0.33, 0.02), at(0.05, 0.39, 0.06)],
      thick: 0.021,
      plain: true,
      look: [-0.55, 0.1, 0.8],
      wings: { at: 0.62, lift: 0.35, size: 0.27, spread: 0.45 },
      head: 0.55,
      open: 0.5,
    }).filter((p) => p.color !== '#efe3c6')),
  ];
}

const kettle = (paint: Paint): Piece[] => [
  ...metal(tube(shade(paint.iron, 0.9), [0, 0.0, 0], [0, 0.075, 0], [0.03, 0.05, 0.055, 0.052, 0.045]), tube(paint.bronze, [0, 0.07, 0], [0, 0.082, 0], [0.047, 0.052, 0.049]), ...[-1, 1].map((s) => limb(paint.iron, [s * 0.09, -0.08, 0.02], [0, 0.2, 0], 0.011, 0.009)), limb(paint.iron, [0, -0.08, -0.09], [0, 0.2, 0], 0.011, 0.009), band(paint.bronze, [0, 0.185, 0], [0, 1, 0], 0.013, 0.02)),
  ...chain(paint.edge, [[0, 0.18, 0], [0.002, 0.13, 0], [0, 0.08, 0]], 0.0038),
  ...glow(bead('#c25a14', [0, 0.078, 0], [0.084, 0.012, 0.084])),
];

export function emberMatriarch(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const cane: Vec = [-0.24, 0.575, 0.12];
  const scroll: Vec = [0.21, 0.72, 0.24];
  const robe = '#4b3a40';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [0.02, 0.535, -0.05],
      yaw: 0.05,
      torso: [0.44, 0.1, 0.03],
      gaze: [0.1, 0.24, 0.05],
      feet: [{ at: [-0.1, 0.08, 0.0], toe: -0.3 }, { at: [0.09, 0.08, -0.03], toe: 0.3 }],
      hands: [cane, scroll],
      elbows: [[-1, -0.5, -0.3], [1, -0.7, 0]],
      broad: 0.92,
    },
    {
      look: { skin: SKINS.tan, hair: HAIRS.ash, mood: 'merry', iris: '#6a4a22', jaw: 0.86, old: true, scar: true, stripe: paint.red },
      top: [...swept(HAIRS.ash, -0.02, 13, 0.002), ...bun(HAIRS.ash, paint.bone), ...horn(paint.bone, '#6b5344', [[0.02, 0.1, -0.05], [0.07, 0.13, -0.06], [0.11, 0.12, -0.05]], 0.008, 3), ...set(crest(paint.bronze, paint.ember, [0, 0, 0], 0.03), [0.034, 0.064, 0.036], [-0.3, 0.5, 0])],
      body: [
        ...tunic(paint, robe, paint.bronze, { slim: 0.96, bust: true }),
        ...sash(paint.red, [[-0.1, 0.02, 0.03], [-0.03, 0.0, 0.096], [0.05, 0.012, 0.09], [0.1, 0.02, 0.02]], 0.05),
        ...shawl(paint, paint.cloak, { long: 0.13, wide: 0.186 }),
        ...mantle(paint, { long: 0.045, wide: 0.105, deep: 0.082, rows: 3, count: 24, y: 0.35 }),
        ...amulet(paint, 0.18, 0.138),
        ...set(pouch(paint.leather, paint.brass, 1.1), [-0.105, -0.02, 0.09], [0, -0.7, 0]),
      ],
      skirts: [{ cloth: robe, trim: paint.bronze, long: 0.42, count: 17, from: [0.094, 0.076], to: [0.175, 0.155] }, { cloth: '#6a241d', trim: paint.brass, long: 0.26, count: 17, to: [0.16, 0.14], open: 0.5, top: -0.004, from: [0.11, 0.092] }],
      robed: true,
      cloth: robe,
      trousers: '#33292c',
      arms: ['long', 'long'],
      holds: [{ pole: [0.05, 1, 0.05] }, { out: [-0.3, 0.9, 0.3], spread: 0.18, curl: 0.8 }],
      size: 1.03,
    },
  );
  const tally = rig.arms[1].hand;
  const fall = ([[0.0, 0.02, 0.03], [0.02, -0.06, 0.065], [0.03, -0.17, 0.045], [0.02, -0.28, 0.06], [0.03, -0.38, 0.05], [0.05, -0.47, 0.075], [0.01, -0.555, 0.03]] as Vec[]).map((p) => plus(tally, p));
  return [
    ...crag(paint, { seed: 10.3 }),
    ...campfire(paint, [-0.185, 0.075, 0.19], 0.8, 2),
    ...set(kettle(paint), [-0.185, 0.165, 0.19], [0, 0.4, 0], 0.95),
    ...boulder([0.18, 0.065, -0.14], 0.19, 0.11, 0.8, paint),
    ...set([...rimmed(paint.bronze, paint.red, [[0, 0.5], [0.4, 0.4], [0.46, -0.1], [0.24, -0.4], [0, -0.5], [-0.24, -0.4], [-0.46, -0.1], [-0.4, 0.4]], [0, 0, 0], [0.17, 0.2, 0.018]), ...crest(paint.brass, paint.ember, [0, 0.005, 0.022], 0.09)], [0.15, 0.255, -0.1], [-0.35, 0.25, 0.1]),
    ...gravel([[0.0, 0.22], [0.27, 0.08], [-0.26, -0.02], [-0.06, -0.24]]),
    ...cinders(paint, [0.0, 0.14], 0.05, 1, 12),
    ...ash([-0.25, -0.1], 0.09, 1),
    ...ash([0.04, -0.27], 0.09, 2),
    ...ash([0.26, 0.0], 0.07, 3),
    ...pieces,
    ...set([...haft('#5a3d2c', -0.5, 0.09, 0.0125, 5), ...wrapped(paint.red, -0.05, 0.05, 0.0125), ...horn(paint.bone, '#6b5344', [[0, 0.08, 0], [0.0, 0.12, 0.015], [0, 0.14, 0.055], [0, 0.12, 0.09]], 0.0185, 4), band(paint.bronze, [0, 0.085, 0], [0, 1, 0], 0.017, 0.016), spike(paint.iron, [0, -0.48, 0], [0, -0.53, 0], 0.014)], cane, [0, 0.2, 0.02], 0.96),
    ...ribbon(fall, 0.115, mix(paint.cream, '#b8925c', 0.3)),
    ...set([tube('#6a452e', [-0.085, 0, 0], [0.085, 0, 0], [0.0085, 0.009, 0.0085]), ...metal(...[-1, 1].map((s) => bead(paint.brass, [s * 0.09, 0, 0], [0.024, 0.024, 0.024]))), tube(mix(paint.cream, '#b8925c', 0.3), [-0.058, 0, 0], [0.058, 0, 0], [0.016, 0.0165, 0.016])], fall[0], [0, 0.1, 0]),
    slab(paint.red, plus(fall[6], [0, 0.02, 0.01]), [0.02, 0.02, 0.01]),
  ];
}
