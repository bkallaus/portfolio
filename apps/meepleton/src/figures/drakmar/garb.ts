import { mix, shade } from '../../avatars/dye.ts';
import { bead, type Piece, slab, type Vec } from '../../avatars/piece.ts';
import { along, around, drape, metal, set } from '../kit.ts';
import { type Outline, plate, tube } from '../parts.ts';
import { boneDrake, bronzeDrake, drake, type Hide } from './drakes.ts';
import { band, both, cord, crack, crest, cuff, facing, lock, mail, minus, oval, type Paint, plus, rivets, sash, span, spike, stand, taper, unit } from './parts.ts';
import { type Arm, type Frame, type Leg, spot } from './rig.ts';

const { sin, cos, PI } = Math;
const TASSET: Outline = [[-0.46, 0.5], [0.46, 0.5], [0.5, 0.05], [0.3, -0.28], [0, -0.5], [-0.3, -0.28], [-0.5, 0.05]];
const TOE = 0.105;

export type Boot = { sole: string; upper: string; trim: string; claws?: string; shiny?: boolean };
export function foot({ ankle, step, front }: Leg, { sole, upper, trim, claws, shiny = false }: Boot): Piece[] {
  const lift = step.heel ?? 0;
  const ball: Vec = plus(step.at, front, 0.05);
  const heel: Vec = [ankle[0], ankle[1] - 0.034, ankle[2]];
  const way = lift ? unit(minus(plus(ball, [0, 0.012, 0]), heel)) : front;
  const dress = (p: Piece): Piece => (shiny ? { ...p, metal: true } : p);
  return stand(
    [
      ...[
        tube(upper, [0, 0.062, -0.006], [0, 0.0, -0.002], [0.042, 0.045, 0.049, 0.046]),
        bead(upper, [0, 0.008, -0.022], [0.084, 0.056, 0.076]),
        ...[0, 1, 2, 3].map((k) => bead(k % 2 ? shade(upper, 0.86) : upper, [0, 0.016 - k * 0.0042, 0.022 + k * 0.023], [0.09 - k * 0.003, 0.054 - k * 0.0062, 0.05])),
        ...cord(trim, [[-0.043, 0.006, 0.05], [0, 0.034, 0.056], [0.043, 0.006, 0.05]], () => 0.0052, 3),
      ].map(dress),
      slab(sole, [0, -0.0145, 0.028], [0.086, 0.014, 0.156]),
      ...(claws ? [-1, 0, 1].map((k) => spike(claws, [k * 0.024, 0.004, 0.09], [k * 0.034, -0.012, TOE + 0.044 - Math.abs(k) * 0.01], 0.0105)) : []),
    ],
    heel,
    lift ? plus([0, 1, 0], way, -way[1]) : [0, 1, 0],
    way,
  );
}

const thighOf = (leg: Leg, pieces: readonly Piece[]) => stand(pieces, leg.hip, minus(leg.knee, leg.hip), leg.front);
const shinOf = (leg: Leg, pieces: readonly Piece[]) => stand(pieces, leg.ankle, minus(leg.knee, leg.ankle), leg.front);

export function warLeg(paint: Paint, leg: Leg, { spiked = true, hot = true, cloth = paint.soot }: { spiked?: boolean; hot?: boolean; cloth?: string } = {}): Piece[] {
  const { iron, bronze, brass, edge, soot, red, deep, ember } = paint;
  return [
    tube(cloth, leg.hip, leg.knee, [0.07, 0.07, 0.062, 0.05]),
    ...thighOf(leg, mail([red, deep, red], (t) => [0.0735 - t * 0.012, 0.0735 - t * 0.012], 0.17, { rows: 5, count: 10, size: 0.044, from: -2.1, sweep: 4.2, lift: -0.2 }).map((p) => ({ ...p, turn: orientFlip(p) }))),
    ...shinOf(leg, [
      ...metal(
        tube(iron, [0, 0.0, 0], [0, 0.218, 0], [0.045, 0.042, 0.049, 0.06, 0.064, 0.06, 0.05]),
        ...both([tube(bronze, [0.022, 0.03, 0.038], [0.031, 0.19, 0.052], [0.0054, 0.0078, 0.0054])]),
        plate(edge, [[-0.2, 0.5], [0.2, 0.5], [0.5, 0.1], [0.2, -0.5], [-0.2, -0.5], [-0.5, 0.1]], [0, 0.108, 0.052], [0.046, 0.156, 0.014], [0.1, 0, 0], 0.9),
        tube(bronze, [0, 0.0, 0], [0, 0.022, 0], [0.047, 0.052, 0.047]),
        tube(bronze, [0, 0.186, 0], [0, 0.208, 0], [0.058, 0.064, 0.056]),
        bead(iron, [0, 0.238, 0.02], [0.118, 0.112, 0.098]),
        plate(bronze, TASSET, [0, 0.236, 0.056], [0.096, 0.112, 0.016], [-0.06, 0, 0], 1.6, 1.4),
        plate(iron, TASSET, [0, 0.238, 0.064], [0.07, 0.084, 0.014], [-0.06, 0, 0], 1.6, 1.2),
      ),
      ...(spiked ? [spike(brass, [0, 0.24, 0.074], [0, 0.262, 0.128], 0.0135), ...both([spike(brass, [0.048, 0.236, 0.03], [0.09, 0.258, 0.045], 0.0105)])] : []),
      ...(hot ? crack(ember, [[0.0, 0.17, 0.0655], [0.007, 0.142, 0.0685], [-0.005, 0.118, 0.0665], [0.006, 0.09, 0.0645], [0, 0.06, 0.0605]], 0.0045) : []),
    ]),
    ...foot(leg, { sole: shade(soot, 0.7), upper: iron, trim: bronze, claws: brass, shiny: true }),
  ];
}

const orientFlip = (p: Piece): Vec => set([{ ...p, at: [0, 0, 0], turn: [0, 0, PI] }], [0, 0, 0], p.turn)[0].turn ?? [0, 0, 0];

export function trouserLeg(paint: Paint, leg: Leg, { cloth, boot = paint.leather, wraps = paint.strap, knee, furry = false }: { cloth: string; boot?: string; wraps?: string; knee?: string; furry?: boolean }): Piece[] {
  const long = span(minus(leg.knee, leg.ankle));
  return [
    tube(cloth, leg.hip, along(leg.hip, leg.knee, 1.05), [0.034, 0.058, 0.064, 0.062, 0.056, 0.058, 0.051, 0.053, 0.048]),
    bead(cloth, leg.knee, [0.1, 0.098, 0.098]),
    ...thighOf(leg, [
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => slab(shade(cloth, 1.5), [leg.side * 0.0625, 0.04 + k * 0.026, 0.006], [0.004, 0.013, 0.005], [0, leg.side * 1.5, 0])),
      ...(leg.side > 0 ? [plate(shade(cloth, 1.28), [[-0.5, 0.5], [0.44, 0.46], [0.5, -0.5], [-0.42, -0.46]], [0.012, 0.15, 0.0585], [0.058, 0.056, 0.008], [0, 0.2, 0.2], 0.6, 1), ...[-1, 1].flatMap((n) => [-0.016, 0.002, 0.02].map((x) => slab(paint.cream, [0.012 + x, 0.15 + n * 0.026, 0.0615], [0.0035, 0.013, 0.004], [0, 0.2, 0.2])))] : []),
    ]),
    ...shinOf(leg, [
      tube(cloth, [0, long * 0.42, 0], [0, long, 0], [0.056, 0.061, 0.057, 0.059, 0.054, 0.05]),
      tube(boot, [0, 0, 0], [0, long * 0.62, 0], [0.043, 0.044, 0.05, 0.057, 0.06]),
      ...[0.08, 0.2, 0.32, 0.44].map((t, k) => band(wraps, [0, long * t, 0], [0.1 * (k % 2 ? 1 : -1), 1, 0.12], 0.0475 + t * 0.022, 0.0105)).map((p) => ({ ...p, metal: false })),
      ...(knee ? [plate(knee, TASSET, [0, long * 1.0, 0.05], [0.08, 0.086, 0.014], [-0.1, 0, 0], 1.4, 1.2), ...rivets(paint.brass, [[-0.026, long * 1.02, 0.062], [0.026, long * 1.02, 0.062]], 0.0105)] : []),
    ]),
    ...(furry ? cuff(paint, along(leg.ankle, leg.knee, 0.62), minus(leg.knee, leg.ankle), 0.058, 0.05, 15) : cuffRoll(shade(boot, 1.2), along(leg.ankle, leg.knee, 0.6), minus(leg.knee, leg.ankle), 0.059)),
    ...foot(leg, { sole: '#1f1715', upper: boot, trim: wraps }),
  ];
}

const cuffRoll = (color: string, at: Vec, up: Vec, radius: number): Piece[] => stand([tube(color, [0, -0.014, 0], [0, 0.014, 0], [radius * 0.98, radius * 1.07, radius * 1.07, radius * 0.98])], at, up, [0.01, 0.02, 1]);

const FIST_ROWS = [0, 1, 2, 3];
export function grip(color: string, at: Vec, pole: Vec, wrist: Vec, side: number, shiny = false): Piece[] {
  const pale = shade(color, 1.08);
  const hand = [
    bead(color, [0, 0, -0.0215], [0.044, 0.074, 0.034]),
    ...FIST_ROWS.flatMap((k) => {
      const y = 0.0265 - k * 0.0175;
      return [bead(color, [side * 0.0225, y, -0.004], [0.021, 0.0172, 0.034]), bead(pale, [side * 0.0145, y, 0.0205], [0.026, 0.0168, 0.021]), bead(color, [-side * 0.0065, y - 0.0005, 0.0205], [0.024, 0.016, 0.018])];
    }),
    bead(color, [-side * 0.0225, 0.017, -0.006], [0.02, 0.024, 0.034]),
    bead(pale, [-side * 0.0175, 0.0225, 0.0195], [0.028, 0.019, 0.019]),
  ].map((p) => (shiny ? { ...p, metal: true } : p));
  return [tube(color, plus(wrist, minus(at, wrist), -0.25), plus(wrist, minus(at, wrist), 0.8), [0.027, 0.027, 0.026]), ...stand(hand, at, pole, minus(at, wrist), 1.06)].map((p, k) => (shiny && !k ? { ...p, metal: true } : p));
}

export function palm(color: string, at: Vec, wrist: Vec, out: Vec, side: number, spread = 0.2, curl = 0.35, shiny = false): Piece[] {
  const fingers = [-1.5, -0.5, 0.5, 1.5].flatMap((k, n): Piece[] => {
    const a = k * spread;
    const long = 0.034 - Math.abs(k + 0.3) * 0.004;
    const root: Vec = [k * 0.0128, 0.022, 0];
    const mid = plus(root, [sin(a) * long * 0.6, cos(a) * long * 0.6, curl * 0.012]);
    return cord(n % 2 ? color : shade(color, 1.06), [root, mid, plus(mid, [sin(a) * long * 0.45, cos(a) * long * 0.45 * (1 - curl * 0.5), curl * 0.028])], (t) => 0.0088 - t * 0.0022, 2);
  });
  const hand = [bead(color, [0, 0.002, 0], [0.058, 0.058, 0.03]), ...fingers, ...cord(shade(color, 1.04), [[side * -0.022, -0.012, 0.004], [side * -0.04, 0.006, 0.012], [side * -0.043, 0.026, 0.02]], (t) => 0.0105 - t * 0.003, 2)].map((p) => (shiny ? { ...p, metal: true } : p));
  return [tube(color, plus(wrist, minus(at, wrist), -0.25), at, [0.028, 0.0265, 0.025]), ...stand(hand, at, minus(at, wrist), out)].map((p, k) => (shiny && !k ? { ...p, metal: true } : p));
}

const upperOf = (arm: Arm, pieces: readonly Piece[]) => stand(pieces, arm.shoulder, minus(arm.elbow, arm.shoulder), [0, 0.1, 1]);
const foreOf = (arm: Arm, pieces: readonly Piece[]) => stand(pieces, arm.elbow, minus(arm.wrist, arm.elbow), [arm.side * 0.9, 0.2, 0.35]);

export function vambrace(paint: Paint, arm: Arm, { hot = true, spiked = true }: { hot?: boolean; spiked?: boolean } = {}): Piece[] {
  return foreOf(arm, [
    ...metal(
      tube(paint.iron, [0, 0.022, 0], [0, 0.156, 0], [0.049, 0.057, 0.056, 0.049, 0.043, 0.048]),
      tube(paint.bronze, [0, 0.014, 0], [0, 0.034, 0], [0.05, 0.057, 0.054]),
      tube(paint.bronze, [0, 0.14, 0], [0, 0.162, 0], [0.044, 0.052, 0.049]),
      ...[0.066, 0.1].map((y) => tube(shade(paint.bronze, 0.82), [0, y, 0], [0, y + 0.009, 0], [0.0555 - y * 0.05, 0.059 - y * 0.05, 0.0555 - y * 0.05])),
    ),
    ...(spiked ? [0, 1, 2].map((k) => spike(paint.brass, [0, 0.042 + k * 0.036, 0.048 - k * 0.003], [0, 0.026 + k * 0.034, 0.1 - k * 0.012], 0.0115)) : []),
    ...(hot ? [-1, 1].flatMap((s) => crack(paint.ember, [[s * 0.032, 0.046, 0.0445], [s * 0.037, 0.07, 0.042], [s * 0.029, 0.092, 0.043], [s * 0.032, 0.122, 0.034]], 0.0038)) : []),
  ]);
}

export const warArm = (paint: Paint, arm: Arm, options: { hot?: boolean; spiked?: boolean } = {}): Piece[] => [
  tube(paint.soot, arm.shoulder, arm.elbow, [0.052, 0.054, 0.048, 0.042]),
  ...upperOf(arm, mail([paint.red, paint.deep, paint.red], (t) => [0.0575 - t * 0.006, 0.0575 - t * 0.006], 0.165, { rows: 6, count: 10, size: 0.037, lift: -0.18 }).map((p) => ({ ...p, turn: orientFlip(p) }))),
  ...metal(bead(paint.iron, arm.elbow, [0.1, 0.1, 0.1])),
  ...foreOf(arm, [spike(paint.brass, [0, -0.02, -0.03], [0, -0.052, -0.06], 0.013)]),
  ...vambrace(paint, arm, options),
];

export function bareArm(paint: Paint, arm: Arm, skin: string, { brawn = 1, bracer = true, mark, sooty = false }: { brawn?: number; bracer?: boolean; mark?: string; sooty?: boolean } = {}): Piece[] {
  const upper = span(minus(arm.elbow, arm.shoulder));
  return [
    tube(skin, arm.shoulder, along(arm.shoulder, arm.elbow, 1.04), [0.048 * brawn, 0.051 * brawn, 0.049 * brawn, 0.044 * brawn, 0.038]),
    bead(skin, along(arm.shoulder, arm.elbow, 0.12), [0.108 * brawn, 0.112 * brawn, 0.108 * brawn]),
    bead(shade(skin, 0.98), arm.elbow, [0.08, 0.08, 0.08]),
    ...upperOf(arm, [bead(shade(skin, 1.03), [0, upper * 0.6, 0.021 * brawn], [0.07 * brawn, 0.106, 0.06 * brawn]), ...(mark ? [0, 1, 2].map((k) => band(mark, [0, upper * (0.42 + k * 0.1), 0.004], [0.14 * (k % 2 ? 1 : -1), 1, 0.05], 0.0505 * brawn + 0.0045, 0.006)).map((p) => ({ ...p, metal: false })) : [])]),
    ...foreOf(arm, [
      tube(skin, [0, 0, 0], [0, 0.166, 0], [0.039, 0.0475 * brawn, 0.046 * brawn, 0.037, 0.03, 0.028]),
      ...(sooty ? [bead('#33292a', [0.01, 0.06, 0.04 * brawn], [0.032, 0.03, 0.012]), bead('#3a2e2d', [-0.022, 0.1, 0.027], [0.02, 0.026, 0.012])] : []),
      ...(bracer ? [tube(paint.leather, [0, 0.082, 0], [0, 0.16, 0], [0.0425, 0.045, 0.0405, 0.0385]), ...metal(tube(paint.bronze, [0, 0.082, 0], [0, 0.092, 0], [0.044, 0.0485, 0.045]), tube(paint.bronze, [0, 0.148, 0], [0, 0.158, 0], [0.039, 0.0435, 0.04])), ...rivets(paint.brass, [-0.7, 0, 0.7].map((a): Vec => [sin(a) * 0.0425, 0.121, cos(a) * 0.0425]), 0.0125)] : []),
    ]),
  ];
}

export function sleeve(paint: Paint, arm: Arm, cloth: string, { skin, trim = paint.bronze, long = false, gloved }: { skin: string; trim?: string; long?: boolean; gloved?: string }): Piece[] {
  const cut = long ? 0.142 : 0.045;
  const glove = gloved ?? skin;
  return [
    bead(cloth, along(arm.shoulder, arm.elbow, 0.08), [0.112, 0.108, 0.11]),
    tube(cloth, arm.shoulder, along(arm.shoulder, arm.elbow, 1.04), [0.05, 0.055, 0.05, 0.054, 0.0485, 0.053, 0.047, 0.051, 0.046]),
    bead(cloth, arm.elbow, [0.1, 0.1, 0.1]),
    ...foreOf(arm, [
      tube(cloth, [0, 0, 0], [0, cut, 0], [0.047, 0.051, 0.0475, 0.053, 0.051]),
      tube(shade(cloth, 1.14), [0, cut - 0.012, 0], [0, cut + 0.014, 0], [0.053, 0.0585, 0.0585, 0.052]),
      ...metal(tube(trim, [0, cut - 0.004, 0], [0, cut + 0.005, 0], [0.057, 0.06, 0.057])),
      tube(skin, [0, cut * 0.8, 0], [0, 0.166, 0], [0.042, 0.04, 0.033, 0.029]),
      ...(gloved ? [tube(glove, [0, 0.106, 0], [0, 0.168, 0], [0.047, 0.042, 0.036]), tube(shade(glove, 0.8), [0, 0.1, 0], [0, 0.112, 0], [0.046, 0.05, 0.047])] : []),
    ]),
  ];
}

export function scaleGuard(paint: Paint, arm: Arm, colors: readonly string[]): Piece[] {
  return [
    ...upperOf(arm, [
      ...mail(colors, (t) => [0.068 - t * 0.006, 0.07 - t * 0.006], 0.115, { rows: 5, count: 12, size: 0.039, lift: -0.24 }).map((p) => ({ ...p, turn: orientFlip(p), at: [p.at[0], p.at[1] - 0.012, p.at[2]] as Vec })),
    ]),
    ...metal(bead(colors[0], plus(arm.shoulder, [arm.side * 0.004, 0.024, 0]), [0.128, 0.076, 0.128])),
    ...around(5, (a) => spike(paint.brass, plus(arm.shoulder, [arm.side * (0.01 + sin(a) * 0.05), 0.026 + cos(a) * 0.026, 0]), plus(arm.shoulder, [arm.side * (0.014 + sin(a) * 0.1), 0.03 + cos(a) * 0.075, 0]), 0.0105), -0.1, 1.5),
  ];
}

export function pelvis(cloth: string, hips: Vec): Piece[] {
  return [oval(tube(cloth, plus(hips, [0, -0.075, 0]), plus(hips, [0, 0.03, 0]), [0.05, 0.09, 0.096, 0.086]), 1.08, 0.82)];
}

export function lames(color: string, trim: string, from: number, to: number, count: number, wide: number, deep: number): Piece[] {
  return metal(
    ...Array.from({ length: count }, (_, k) => {
      const y0 = from + ((to - from) * k) / count;
      const tall = (to - from) / count;
      const swell = 1 + 0.06 * sin((k / count) * PI);
      return [oval(tube(k % 2 ? shade(color, 0.9) : color, [0, y0 - 0.004, 0], [0, y0 + tall * 1.05, 0], [wide * 1.05 * swell, wide * 1.03 * swell, wide * 0.93 * swell]), 1, deep), oval(tube(trim, [0, y0 - 0.0055, 0], [0, y0 + 0.0025, 0], [wide * 1.04 * swell, wide * 1.07 * swell, wide * 1.04 * swell]), 1, deep)];
    }).flat(),
  );
}

export function belt(paint: Paint, { y = 0, wide = 0.104, deep = 0.82, buckle }: { y?: number; wide?: number; deep?: number; buckle?: Hide } = {}): Piece[] {
  return [
    oval(tube(paint.strap, [0, y - 0.019, 0], [0, y + 0.019, 0], [wide * 0.99, wide * 1.03, wide * 1.03, wide * 0.99]), 1, deep),
    ...rivets(paint.brass, around(12, (a): Vec => [sin(a) * wide * 1.03, y, cos(a) * wide * 1.03 * deep], 0.26), 0.0125),
    ...(buckle ? set(drake(buckle, { open: 0.5, horns: 0.6 }), [0, y, wide * deep * 0.84], [0.1, 0, 0], 0.66) : metal(plate(paint.bronze, [[-0.5, 0.36], [0, 0.5], [0.5, 0.36], [0.5, -0.36], [0, -0.5], [-0.5, -0.36]], [0, y, wide * deep * 1.03], [0.056, 0.056, 0.011], undefined, 0.9), plate(paint.strap, [[-0.5, 0.36], [0, 0.5], [0.5, 0.36], [0.5, -0.36], [0, -0.5], [-0.5, -0.36]], [0, y, wide * deep * 1.03 + 0.007], [0.034, 0.034, 0.006], undefined, 0.6), slab(paint.brass, [0, y, wide * deep * 1.03 + 0.013], [0.007, 0.04, 0.006]))),
  ];
}

export function cuirass(paint: Paint, { hot = true, bold = true, slim = 1 }: { hot?: boolean; bold?: boolean; slim?: number } = {}): Piece[] {
  const { iron, soot, bronze, brass, red, deep, ember } = paint;
  const plastron: Outline = [[-0.34, 0.5], [0, 0.42], [0.34, 0.5], [0.5, 0.18], [0.36, -0.22], [0, -0.5], [-0.36, -0.22], [-0.5, 0.18]];
  return [
    oval(tube(soot, [0, -0.03, 0], [0, 0.17, 0], [0.1, 0.094, 0.1]), slim, 0.78),
    ...mail([red, deep, red, red], (t) => [(0.103 - t * 0.004 + t * t * 0.012) * slim, 0.083 + t * 0.006], 0.145, { rows: 5, count: 17, size: 0.041, lift: 0.2 }),
    { ...tube(iron, [0, 0.12, 0.002], [0, 0.345, 0], [0.1, 0.124, 0.139, 0.142, 0.131, 0.102, 0.066]), size: [1.03 * slim, 0.225, 0.76], metal: true },
    ...metal(
      { ...tube(bronze, [0, 0.112, 0.002], [0, 0.134, 0.002], [0.103, 0.111, 0.107]), size: [1.03 * slim, 0.022, 0.78] },
      plate(bronze, plastron, [0, 0.228, 0.098], [0.21 * slim, 0.184, 0.018], [-0.1, 0, 0], 1.1, 1.9),
      plate(iron, plastron, [0, 0.229, 0.1045], [0.182 * slim, 0.156, 0.018], [-0.1, 0, 0], 1.1, 1.9),
      ...both([0, 1, 2].map((k) => tube(bronze, [0.012, 0.19 - k * 0.018, 0.124 - k * 0.003], [(0.066 - k * 0.008) * slim, 0.222 - k * 0.02, 0.103 - k * 0.002], [0.0036, 0.0056, 0.003]))),
      { ...tube(bronze, [0, 0.318, 0], [0, 0.362, -0.002], [0.08, 0.077, 0.074, 0.083]), size: [1.04, 0.046, 0.94] },
    ),
    ...(bold ? around(9, (a) => spike(brass, [sin(a) * 0.083, 0.352, cos(a) * 0.075], [sin(a) * 0.106, 0.394, cos(a) * 0.097], 0.0105), 1.0, PI * 2 - 2.0) : []),
    ...crest(brass, ember, [0, 0.262, 0.1235], 0.072, [-0.14, 0, 0]),
    ...(hot ? both([...crack(ember, [[0.03, 0.262, 0.1185], [0.05, 0.272, 0.1125], [0.062, 0.256, 0.1085], [0.082, 0.264, 0.0985]], 0.0045), ...crack(ember, [[0.05, 0.272, 0.1125], [0.056, 0.29, 0.1045], [0.07, 0.3, 0.092]], 0.0035)]) : []),
    ...rivets(brass, both([[0.092 * slim, 0.142, 0.055], [0.06 * slim, 0.138, 0.085], [0.02, 0.136, 0.092]].map((at) => bead(brass, at as unknown as Vec, [0.01, 0.01, 0.01]))).map((p) => p.at)),
  ];
}

export function hauberk(paint: Paint, slim = 1): Piece[] {
  return [
    ...shirt(paint.leather, { slim }),
    ...mail([paint.red, paint.deep, paint.red, shade(paint.red, 1.12)], (t) => [(0.106 + 0.028 * sin(Math.min(1, t * 1.25) * PI * 0.72)) * slim, 0.079 + 0.024 * sin(Math.min(1, t * 1.25) * PI * 0.72)], 0.275, { rows: 9, count: 18, size: 0.043, lift: 0.18 }),
    ...metal(oval(tube(paint.bronze, [0, 0.276, 0], [0, 0.296, 0], [0.124, 0.128, 0.12]), 1, 0.8)),
  ];
}

export function faulds(paint: Paint, { long = 0.15, cloth = paint.cloak, tabard = 0.27, wide = 1 }: { long?: number; cloth?: string; tabard?: number; wide?: number } = {}): Piece[] {
  const { iron, bronze, brass, red, deep, ember } = paint;
  const plates = [-2.3, -1.55, -0.86, 0.86, 1.55, 2.3];
  return [
    ...mail([red, deep, red, shade(red, 1.15)], (t) => [(0.136 - t * 0.032) * wide, 0.118 - t * 0.03], long, { rows: 5, count: 19, size: 0.046, lift: 0.34 }).map((p) => ({ ...p, at: [p.at[0], p.at[1] - long - 0.006, p.at[2]] as Vec })),
    ...plates.flatMap((a) =>
      facing(
        [...metal(plate(bronze, TASSET, [0, -0.056, 0], [0.104, 0.138, 0.015], undefined, 0.9, 0.9), plate(iron, TASSET, [0, -0.054, 0.0065], [0.084, 0.114, 0.014], undefined, 0.9, 0.9)), spike(brass, [0, -0.034, 0.016], [0, -0.05, 0.05], 0.012), ...rivets(brass, [[-0.032, -0.006, 0.012], [0.032, -0.006, 0.012]])],
        [sin(a) * 0.124 * wide, -0.004, cos(a) * 0.1],
        a,
        -0.36,
      ),
    ),
    ...tabardOf(cloth, bronze, brass, ember, tabard),
  ];
}

export function tabardOf(cloth: string, trim: string, mark: string, core: string, long: number, at: Vec = [0, -0.012, 0.092]): Piece[] {
  const torn: Outline = [[-0.5, 0.5], [0.5, 0.5], [0.52, -0.3], [0.34, -0.42], [0.2, -0.32], [0.06, -0.5], [-0.12, -0.36], [-0.28, -0.46], [-0.5, -0.32]];
  return set(
    [plate(trim, torn, [0, -long / 2, 0], [0.112, long, 0.009], undefined, 0.5, 0.5), plate(cloth, torn, [0, -long * 0.49, 0.0045], [0.094, long * 0.94, 0.009], undefined, 0.5, 0.5), ...crest(mark, core, [0, -long * 0.56, 0.0105], 0.074)],
    at,
    [-0.16, 0.03, 0.02],
  );
}

export type Guard = 'skull' | 'iron' | 'bronze' | 'spikes' | 'lames';
export function pauldron(paint: Paint, side: number, style: Guard = 'spikes', scale = 1): Piece[] {
  const { iron, bronze, brass, bone, edge } = paint;
  const cup = metal(
    oval(tube(iron, [0, -0.052, 0], [side * 0.012, 0.062, 0], [0.09, 0.098, 0.09, 0.068, 0.028]), 1, 1.06),
    oval(tube(bronze, [0, -0.062, 0], [side * 0.002, -0.036, 0], [0.095, 0.1025, 0.098]), 1, 1.06),
    ...[0, 1].flatMap((k) => [oval(tube(k ? shade(iron, 0.86) : edge, [side * (0.022 + k * 0.016), -0.104 - k * 0.032, 0], [side * (0.01 + k * 0.014), -0.056 - k * 0.032, 0], [0.081 - k * 0.007, 0.083 - k * 0.007, 0.074 - k * 0.006]), 1, 1.06), oval(tube(bronze, [side * (0.022 + k * 0.016), -0.108 - k * 0.032, 0], [side * (0.021 + k * 0.016), -0.098 - k * 0.032, 0], [0.081 - k * 0.007, 0.0855 - k * 0.007, 0.082 - k * 0.007]), 1, 1.06)]),
  );
  const comb = [0, 1, 2, 3].flatMap((k) => {
    const b = -0.2 + k * 0.52;
    const reach = [0.075, 0.12, 0.1, 0.07][k];
    return [0.03, -0.034].map((z): Piece => spike(brass, [side * (0.014 + sin(b) * 0.07), 0.002 + cos(b) * 0.052, z], [side * (0.014 + sin(b) * (0.07 + reach)), 0.002 + cos(b) * (0.052 + reach), z * 1.5], 0.0165));
  });
  const veins: Vec[][] = [
    [[0.004, 0.044, 0.078], [0.012, 0.022, 0.0915], [-0.003, -0.002, 0.0985], [0.006, -0.034, 0.1]],
    [[0.012, 0.022, 0.0915], [0.028, 0.016, 0.0885], [0.042, 0.0, 0.0875]],
    [[-0.003, -0.002, 0.0985], [-0.022, -0.008, 0.0965], [-0.034, -0.026, 0.0935]],
  ];
  const seams = veins.flatMap((path) => crack(paint.ember, path.map((p) => plus(p, [side * 0.014, 0, 0])), 0.0046));
  const straps = metal(...[-0.95, 0.95].map((a) => tube(bronze, [side * 0.02, 0.064, 0], [side * 0.004 + sin(a) * 0.088, -0.034, cos(a) * 0.09], [0.006, 0.0105, 0.008])));
  const heads: Record<'skull' | 'iron' | 'bronze', Hide> = { skull: boneDrake(paint), iron: { ...bronzeDrake(paint), hide: edge, horn: bone, tip: '#fff0cf' }, bronze: bronzeDrake(paint) };
  const crown = style === 'spikes' ? [...comb, ...straps, ...seams] : style === 'lames' ? [...straps, ...seams, ...crest(brass, paint.ember, [side * 0.05, 0.0, 0.078], 0.06, [-0.2, side * 0.5, 0])] : set(drake(heads[style], { open: 0.4, hollow: style === 'skull' }), [side * 0.02, 0.03, 0.036], [0.12, side * 0.62, 0], 1.12);
  return set([...cup, ...crown], [0, 0, 0], [0, 0, 0], scale);
}

export type Cape = { at?: Vec; wide?: number; long?: number; turn?: Vec; sway?: number; flare?: number; torn?: number; outer?: string; inner?: string; sign?: number };
export function cape(paint: Paint, torso: Frame, { at = [0, 0.31, -0.085], wide = 0.46, long = 0.7, turn = [0.22, 0, 0], sway = 0, flare = 1.8, torn = 0.17, outer = paint.cloak, inner = paint.lining, sign = 0 }: Cape = {}): Piece[] {
  const top = spot(torso, at);
  const place = plus(top, set([bead(outer, [0, -long / 2, 0], [1, 1, 1])], [0, 0, 0], turn)[0].at);
  const cloth = (color: string, off: number, size: number): Piece => ({ ...drape(color, plus(place, [0, 0, off]), [wide * size, long * size, 0.3], turn, flare, sway), shape: [[torn, 0]] });
  return [cloth(outer, 0, 1), cloth(inner, 0.012, 0.985), ...(sign ? set(crest(paint.bronze, paint.brass, [0, long * 0.1, -0.147], sign, [0, PI, 0]), place, turn).map((p) => ({ ...p, glow: false })) : [])];
}

export function shirt(cloth: string, { slim = 1, bust = false, long = 0.03 }: { slim?: number; bust?: boolean; long?: number } = {}): Piece[] {
  return [
    oval(tube(cloth, [0, -long, 0], [0, 0.345, -0.002], [0.1, 0.094 * slim, 0.092 * slim, 0.1, 0.113, 0.122, 0.12, 0.1, 0.056]), 1.03, 0.77),
    ...(bust ? both([bead(cloth, [0.043, 0.222, 0.056], [0.098, 0.09, 0.07], [-0.12, 0.2, 0])]) : [bead(cloth, [0, 0.225, 0.044], [0.19, 0.12, 0.09])]),
    tube(cloth, [-0.142, 0.292, -0.002], [0.142, 0.292, -0.002], [0.036, 0.05, 0.054, 0.056, 0.054, 0.05, 0.036]),
  ];
}

export function laced(cloth: string, thread: string, from: number, to: number, front: number): Piece[] {
  return [
    plate(shade(cloth, 0.7), [[-0.5, 0.5], [0.5, 0.5], [0.12, -0.5], [-0.12, -0.5]], [0, (from + to) / 2, front], [0.036, to - from, 0.006], [-0.06, 0, 0], 0.4),
    ...[0, 1, 2, 3].flatMap((k) => {
      const y = from + ((to - from) * (k + 0.6)) / 4.4;
      const w = 0.007 + k * 0.0036;
      return [cord(thread, [[-w, y, front + 0.0065], [w, y + 0.014, front + 0.0065]], () => 0.0022, 1), cord(thread, [[w, y, front + 0.0065], [-w, y + 0.014, front + 0.0065]], () => 0.0022, 1)].flat();
    }),
  ];
}

export type Skirt = { cloth: string; trim: string; top?: number; long?: number; from?: readonly [number, number]; to?: readonly [number, number]; count?: number; open?: number; reach?: (angle: number) => number };
export function pleats({ cloth, trim, top = -0.016, long = 0.2, from = [0.12, 0.088], to = [0.16, 0.14], count = 15, open = 0, reach }: Skirt): Piece[] {
  const step = (PI * 2) / count;
  return around(
    count,
    (a, k) => {
      const [x, z] = [sin(a), cos(a)];
      const waist = Math.hypot(x * from[0], z * from[1]);
      const hem = Math.max(Math.hypot(x * to[0], z * to[1]), reach?.(a) ?? 0);
      const drop = long * (1 + 0.035 * sin(k * 2.6));
      const slant = Math.hypot(drop, hem - waist);
      const wide = hem * step * 1.32;
      const neck = (0.5 * Math.min(1, (waist * step * 1.4) / wide));
      const fan: Outline = [[-neck, 0.5], [neck, 0.5], [0.5, -0.46], [0.18, -0.5], [-0.18, -0.5], [-0.5, -0.46]];
      const lift = (k % 2) * 0.005;
      return facing(
        [plate(k % 2 ? cloth : shade(cloth, 0.86), fan, [0, -slant / 2, lift], [wide, slant, 0.012], undefined, 1.3), plate(trim, [[-0.5, 0.5], [0.5, 0.5], [0.52, -0.5], [-0.52, -0.5]], [0, -slant * 0.955, lift + 0.0065], [wide * 0.985, 0.016, 0.01], undefined, 0.5)],
        [x * waist, top, z * waist],
        a,
        -Math.atan2(hem - waist, drop),
      );
    },
    open + PI / count,
    PI * 2 - open * 2,
  ).flat();
}

export function legReach(hips: Vec, legs: readonly Leg[], yaw: number, long: number, robed = false): (angle: number) => number {
  const spread = (p: Vec, angle: number) => p[0] * sin(angle + yaw) + p[2] * cos(angle + yaw) + 0.076;
  const waist = 0.1;
  const checks = legs.flatMap((leg) => {
    const knee = Math.max(0.05, hips[1] - leg.knee[1]);
    const foot = hips[1] - leg.ankle[1];
    const low = long < knee ? along(leg.hip, leg.knee, long / knee) : along(leg.knee, leg.ankle, Math.min(1, (long - knee) / Math.max(0.01, foot - knee)));
    return [{ at: minus(low, hips), stretch: 1 }, ...(knee < long && !robed ? [{ at: minus(leg.knee, hips), stretch: long / knee }] : [])];
  });
  return (angle) => Math.min(0.29, Math.max(...checks.map(({ at, stretch }) => waist + (spread(at, angle) - waist) * stretch)));
}

export function apron(paint: Paint, hide = paint.leather): Piece[] {
  const bib: Outline = [[-0.36, 0.5], [0.36, 0.5], [0.4, 0.2], [0.5, 0], [0.5, -0.5], [-0.5, -0.5], [-0.5, 0], [-0.4, 0.2]];
  const stitch = shade(paint.cream, 0.86);
  return [
    ...set([plate(shade(hide, 0.76), bib, [0, 0, 0], [0.172, 0.262, 0.012], undefined, 1.0, 2.2), plate(hide, bib, [0, 0, 0.004], [0.156, 0.246, 0.012], undefined, 1.0, 2.2)], [0, 0.146, 0.092], [-0.1, 0, 0]),
    ...crest(shade(hide, 0.5), paint.bronze, [0, 0.17, 0.104], 0.078, [-0.1, 0, 0]).map((p) => ({ ...p, glow: false, metal: false })),
    ...[-1, 1].flatMap((n) => Array.from({ length: 6 }, (_, k) => slab(stitch, [n * 0.066, 0.056 + k * 0.016, 0.0895], [0.003, 0.009, 0.004], [0, n * 0.5, 0]))),
    ...both(sash(paint.strap, [[0.05, 0.268, 0.0935], [0.074, 0.312, 0.05], [0.07, 0.334, -0.01], [0.04, 0.27, -0.09], [0.0, 0.2, -0.102]], 0.02)),
    ...rivets(paint.brass, [[-0.052, 0.258, 0.106], [0.052, 0.258, 0.106]], 0.0165),
  ];
}

export function apronFlap(paint: Paint, hide: string, long: number, hem: number): Piece[] {
  const flap: Outline = [[-0.42, 0.5], [0.42, 0.5], [0.5, -0.34], [0.36, -0.5], [-0.36, -0.5], [-0.5, -0.34]];
  const stitch = shade(paint.cream, 0.86);
  return set(
    [
      plate(shade(hide, 0.76), flap, [0, -long / 2, 0], [0.245, long, 0.012], undefined, 1.2, 1.2),
      plate(hide, flap, [0, -long * 0.49, 0.004], [0.227, long * 0.94, 0.012], undefined, 1.2, 1.2),
      plate(shade(hide, 1.2), [[-0.5, 0.5], [0.5, 0.5], [0.42, -0.5], [-0.42, -0.5]], [0.034, -long * 0.42, 0.018], [0.082, 0.082, 0.01], [0, 0.1, 0], 0.7),
      ...around(9, (_, k) => slab(stitch, [-0.092 + k * 0.023, -long * 0.915, 0.0145 - Math.abs(k - 4) * 0.0024], [0.011, 0.003, 0.003])),
      bead('#3a261c', [-0.05, -long * 0.62, 0.0145], [0.05, 0.034, 0.008]),
      ...[-0.018, 0.0, 0.02].map((x, k) => tube(paint.edge, [0.034 + x, -long * 0.42 + 0.02, 0.018], [0.034 + x, -long * 0.42 + 0.062 + k * 0.008, 0.021], [0.0045, 0.0045, 0.006])),
      ...[-1, 1].flatMap((n) => Array.from({ length: 8 }, (_, k) => slab(stitch, [n * 0.103, -long * (0.12 + k * 0.1), 0.0045], [0.003, 0.012, 0.004]))),
    ],
    [0, 0.0, 0.112],
    [-Math.atan2(Math.max(0, hem - 0.1), long), 0, 0],
  );
}

export type Tunic = { slim?: number; bust?: boolean; thread?: string };
export function tunic(paint: Paint, cloth: string, trim: string, { slim = 1, bust = false, thread = paint.cream }: Tunic = {}): Piece[] {
  return [
    ...shirt(cloth, { slim, bust }),
    ...laced(cloth, thread, 0.225, 0.325, bust ? 0.094 : 0.0885),
    oval(tube(trim, [0, 0.328, 0], [0, 0.352, -0.002], [0.064, 0.0585, 0.05]), 1.03, 0.86),
    ...around(9, (a) => bead(thread, [sin(a) * 0.063, 0.338, cos(a) * 0.053], [0.008, 0.008, 0.008]), 0.5, PI * 2 - 1),
  ];
}

export function vest(paint: Paint, hide: string, { slim = 1, furry = true }: { slim?: number; furry?: boolean } = {}): Piece[] {
  const front: Outline = [[-0.3, 0.5], [0.2, 0.5], [0.44, 0.2], [0.5, -0.5], [-0.5, -0.5], [-0.5, 0.1]];
  return [
    oval(tube(hide, [0, -0.01, -0.014], [0, 0.318, -0.016], [0.106 * slim, 0.1 * slim, 0.108 * slim, 0.122, 0.128, 0.108]), 1.04, 0.72),
    ...both([plate(shade(hide, 0.72), front, [0.066 * slim, 0.14, 0.076], [0.1, 0.31, 0.014], [-0.1, 0.42, 0], 1.1, 1.4), plate(hide, front, [0.067 * slim, 0.14, 0.08], [0.086, 0.292, 0.014], [-0.1, 0.42, 0], 1.1, 1.4), ...rivets(paint.brass, [0.05, 0.12, 0.19].map((y): Vec => [0.036 * slim, y, 0.099 - Math.abs(y - 0.14) * 0.06]), 0.0135)]),
    ...both([tube(hide, [0.052, 0.3, -0.004], [0.14, 0.294, -0.004], [0.046, 0.059, 0.06, 0.052])]),
    ...(furry ? both([0, 1, 2, 3, 4, 5, 6].flatMap((k) => [0, 1].map((n) => lock(mix(paint.fur, paint.frost, 0.3 + 0.35 * n + 0.2 * sin(k * 3)), [0.03 + k * 0.0045 + n * 0.012, 0.02 + k * 0.043, 0.09 - k * 0.0035], [0.012 + k * 0.004 + n * 0.028, -0.012 + k * 0.043, 0.112 - k * 0.003], 0.021)))) : []),
  ];
}

export function shawl(paint: Paint, cloth: string, { long = 0.11, wide = 0.196, deep = 0.125, y = 0.352, trim = paint.bronze, fringe = true }: { long?: number; wide?: number; deep?: number; y?: number; trim?: string; fringe?: boolean } = {}): Piece[] {
  const yoke = y - 0.03;
  return [
    ...pleats({ cloth, trim: shade(cloth, 0.7), top: yoke, long, from: [wide * 0.93, deep * 0.94], to: [wide * 1.04, deep * 1.14], count: 15 }).filter((_, k) => k % 2 === 0),
    ...pleats({ cloth: shade(cloth, 1.12), trim, top: y, long: 0.034, from: [0.056, 0.048], to: [wide * 0.95, deep * 0.97], count: 13 }),
    ...metal(...around(17, (a) => bead(trim, [sin(a) * wide * 1.055, yoke - long, cos(a) * deep * 1.16], [0.014, 0.014, 0.012]))),
    ...(fringe ? around(34, (a, k) => lock(k % 2 ? shade(cloth, 0.8) : paint.cream, [sin(a) * wide * 1.03, yoke - long + 0.004, cos(a) * deep * 1.13], [sin(a) * wide * 1.09, yoke - long - 0.036 - 0.006 * sin(k * 3), cos(a) * deep * 1.18], 0.012)) : []),
  ];
}

export function harness(paint: Paint, side: number, stud = paint.brass): Piece[] {
  return sash(paint.strap, [[side * 0.098, 0.318, -0.03], [side * 0.082, 0.328, 0.046], [side * 0.03, 0.25, 0.112], [-side * 0.05, 0.12, 0.092], [-side * 0.106, 0.04, 0.02], [-side * 0.07, 0.09, -0.09], [side * 0.03, 0.22, -0.112], [side * 0.098, 0.318, -0.03]], 0.026, stud);
}

export const amulet = (paint: Paint, y = 0.236, z = 0.106): Piece[] => [
  ...both(cord(paint.strap, [[0.064, 0.33, 0.02], [0.044, 0.29, z * 0.8], [0.006, y + 0.012, z]], () => 0.0032, 3)),
  ...around(5, (_, k) => spike(paint.bone, [(k - 2) * 0.014, y + 0.008 + Math.abs(k - 2) * 0.012, z], [(k - 2) * 0.017, y - 0.026 + Math.abs(k - 2) * 0.01, z + 0.01], 0.0058)).map((p) => ({ ...p, metal: false })),
];

export const straps = (paint: Paint, at: Vec, up: Vec, radius: number): Piece[] => [band(paint.strap, at, up, radius, 0.02)].map((p) => ({ ...p, metal: false }));
export const chain = (color: string, points: readonly Vec[], thick = 0.0042): Piece[] => cord(color, points, taper(thick, thick), 6, 0.6).map((p) => ({ ...p, metal: true }));
