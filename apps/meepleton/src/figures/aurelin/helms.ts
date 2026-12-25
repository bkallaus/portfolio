import { shade } from '../../avatars/dye.ts';
import { ball, bead, drum, pair, type Piece, ring } from '../../avatars/piece.ts';
import { around, blade, metal, set } from '../kit.ts';
import { glow, type Outline, plate, quill, star, tube } from '../parts.ts';
import { crestFan } from './armour.ts';
import { halo } from './arms.ts';
import { lathe } from './cloth.ts';
import type { Paint } from './paint.ts';

const { cos, sin, PI } = Math;

const deep = (piece: Piece, by: number): Piece => ({ ...piece, size: [piece.size[0], piece.size[1], piece.size[2] * by] });
export const nape = (color: string): Piece => tube(color, [0, -0.125, -0.014], [0, -0.03, -0.008], [0.05, 0.043, 0.045]);

export function greathelm(paint: Paint): Piece[] {
  return [
    nape(paint.mail),
    ...metal(
      deep(tube(paint.steel, [0, -0.078, 0.002], [0, 0.086, -0.004], [0.05, 0.057, 0.061, 0.063, 0.0635, 0.062, 0.055, 0.036]), 1.12),
      deep(tube(paint.gold, [0, -0.082, 0.002], [0, -0.066, 0.002], [0.053, 0.0565, 0.056]), 1.12),
      deep(tube(paint.gold, [0, 0.052, -0.002], [0, 0.064, -0.002], [0.0605, 0.0645, 0.0605]), 1.12),
      tube(paint.gold, [0, -0.07, 0.066], [0, 0.056, 0.071], [0.009, 0.0075, 0.0095]),
      ...pair(tube(paint.gold, [0.003, 0.0255, 0.0725], [0.058, 0.0275, 0.035], [0.0062, 0.007, 0.006]), tube(paint.gold, [0.003, 0.0, 0.0725], [0.058, 0.0, 0.035], [0.0062, 0.0065, 0.0055])),
    ),
    ...pair(bead('#0f0e12', [0.028, 0.0125, 0.0555], [0.048, 0.019, 0.028], [0, 0.55, 0])),
    ...glow(...pair(bead(paint.rune, [0.0265, 0.0125, 0.0685], [0.026, 0.0095, 0.009], [0, 0.55, 0]))),
    ...pair(...[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => bead('#121116', [0.018 + c * 0.012, -0.022 - r * 0.0135, 0.0645 - c * 0.0075 - r * 0.0012], [0.0065, 0.0065, 0.007])))),
    ...star(paint.pale, [0, 0.0585, 0.076], 0.044),
  ];
}

export function sunhelm(paint: Paint): Piece[] {
  return [...greathelm(paint), ...set(halo(paint, 0.074, 11, 0.066, -1.5, 3), [0, 0.056, -0.012], [-0.14, 0, 0]), ...crestFan([paint.crimson, paint.wine, '#a33a48'], [0, 0.03, -0.02], 0.055, -0.25, -2.2, 13, 0.06)];
}

const CHEEK: Outline = [[-0.45, 0.5], [0.5, 0.42], [0.42, 0], [0.18, -0.36], [-0.12, -0.5], [-0.4, -0.2], [-0.5, 0.2]];

export function openhelm(paint: Paint, color = paint.steel): Piece[] {
  return [
    ...metal(
      deep(tube(color, [0, 0.034, -0.01], [0, 0.092, -0.012], [0.0595, 0.0605, 0.055, 0.039, 0.012]), 1.13),
      deep(tube(paint.gold, [0, 0.029, -0.01], [0, 0.042, -0.01], [0.061, 0.0645, 0.0615]), 1.13),
      tube(color, [0, -0.058, -0.03], [0, 0.036, -0.02], [0.047, 0.045, 0.052]),
      tube(paint.gold, [0, 0.04, 0.056], [0, 0.094, -0.006], [0.0065, 0.0095, 0.006]),
      ...pair(
        plate(paint.gold, CHEEK, [0.0525, -0.012, 0.022], [0.052, 0.084, 0.01], [0.04, 1.2, 0.05], 0.6, 0.4),
        plate(color, CHEEK, [0.056, -0.011, 0.0245], [0.038, 0.062, 0.01], [0.04, 1.2, 0.05], 0.6, 0.4),
      ),
    ),
    ...star(paint.pale, [0, 0.042, 0.063], 0.04, [-0.15, 0, 0]),
  ];
}

export function wingedhelm(paint: Paint): Piece[] {
  const wing = (side: number): Piece[] =>
    [0, 1, 2, 3, 4, 5].map((k) => quill(k % 2 ? paint.pale : paint.gold, [side * (0.058 + k * 0.002), 0.03 + k * 0.004, 0.008 - k * 0.011], 0.15 - k * 0.013, 0.027, [-0.35 - k * 0.24, 0, -side * (0.16 + k * 0.05)], side * 0.4));
  return [...openhelm(paint), ...metal(...wing(1), ...wing(-1), ...pair(drum(paint.gold, [0.061, 0.034, 0.002], [0.036, 0.014, 0.036], 0.8, [0, 0, -PI / 2]), bead(paint.pale, [0.07, 0.034, 0.002], [0.01, 0.016, 0.016])), blade(paint.pale, [0, 0.112, -0.012], [0.02, 0.06, 0.02], undefined, 0.2))];
}

export function sunhat(paint: Paint): Piece[] {
  const brim: Outline = [[0.058, 0.05], [0.09, -0.36], [0.112, -0.62], [0.116, -0.5], [0.098, -0.2], [0.07, 0.2], [0.058, 0.6]];
  return [
    ...metal(
      deep(tube(paint.steel, [0, 0.042, -0.008], [0, 0.104, -0.01], [0.0595, 0.06, 0.054, 0.038, 0.01]), 1.1),
      lathe(paint.steel, brim, [0, 0.042, -0.006], [1, 0.034, 1.08]),
      ring(paint.gold, [0, 0.0235, -0.006], [0.236, 0.254, 0.011], [PI / 2, 0, 0]),
      ring(paint.gold, [0, 0.054, -0.007], [0.134, 0.147, 0.014], [PI / 2, 0, 0]),
      ...around(16, (a, k) => tube(k % 2 ? paint.gold : paint.pale, [sin(a) * 0.066, 0.05, -0.006 + cos(a) * 0.071], [sin(a) * 0.108, 0.0305, -0.006 + cos(a) * 0.117], [0.004, 0.0055, 0.002])),
      ...[0, 1, 2, 3].map((k) => tube(paint.gold, [sin((k * PI) / 2) * 0.058, 0.052, -0.008 + cos((k * PI) / 2) * 0.063], [0, 0.106, -0.01], [0.0045, 0.0065, 0.004])),
      ball(paint.pale, [0, 0.11, -0.01], [0.02, 0.022, 0.02]),
    ),
    ...star(paint.pale, [0, 0.066, 0.056], 0.05, [-0.25, 0, 0]),
  ];
}

export function sorrowmask(paint: Paint): Piece[] {
  const g = paint.pale;
  return [
    ...metal(
      { ...tube(g, [0, -0.066, 0.014], [0, 0.052, 0.008], [0.017, 0.034, 0.044, 0.0485, 0.051, 0.051, 0.044]), size: [1, 0.118, 1] },
      bead(g, [0, -0.05, 0.043], [0.034, 0.026, 0.026]),
      ...pair(bead(g, [0.0225, 0.0235, 0.0525], [0.038, 0.009, 0.016], [0, 0.3, -0.24]), bead(g, [0.027, -0.012, 0.045], [0.028, 0.026, 0.02])),
      tube(g, [0, 0.026, 0.056], [0, -0.0145, 0.0685], [0.0055, 0.0055, 0.0085]),
      bead(shade(g, 0.86), [0, -0.0325, 0.0568], [0.026, 0.006, 0.009]),
      bead(shade(g, 0.94), [0, -0.0395, 0.0555], [0.021, 0.006, 0.009]),
      tube(paint.gold, [0, 0.03, 0.06], [0, 0.066, 0.045], [0.002, 0.0055, 0.003]),
      ...around(7, (a) => blade(paint.gold, [sin(a) * 0.026, 0.045 + cos(a) * 0.012, 0.052 - Math.abs(sin(a)) * 0.012], [0.007, 0.03, 0.006], [-0.3, 0, -a], 0.2), -1.2, 2.4),
    ),
    ...pair(bead('#100d10', [0.0205, 0.0075, 0.054], [0.029, 0.0135, 0.016], [0, 0.35, -0.12])),
    ...glow(...pair(bead(paint.rune, [0.0205, 0.007, 0.061], [0.0125, 0.006, 0.006], [0, 0.35, -0.12]), bead(paint.rune, [0.0235, -0.0075, 0.0605], [0.0035, 0.014, 0.004]), bead(paint.rune, [0.0245, -0.0225, 0.0565], [0.0052, 0.0085, 0.005]))),
  ];
}

export function coif(paint: Paint): Piece[] {
  const links = [0, 1, 2, 3, 4, 5].flatMap((r) => metal(...around(20, (a) => bead('#777784', [sin(a) * (0.0555 + (r > 3 ? (r - 3) * 0.008 : 0)), 0.045 - r * 0.024, -0.012 + cos(a) * (0.06 + (r > 3 ? (r - 3) * 0.006 : 0))], [0.0165, 0.019, 0.012], [0, a, 0]), 0.85, 2 * PI - 1.7)));
  return [ball(paint.mail, [0, 0.028, -0.013], [0.112, 0.106, 0.118]), tube(paint.mail, [0, -0.13, -0.014], [0, 0.0, -0.02], [0.066, 0.053, 0.05]), ...links];
}

export function circlet(paint: Paint): Piece[] {
  return [
    ...metal(ring(paint.gold, [0, 0.044, -0.013], [0.127, 0.139, 0.015], [PI / 2 - 0.1, 0, 0]), ...around(5, (a) => blade(paint.pale, [sin(a) * 0.055, 0.056 + cos(a) * 0.012, -0.014 + cos(a) * 0.062], [0.011, 0.03 + cos(a) * 0.012, 0.007], [-0.12, a, 0], 0.2), -0.9, 1.8)),
    ...star(paint.pale, [0, 0.05, 0.053], 0.034, [-0.1, 0, 0]),
    ...glow(bead(paint.rune, [0, 0.05, 0.057], [0.009, 0.011, 0.006])),
  ];
}
