import { mix, shade } from '../../avatars/dye.ts';
import type { Livery } from '../../avatars/livery.ts';

export type Paint = {
  gold: string;
  pale: string;
  steel: string;
  dark: string;
  mail: string;
  cloth: string;
  deep: string;
  cream: string;
  crimson: string;
  wine: string;
  parchment: string;
  leather: string;
  hide: string;
  wood: string;
  wax: string;
  rune: string;
};

export function paintOf(livery: Livery): Paint {
  const gold = mix(livery.metal, '#b07c2c', 0.6);
  return {
    gold,
    pale: mix(gold, '#ffdf94', 0.5),
    steel: '#5d6470',
    dark: '#2f343f',
    mail: '#33323c',
    cloth: shade(livery.primary, 0.82),
    deep: shade(livery.primary, 0.55),
    cream: shade(mix(livery.secondary, '#a88f66', 0.5), 0.86),
    crimson: '#741d2a',
    wine: '#4c1722',
    parchment: '#cdb585',
    leather: '#5a3a28',
    hide: '#83593a',
    wood: '#6e4d31',
    wax: '#eadfba',
    rune: '#2f97dd',
  };
}
