import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { gem, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { around, metal, set } from '../kit.ts';
import { glow, tube } from '../parts.ts';
import { lantern, pick, smithHammer } from './arms.ts';
import { civilian, HAIRS, SKINS, wield } from './cast.ts';
import { ash, boulder, cinders, crag, gravel, ore, shards } from './crag.ts';
import { beard, braid, goggles, kerchief, shell, swept } from './faces.ts';
import { apron, belt, harness, tunic, vest } from './garb.ts';
import { cord, minus, oval, type Paint, paintOf, plus, pouch, ropeCoil } from './parts.ts';
import { spot } from './rig.ts';

const headlamp = (paint: Paint): Piece[] => [
  ...metal(tube(paint.bronze, [0, 0.058, 0.05], [0, 0.064, 0.082], [0.018, 0.022, 0.024]), tube(paint.bronze, [0, 0.026, -0.006], [0, 0.034, -0.007], [0.079, 0.083, 0.079])),
  ...glow(tube(paint.heat, [0, 0.063, 0.08], [0, 0.0645, 0.087], [0.019, 0.014])),
];

export function veinbreaker(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const low: Vec = [0.055, 0.73, 0.27];
  const high: Vec = [-0.16, 0.97, 0.17];
  const { pieces } = civilian(
    paint,
    {
      hips: [-0.03, 0.55, -0.05],
      yaw: 0.05,
      torso: [0.16, 0.0, 0.1],
      gaze: [0.24, 0.22, -0.02],
      feet: [{ at: [-0.18, 0.08, -0.04], toe: -0.55 }, { at: [0.12, 0.08, -0.08], toe: 0.45 }],
      hands: [high, low],
      elbows: [[-1, 0.05, 0], [1, -0.7, 0]],
      broad: 1.08,
    },
    {
      look: { skin: SKINS.tan, hair: HAIRS.coal, mood: 'fierce', iris: '#4a3018', jaw: 1.06, soot: true },
      top: [...shell(paint), ...headlamp(paint), ...beard(HAIRS.coal, 0.07)],
      body: [...tunic(paint, '#8d7a58', paint.red), ...vest(paint, '#4a3026', { furry: false }), ...harness(paint, -1), ...belt(paint, { wide: 0.109, deep: 0.86 }), ...set(pouch(paint.leather, paint.brass, 1.15), [0.108, -0.016, 0.076], [0, 0.9, 0]), ...ropeCoil('#a98f5e', [-0.105, 0.0, -0.05])],
      skirts: [{ cloth: '#8d7a58', trim: paint.red, long: 0.115 }],
      cloth: '#8d7a58',
      trousers: '#3f3638',
      knee: '#5a3626',
      arms: ['bare', 'bare'],
      holds: [{ pole: minus(high, low) }, { pole: minus(high, low) }],
      sooty: true,
      scales: [null, [paint.red, paint.deep]],
      brawn: 1.14,
    },
  );
  return [
    ...crag(paint, { seed: 4.9, count: 12, gap: 0.015 }),
    ...ore(paint, [0.13, 0.065, 0.15], 1.35, 0.4),
    ...ore(paint, [-0.18, 0.065, 0.18], 0.55, 2),
    ...shards([0.17, 0.07, -0.18], 0.2, 0.6),
    ...set(smithHammer(paint), [-0.17, 0.15, -0.18], [1.2, 0.5, 0.3], 0.75),
    ...gravel([[-0.05, 0.22], [0.02, 0.06], [-0.26, 0.05], [0.27, 0.03]]),
    ...cinders(paint, [-0.05, 0.1], 0.07, 4, 20),
    ...ash([-0.26, -0.08], 0.08, 1),
    ...ash([0.03, -0.26], 0.08, 2),
    ...pieces,
    ...wield(pick(paint), low, high, -0.2, [0.1, 0.1, 1], 1.12),
  ];
}

function basket(paint: Paint): Piece[] {
  const staves = around(14, (a, k) => tube(k % 2 ? '#7a5836' : '#5f4229', [Math.sin(a) * 0.078, -0.13, Math.cos(a) * 0.062], [Math.sin(a) * 0.118, 0.15, Math.cos(a) * 0.092], [0.011, 0.0125, 0.011]));
  const hoops = [-0.11, -0.05, 0.01, 0.07, 0.135].flatMap((y, k) => {
    const r = 0.081 + (y + 0.13) * 0.143;
    return cord(k % 2 ? '#8a6540' : '#6d4d30', around(13, (a): Vec => [Math.sin(a) * r * 1.04, y, Math.cos(a) * r * 0.82], 0, Math.PI * 2 - 0.001), () => 0.0095, 1);
  });
  return [
    oval(tube('#2c1f1a', [0, -0.13, 0], [0, 0.13, 0], [0.074, 0.112]), 1, 0.79),
    ...staves,
    ...hoops,
    ...Array.from({ length: 20 }, (_, k) => {
      const a = k * 2.4;
      const r = 0.092 * Math.sqrt(k / 20);
      const lit = k % 5 !== 2;
      const lump = gem(lit ? (k % 3 ? paint.ember : paint.heat) : '#3d363b', [Math.sin(a) * r, 0.145 + 0.045 * (1 - k / 20), Math.cos(a) * r * 0.78], [0.058, 0.052, 0.05], [k, a, 0.6]);
      return lit ? glow(lump)[0] : lump;
    }),
  ];
}

export function orebearer(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const lamp: Vec = [0.31, 0.95, 0.2];
  const staff: Vec = [-0.29, 0.66, 0.17];
  const cloth = '#66241c';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [0, 0.57, 0.01],
      yaw: 0.15,
      torso: [0.24, 0.05, 0.03],
      gaze: [-0.02, 0.28, 0.02],
      feet: [{ at: [-0.13, 0.08, -0.13], toe: -0.4, heel: 0.045 }, { at: [0.13, 0.12, 0.12], toe: 0.2 }],
      hands: [staff, lamp],
      elbows: [[-0.9, -0.7, -0.3], [0.9, -0.9, 0.1]],
      broad: 0.97,
    },
    {
      look: { skin: SKINS.deep, hair: HAIRS.coal, mood: 'merry', iris: '#5a3416', jaw: 0.87, soot: true },
      top: [...swept(HAIRS.coal, 0.02, 11, 0.003), ...kerchief('#7a5a34'), ...goggles(paint).map((p) => ({ ...p, at: [p.at[0], p.at[1] + 0.018, p.at[2] - 0.001] as Vec })), ...braid(HAIRS.coal, paint.brass, [[0.05, -0.03, 0.01], [0.068, -0.1, 0.04], [0.062, -0.19, 0.06]], 0.02)],
      body: [...tunic(paint, cloth, paint.bronze, { slim: 0.93, bust: true }), ...apron(paint, '#54382a'), ...belt(paint, { wide: 0.12, deep: 0.94 }), ...set(pouch(paint.leather, paint.brass), [-0.112, -0.016, 0.07], [0, -1, 0])],
      skirts: [{ cloth, trim: paint.bronze, long: 0.2, open: 0.62, count: 13 }],
      flap: { hide: '#54382a', long: 0.23 },
      cloth,
      trousers: '#41383a',
      furry: false,
      arms: ['rolled', 'long'],
      gloved: '#4a3026',
      scales: [[paint.iron, paint.soot], null],
      holds: [{ pole: [0.06, 1, 0] }, { pole: [0.1, 0.25, 1] }],
      size: 1.03,
    },
  );
  const load = spot(rig.torso, [0, 0.17, -0.205]);
  return [
    ...crag(paint, { seed: 7.9 }),
    ...boulder([0.14, 0.065, 0.12], 0.2, 0.065, 1.1, paint),
    ...ore(paint, [0.19, 0.065, -0.12], 0.75, 1),
    ...ore(paint, [-0.12, 0.065, 0.2], 0.5, 3),
    ...shards([-0.03, 0.07, -0.25], 0.13, 2),
    ...set([slab('#6a452e', [0, 0.008, 0], [0.2, 0.014, 0.032]), slab('#6a452e', [0, 0.008, 0.07], [0.2, 0.014, 0.032]), ...metal(...[-0.075, 0.075].map((x) => slab(shade(paint.iron, 0.9), [x, 0.022, 0.035], [0.012, 0.014, 0.15])))], [0.03, 0.075, 0.02], [0, 0.9, 0]),
    ...gravel([[-0.24, 0.08], [0.02, 0.24], [0.26, 0.05], [-0.2, -0.18]]),
    ...ash([-0.27, -0.02], 0.08, 1),
    ...ash([0.23, 0.19], 0.06, 2),
    ...pieces,
    ...set(basket(paint), load, [0.2, 0.05, 0.04], 1.08),
    ...[-1, 1].flatMap((s) => cord(paint.strap, [spot(rig.torso, [s * 0.075, 0.24, -0.11]), spot(rig.torso, [s * 0.082, 0.345, -0.03]), spot(rig.torso, [s * 0.08, 0.31, 0.075]), spot(rig.torso, [s * 0.1, 0.18, 0.075]), spot(rig.torso, [s * 0.108, 0.1, -0.05])], () => 0.0115, 3)),
    ...set(pick(paint, -0.54), staff, [0, 1.1, 0.03], 1.12).map((p) => ({ ...p, at: plus(p.at, [0, 0.06, 0]) })),
    ...set(lantern(paint), plus(lamp, [0.012, -0.03, 0.016]), [0.06, 0.4, 0.08], 1.25),
  ];
}
