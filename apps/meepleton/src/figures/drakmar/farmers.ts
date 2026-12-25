import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { around, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { crook, fork } from './arms.ts';
import { civilian, HAIRS, SKINS } from './cast.ts';
import { ash, boulder, cinders, crag, gravel, shards } from './crag.ts';
import { egg, type Hide, redDrake, whelp } from './drakes.ts';
import { beard, braid, kerchief, tousled } from './faces.ts';
import { amulet, belt, shawl, tunic, vest } from './garb.ts';
import { cord, lock, mantle, oval, type Paint, paintOf, plus, pouch, taper } from './parts.ts';
import { spot } from './rig.ts';

const MOSS_DRAKE: Hide = { hide: '#7a5a34', belly: '#c9a468', horn: '#4a3a30', tip: '#d8c49a', eye: '#ffc021', maw: '#6e1c1a' };

function strawHat(paint: Paint): Piece[] {
  const straw = '#b08d4e';
  return [
    oval(tube(straw, [0, 0.03, -0.006], [0, 0.116, -0.01], [0.066, 0.064, 0.056, 0.05, 0.032]), 1, 1.12),
    oval(tube(shade(straw, 0.9), [0, 0.022, -0.004], [0, 0.046, -0.006], [0.148, 0.13, 0.096, 0.064]), 1, 1.02),
    ...around(26, (a, k) => cord(shade(straw, k % 2 ? 1.12 : 0.78), [[Math.sin(a) * 0.062, 0.049, -0.006 + Math.cos(a) * 0.066], [Math.sin(a) * 0.146, 0.026 + 0.004 * Math.sin(k * 2.1), -0.005 + Math.cos(a) * 0.149]], () => 0.0052, 1)).flat(),
    ...cord(shade(straw, 0.7), around(17, (a): Vec => [Math.sin(a) * 0.147, 0.0235, -0.004 + Math.cos(a) * 0.15], 0, Math.PI * 2 - 0.001), () => 0.0062, 1),
    oval(tube(paint.red, [0, 0.046, -0.007], [0, 0.066, -0.008], [0.0675, 0.0685, 0.0655]), 1, 1.12),
    ...[0, 1, 2].map((k) => lock(k % 2 ? paint.cream : paint.red, [0.066, 0.056, 0.0], [0.1 + k * 0.01, 0.11 - k * 0.018, -0.05 - k * 0.012], 0.018)),
  ];
}

export function drakeHerder(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const staff: Vec = [-0.28, 0.83, 0.14];
  const cloth = '#8d6a3c';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [-0.02, 0.585, -0.03],
      yaw: -0.05,
      torso: [0.1, 0.08, 0.05],
      gaze: [0.1, 0.36, -0.02],
      feet: [{ at: [-0.13, 0.08, 0.02], toe: -0.35 }, { at: [0.1, 0.08, -0.1], toe: 0.4 }],
      hands: [staff, [0.29, 0.62, 0.23]],
      elbows: [[-0.9, -0.8, -0.2], [0.8, -0.9, -0.2]],
      broad: 0.96,
    },
    {
      look: { skin: SKINS.umber, hair: HAIRS.rust, mood: 'merry', iris: '#4c6e35', jaw: 0.87 },
      top: [...tousled(HAIRS.rust, 0.034, 2), ...set(strawHat(paint), [0, 0.014, -0.008], [-0.2, 0, 0.05], 0.96), ...braid(HAIRS.rust, paint.brass, [[-0.052, -0.02, 0.005], [-0.074, -0.1, 0.03], [-0.07, -0.22, 0.055]], 0.024), ...braid(HAIRS.rust, paint.brass, [[0.052, -0.02, 0.005], [0.074, -0.1, 0.03], [0.07, -0.22, 0.055]], 0.024)],
      body: [...tunic(paint, cloth, paint.red, { slim: 0.93, bust: true }), ...shawl(paint, paint.cloak), ...belt(paint, { wide: 0.103, deep: 0.85 }), ...set(pouch(paint.leather, paint.brass, 1.2), [0.115, -0.016, 0.075], [0, 1, 0])],
      skirts: [{ cloth, trim: paint.red, long: 0.29, count: 17, to: [0.2, 0.17] }, { cloth: '#5e211b', trim: paint.bronze, long: 0.15, top: -0.008, open: 0.55, count: 15 }],
      cloth,
      trousers: '#4a3b34',
      furry: true,
      arms: ['long', 'rolled'],
      holds: [{ pole: [0, 1, 0] }, { out: [0.2, 1, 0.4], spread: 0.22, curl: 0.5 }],
      size: 1.03,
      cloak: { wide: 0.38, long: 0.6, turn: [0.16, 0.05, 0.02], sway: 0.05, torn: 0.06, outer: shade(cloth, 0.62), inner: '#33241c' },
    },
  );
  const perch = spot(rig.torso, [0.1, 0.355, -0.03]);
  return [
    ...crag(paint, { seed: 6.8, count: 12, gap: 0.009 }),
    ...boulder([-0.2, 0.065, -0.17], 0.17, 0.07, 1.5),
    ...gravel([[-0.02, 0.05], [-0.24, 0.12], [0.02, 0.27]]),
    ...ash([-0.27, 0.02], 0.1, 1),
    ...ash([-0.2, 0.2], 0.09, 2),
    ...ash([0.06, -0.26], 0.11, 3),
    ...ash([0.27, -0.05], 0.08, 4),
    ...pieces,
    ...set(crook(paint), staff, [0, 0.5, 0.02], 1.02),
    ...whelp(MOSS_DRAKE, {
      spine: [[-0.13, 0.115, 0.24], [-0.05, 0.1, 0.26], [0.04, 0.115, 0.23], [0.12, 0.155, 0.17], [0.2, 0.185, 0.13], [0.255, 0.265, 0.16], [0.25, 0.35, 0.21]],
      thick: 0.044,
      plain: true,
      look: [0.12, 0.5, 0.55],
      feet: [[0.02, 0.09, 0.13], [0.1, 0.09, 0.27], [0.15, 0.09, 0.07], [0.24, 0.09, 0.22]],
      wings: { at: 0.6, lift: 0.1, size: 0.2, spread: 1.0 },
      head: 0.78,
      open: 0.32,
      hips: [0.45, 0.45, 0.66, 0.66],
    }),
    ...whelp(redDrake(paint), {
      spine: [plus(perch, [0.05, -0.12, -0.12]), plus(perch, [0.07, -0.02, -0.1]), plus(perch, [0.05, 0.022, -0.04]), plus(perch, [0.035, 0.032, 0.03]), plus(perch, [0.045, 0.07, 0.07]), plus(perch, [0.055, 0.11, 0.075])],
      thick: 0.0215,
      plain: true,
      look: [0.5, -0.1, 0.85],
      feet: [plus(perch, [0.015, 0.0, 0.05]), plus(perch, [0.065, -0.008, 0.045])],
      wings: { at: 0.58, lift: 0.5, size: 0.17, spread: 0.6 },
      head: 0.46,
      open: 0.2,
      hips: [0.62, 0.62],
    }),
  ];
}

const nest = (at: Vec, wide: number): Piece[] =>
  [0, 1, 2].flatMap((row) =>
    around(17, (a, k) => {
      const r = wide * (0.8 + row * 0.13);
      const y = at[1] + 0.012 + row * 0.02;
      const swing = 0.5 + 0.18 * Math.sin(k * 2.7);
      return cord(['#8d6f42', '#6d5230', '#a98a56', '#4f3a26'][(k + row) % 4], [[at[0] + Math.sin(a) * r, y, at[2] + Math.cos(a) * r], [at[0] + Math.sin(a + swing) * r * 1.06, y + 0.014 * Math.sin(k * 3.1) + 0.008, at[2] + Math.cos(a + swing) * r * 1.06]], taper(0.0085, 0.005), 1);
    }, row * 0.2).flat(),
  );

export function nestKeeper(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const grasp: Vec = [-0.3, 0.75, 0.12];
  const cloth = '#5e211b';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [-0.03, 0.58, -0.05],
      yaw: 0.05,
      torso: [0.13, 0.14, 0.02],
      gaze: [0.28, 0.32, 0.06],
      feet: [{ at: [-0.16, 0.08, -0.02], toe: -0.45 }, { at: [0.09, 0.08, -0.13], toe: 0.45 }],
      hands: [grasp, [0.085, 0.7, 0.21]],
      elbows: [[-0.9, -0.7, -0.2], [1, -0.9, 0]],
      broad: 1.04,
    },
    {
      look: { skin: SKINS.olive, hair: HAIRS.ash, mood: 'merry', iris: '#5a6a38', jaw: 1.04, old: true },
      top: [...kerchief('#5a201a'), ...beard(HAIRS.ash, 0.06)],
      body: [...tunic(paint, cloth, paint.cream), ...vest(paint, '#6b4a30'), ...belt(paint, { wide: 0.109, deep: 0.86 }), ...amulet(paint, 0.2, 0.118), ...set(pouch(paint.leather, paint.brass, 1.1), [-0.108, -0.016, 0.076], [0, -0.9, 0]), ...mantle(paint, { long: 0.05, wide: 0.145, deep: 0.1, rows: 4 })],
      skirts: [{ cloth, trim: paint.cream, long: 0.2 }],
      cloth,
      trousers: '#7a6748',
      furry: true,
      arms: ['rolled', 'rolled'],
      scales: [[paint.bronze, shade(paint.bronze, 0.8)], null],
      holds: [{ pole: [0, 1, 0] }, { out: [0, 0.9, 0.5], spread: 0.16, curl: 0.7 }],
      size: 1.05,
    },
  );
  const cradle = spot(rig.torso, [0.1, 0.105, 0.17]);
  return [
    ...crag(paint, { seed: 8.8, count: 12, gap: 0.01 }),
    ...nest([0.125, 0.075, 0.13], 0.125),
    ...egg('#5a2a26', paint.ember, [0.09, 0.082, 0.15], 0.125, 0.12),
    ...egg('#4a4046', paint.ember, [0.165, 0.082, 0.1], 0.115, -0.16),
    ...whelp(redDrake(paint), {
      spine: [[0.21, 0.1, 0.1], [0.225, 0.095, 0.16], [0.19, 0.115, 0.205], [0.16, 0.16, 0.215], [0.158, 0.205, 0.232]],
      thick: 0.0235,
      look: [-0.35, 0.45, 0.8],
      feet: [[0.14, 0.13, 0.245], [0.2, 0.13, 0.245]],
      head: 0.55,
      open: 0.42,
      hips: [0.55, 0.55],
    }),
    ...shards([0.16, 0.07, -0.2], 0.15, 1.3),
    ...boulder([-0.18, 0.065, -0.18], 0.15, 0.06, 0.4, paint),
    ...gravel([[-0.08, 0.2], [-0.25, 0.12], [-0.03, 0.05]]),
    ...cinders(paint, [-0.13, 0.13], 0.045, 1, 12),
    ...ash([-0.26, 0.05], 0.09, 1),
    ...ash([0.0, -0.26], 0.09, 2),
    ...pieces,
    ...set(fork(paint), grasp, [0, 0.35, 0.02], 1.0),
    ...egg('#4a4046', paint.ember, cradle, 0.155, 0.2),
    ...around(11, (a, k) => lock(k % 2 ? '#b08d4e' : '#8d6f42', plus(cradle, [Math.sin(a) * 0.03, 0.016, Math.cos(a) * 0.03]), plus(cradle, [Math.sin(a) * 0.075, 0.01 - 0.03 * (k % 3), Math.cos(a) * 0.065]), 0.012)),
  ];
}
