import type { Livery } from '../realm.ts';
import { contrast, lightness, mix, shade } from './dye.ts';
import type { Look } from './traits.ts';

export type { Livery } from '../realm.ts';
export type Emblem = Livery['emblem'];
export const EMBLEMS: readonly Emblem[] = ['star', 'crown', 'moon', 'leaf', 'flame', 'tower'];

export type Outfit = {
  tunic: string;
  fold: string;
  trim: string;
  shirt: string;
  trousers: string;
  boots: string;
  belt: string;
  metal: string;
  cloak: string;
  lining: string;
  fur: string;
  emblem: Emblem;
  livery: Livery;
};

export const DEFAULT_LIVERY: Livery = { primary: '#2f5d8a', secondary: '#e6d9bb', metal: '#c99a45', emblem: 'star' };

const TROUSERS = ['#4b3d35', '#444a58', '#6e5f47', '#55423f', '#4c5647', '#85765e', '#38333a'];
const SHIRTS = ['#d9ccae', '#c2b08c', '#b9bcb8', '#5a4c50', '#75503f'];
const BOOTS = ['#5e4030', '#463129', '#73543b', '#3d3230'];
const FURS = ['#8a7560', '#6b5746', '#a8977f', '#5a5450', '#b9ab96'];
const CLEAR = 0.15;
const IVORY = '#f3e9d2';

const firstClear = (from: string, options: readonly string[], start: number): string => {
  for (let k = 0; k < options.length; k++) {
    const option = options[(start + k) % options.length];
    if (contrast(option, from) > CLEAR) return option;
  }
  return lightness(from) > 0.45 ? shade(from, 0.5) : mix(from, IVORY, 0.6);
};

export function outfitOf(look: Pick<Look, 'id'>, color: string, livery: Livery, wedding = false): Outfit {
  const { id } = look;
  const tunic = wedding ? mix(color, IVORY, 0.72) : color;
  const metal = wedding ? '#e2b95a' : livery.metal;
  const cloak = wedding ? IVORY : livery.primary;
  return {
    tunic,
    fold: shade(tunic, 0.74),
    trim: firstClear(tunic, [livery.secondary, metal, '#5a3230', '#3a3540'], id % 2),
    shirt: firstClear(tunic, SHIRTS, id % 3),
    trousers: firstClear(tunic, TROUSERS, id * 3),
    boots: BOOTS[id % BOOTS.length],
    belt: firstClear(tunic, ['#533829', '#9a7148'], 0),
    metal,
    cloak: contrast(cloak, tunic) > CLEAR ? cloak : firstClear(tunic, [shade(livery.primary, 0.55), mix(livery.primary, IVORY, 0.4)], 0),
    lining: livery.secondary,
    fur: FURS[id % FURS.length],
    emblem: livery.emblem,
    livery,
  };
}
