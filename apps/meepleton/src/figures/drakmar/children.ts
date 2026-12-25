import { shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';
import { bead, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { metal, set } from '../kit.ts';
import { tube } from '../parts.ts';
import { haft } from './arms.ts';
import { civilian, HAIRS, SKINS } from './cast.ts';
import { ash, boulder, cinders, crag, gravel, relic, shards, stump } from './crag.ts';
import { drake, drakeWing, egg, type Hide } from './drakes.ts';
import { braid, scalp, shell, tousled } from './faces.ts';
import { belt, shawl, tunic, vest } from './garb.ts';
import { both, cord, crest, horn, lock, minus, orient, type Paint, paintOf, plus, pouch, sash, spike, taper } from './parts.ts';
import { spot } from './rig.ts';

const small = (pieces: readonly Piece[], size = 0.66): Piece[] => set(pieces, [0, 0.08 * (1 - size), 0], [0, 0, 0], size);
const TIMBER = '#9a6d40';
const toyDrake = (paint: Paint): Hide => ({ hide: '#a3713f', belly: '#c79a62', horn: paint.red, tip: paint.cream, eye: '#2a1a14', maw: '#7a2a20' });

function patched(paint: Paint): Piece[] {
  const wing = drakeWing({ bone: TIMBER, skin: paint.cream, claw: shade(TIMBER, 0.7), wrist: [0.2, 0.3, 0], elbow: [0.1, 0.12, 0.02], heel: [0.05, -0.18, 0], fingers: [[0.46, 0.42, -0.02], [0.55, 0.18, 0.01], [0.46, -0.05, 0.02], [0.28, -0.2, 0.02]] });
  const lash = (at: Vec, k: number): Piece[] => [0, 1].map((n) => tube(k % 2 ? paint.red : '#6a4a30', plus(at, [-0.018, -0.012 + n * 0.014, 0.018]), plus(at, [0.018, 0.0 + n * 0.014, 0.018]), [0.0055, 0.0065, 0.0055]));
  return [
    ...wing,
    ...set([slab(paint.red, [0, 0, 0], [0.09, 0.08, 0.008]), ...[-1, 1].flatMap((s) => [-0.024, 0, 0.024].map((x) => slab(paint.strap, [x, s * 0.04, 0.005], [0.004, 0.018, 0.004])))], [0.34, 0.15, 0.022], [0, 0, 0.4]),
    ...set([slab('#7f8a5a', [0, 0, 0], [0.07, 0.07, 0.008]), ...[-1, 1].flatMap((s) => [-0.018, 0.018].map((y) => slab(paint.strap, [s * 0.035, y, 0.005], [0.018, 0.004, 0.004])))], [0.24, -0.02, 0.024], [0, 0, -0.3]),
    ...lash([0.2, 0.3, 0.012], 1),
    ...lash([0.1, 0.12, 0.03], 0),
  ];
}

export function woodenwing(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const cloth = '#66241c';
  const { rig, pieces } = civilian(
    paint,
    {
      hips: [0.0, 0.565, 0.02],
      yaw: 0,
      torso: [0.32, 0, -0.1],
      gaze: [-0.12, 0.06, 0.08],
      feet: [{ at: [-0.07, 0.08, 0.08], toe: -0.15 }, { at: [0.12, 0.24, -0.27], toe: 0.2, heel: 0.05 }],
      hands: [[-0.42, 0.9, 0.1], [0.44, 0.8, 0.1]],
      elbows: [[-0.4, -0.6, 0.6], [0.4, -0.6, 0.6]],
      knees: [[-0.15, 0, 1], [0.2, -0.4, 1]],
      broad: 0.86,
    },
    {
      look: { skin: SKINS.ruddy, hair: HAIRS.straw, mood: 'glee', young: true, iris: '#3f7a8a', jaw: 0.94 },
      top: [
        ...tousled(HAIRS.straw, 0.05),
        ...set([...shell(paint, '#77604a'), ...both(horn(TIMBER, paint.cream, [[0.05, 0.06, 0], [0.09, 0.09, 0], [0.1, 0.145, 0.01]], 0.018, 4)), ...both([bead(paint.cream, [0.026, 0.058, 0.052], [0.022, 0.024, 0.012]), bead('#241a18', [0.026, 0.057, 0.058], [0.01, 0.013, 0.008])]), ...[-2, -1, 0, 1, 2].map((k) => lock(paint.cream, [k * 0.014, 0.018, 0.068 - Math.abs(k) * 0.004], [k * 0.0145, -0.002, 0.073 - Math.abs(k) * 0.004], 0.011))], [0, 0.012, 0.004], [-0.12, 0, 0.09], 1.1),
      ],
      body: [...tunic(paint, cloth, paint.cream, { slim: 0.94 }), ...sash(paint.cream, [[-0.103, 0.0, 0.02], [-0.03, -0.01, 0.094], [0.05, 0.006, 0.086], [0.103, 0.0, 0.02], [0.06, 0.0, -0.08], [-0.06, 0.0, -0.08], [-0.103, 0.0, 0.02]], 0.036), ...both(sash(paint.strap, [[0.03, 0.1, 0.09], [0.066, 0.25, 0.088], [0.07, 0.335, 0.0], [0.05, 0.25, -0.09]], 0.022, paint.brass))],
      skirts: [{ cloth, trim: paint.cream, long: 0.18, count: 13 }],
      cloth,
      trousers: '#6a5a44',
      arms: ['rolled', 'rolled'],
      holds: [{ out: [0, -0.3, 1], spread: 0.36, curl: 0.2 }, { out: [0, -0.3, 1], spread: 0.36, curl: 0.2 }],
      brawn: 0.8,
      size: 1.42,
    },
  );
  const back = spot(rig.torso, [0, 0.25, -0.12]);
  const seat = spot(rig.torso, [0, 0.0, -0.09]);
  return [
    ...crag(paint, { seed: 11.2, count: 11, gap: 0.009 }),
    ...boulder([0.16, 0.065, -0.14], 0.2, 0.08, 1.9),
    ...relic(paint, [-0.19, 0.1, 0.12], -0.4, 0.7),
    ...gravel([[0.1, 0.18], [-0.05, 0.24], [0.25, 0.05]]),
    ...cinders(paint, [0.15, 0.1], 0.045, 1, 10),
    ...ash([-0.24, -0.06], 0.1, 1),
    ...ash([0.23, 0.12], 0.08, 2),
    ...ash([-0.05, -0.26], 0.1, 3),
    ...ash([0.02, 0.27], 0.07, 4),
    ...small([
      ...pieces,
      ...both(patched(paint)).map((p) => set([p], back, [0.12, 0, -0.1], 1.0)[0]),
      ...set([slab(TIMBER, [0, 0, 0], [0.2, 0.05, 0.022]), slab(shade(TIMBER, 0.8), [0, -0.08, 0], [0.16, 0.04, 0.02])], back, [0.32, 0, -0.1]),
      ...cord('#b89a68', [seat, plus(seat, [0.0, -0.05, -0.12]), plus(seat, [0.03, -0.12, -0.22]), plus(seat, [0.0, -0.08, -0.34]), plus(seat, [-0.03, 0.0, -0.4])], taper(0.02, 0.012), 5),
      ...[0.3, 0.55, 0.8].map((t) => slab(paint.red, plus(seat, [0.012, -0.12 * Math.sin(t * 2.6) + 0.03, -0.4 * t]), [0.012, 0.06, 0.05], [0.7, 0, 0])),
      spike(paint.red, plus(seat, [-0.03, 0.0, -0.39]), plus(seat, [-0.06, 0.05, -0.47]), 0.034),
    ]),
  ];
}

export function hatchlingRider(livery: Livery): Piece[] {
  const paint = paintOf(livery);
  const cloth = '#8a6230';
  const rein: Vec = [-0.045, 0.6, 0.225];
  const wave: Vec = [0.3, 1.02, 0.12];
  const top: Vec = [-0.07, 0.7, 0.33];
  const tail: Vec = [0.1, 0.17, -0.36];
  const { pieces } = civilian(
    paint,
    {
      hips: [0.0, 0.6, -0.02],
      yaw: 0,
      torso: [0.08, -0.05, 0.07],
      gaze: [-0.06, 0.05, 0.08],
      feet: [{ at: [-0.16, 0.2, 0.14], toe: -0.3 }, { at: [0.12, 0.08, -0.04], toe: 0.35, heel: 0.05 }],
      hands: [rein, wave],
      elbows: [[-1, -0.6, -0.2], [1, -0.4, 0]],
      broad: 0.86,
    },
    {
      look: { skin: SKINS.deep, hair: HAIRS.coal, mood: 'glee', young: true, iris: '#6a4018', jaw: 0.9, stripe: paint.cream },
      top: [...scalp(HAIRS.coal), ...both([bead(HAIRS.coal, [0.058, 0.052, -0.02], [0.046, 0.046, 0.046]), bead(paint.red, [0.052, 0.048, -0.018], [0.036, 0.05, 0.05])]), ...both(braid(HAIRS.coal, paint.brass, [[0.066, 0.045, -0.02], [0.105, 0.015, -0.03], [0.115, -0.055, -0.015]], 0.022)), ...[-0.03, -0.01, 0.012, 0.032].map((x) => lock(HAIRS.coal, [x, 0.07, 0.038], [x * 1.2, 0.038, 0.058], 0.022))],
      body: [...tunic(paint, cloth, paint.red, { slim: 0.92 }), ...vest(paint, '#7a2c22', { slim: 0.95 }), ...belt(paint, { wide: 0.106, deep: 0.86 }), ...set(pouch(paint.leather, paint.brass), [0.11, -0.02, 0.07], [0, 1, 0]), ...shawl(paint, paint.red, { long: 0.05, wide: 0.165, deep: 0.11, fringe: false })],
      skirts: [{ cloth, trim: paint.red, long: 0.14, to: [0.17, 0.15] }],
      cloth,
      trousers: '#59463c',
      furry: true,
      arms: ['rolled', 'rolled'],
      holds: [{ pole: minus(top, tail) }, { pole: [0.25, 1, 0.1] }],
      brawn: 0.8,
      size: 1.42,
    },
  );
  const way = minus(top, tail);
  return [
    ...crag(paint, { seed: 12.6, count: 11, gap: 0.009 }),
    ...stump([-0.2, 0.07, -0.13], 0.055, 0.1),
    ...egg('#4a4046', paint.ember, [0.19, 0.075, 0.12], 0.12, 0.15),
    ...shards([0.17, 0.07, -0.18], 0.13, 2),
    ...gravel([[-0.02, 0.22], [-0.22, 0.12], [0.08, 0.24]]),
    ...ash([-0.26, 0.03], 0.09, 1),
    ...ash([0.26, 0.0], 0.09, 2),
    ...ash([0.0, -0.26], 0.09, 3),
    ...ash([-0.14, 0.23], 0.07, 4),
    ...small([
      ...pieces,
      ...set(haft('#7d5533', 0, Math.hypot(...way), 0.0165, 4), tail, orient(way, [0, 0, 1])),
      ...set([...drake(toyDrake(paint), { open: 0.25, horns: 0.8 }), ...cord('#a3713f', [[0, 0.0, -0.01], [0, -0.05, -0.035], [0, -0.1, -0.03]], taper(0.036, 0.024), 3)], plus(top, [0, 0.07, 0.03]), [0.22, -0.25, 0], 1.2),
      ...[0, 1, 2, 3, 4, 5].map((k) => lock(k % 2 ? paint.red : paint.cream, plus(top, [0.012, 0.09 - k * 0.03, -0.03]), plus(top, [0.05 + (k % 3) * 0.015, 0.075 - k * 0.034, -0.12]), 0.026)),
      ...cord(paint.strap, [plus(top, [-0.045, 0.06, 0.09]), plus(rein, [-0.06, 0.04, 0.06]), rein], () => 0.0055, 3),
      ...metal(...[-1, 1].map((s) => tube(paint.bronze, plus(tail, [s * 0.05, 0, 0]), plus(tail, [s * 0.066, 0, 0]), [0.05, 0.053, 0.05]))),
      ...[-1, 1].map((s) => tube('#8a5f3a', plus(tail, [s * 0.046, 0, 0]), plus(tail, [s * 0.07, 0, 0]), [0.044, 0.044])),
      tube(TIMBER, plus(tail, [-0.08, 0, 0]), plus(tail, [0.08, 0, 0]), [0.01, 0.01]),
      ...set([...haft('#7d5533', -0.09, 0.36, 0.0115, 2), slab(paint.red, [0.09, 0.28, 0], [0.17, 0.12, 0.008]), slab(paint.cream, [0.09, 0.225, 0], [0.17, 0.014, 0.011]), ...crest(paint.brass, paint.ember, [0.09, 0.285, 0.006], 0.085), bead(paint.brass, [0, 0.365, 0], [0.03, 0.03, 0.03])], wave, [0.04, 0.15, -0.2], 1.1),
    ]),
  ];
}
