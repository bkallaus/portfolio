import { marshal } from '../marshal.ts';
import type { Warband } from '../roster.ts';
import { bellringer, penitent } from './axes.ts';
import { kneeler, sunarcher } from './bows.ts';
import { mason, raiser } from './builders.ts';
import { delver, lampbearer } from './miners.ts';
import { gooseherd, reaper } from './farmers.ts';
import { kiterunner, potknight } from './children.ts';
import { matriarch, reader } from './elders.ts';
import { lionheart, sentinel } from './shields.ts';
import { halberdier, lancer } from './spears.ts';
import { feller, grovewalker } from './woodfolk.ts';

export const AURELIN: Warband = {
  captain: [{ title: 'Winged marshal', sculpt: marshal }],
  shield: [{ title: 'Dawnwall sentinel', sculpt: sentinel }, { title: 'Lionheart warden', sculpt: lionheart }],
  axe: [{ title: 'Chained penitent', sculpt: penitent }, { title: 'Bellmaul sister', sculpt: bellringer }],
  spear: [{ title: 'Pennant lancer', sculpt: lancer }, { title: 'Vigil halberdier', sculpt: halberdier }],
  bow: [{ title: 'Sunburst archer', sculpt: sunarcher }, { title: 'Kneeling starshot', sculpt: kneeler }],
  builder: [{ title: 'Temple mason', sculpt: mason }, { title: 'Chapel raiser', sculpt: raiser }],
  woodcutter: [{ title: 'Grove pilgrim', sculpt: grovewalker }, { title: 'Cedar feller', sculpt: feller }],
  miner: [{ title: 'Reliquary miner', sculpt: delver }, { title: 'Lantern delver', sculpt: lampbearer }],
  farmer: [{ title: 'Harvest pilgrim', sculpt: reaper }, { title: 'Chapel gooseherd', sculpt: gooseherd }],
  elder: [{ title: 'Scripture reader', sculpt: reader }, { title: 'Candle matriarch', sculpt: matriarch }],
  child: [{ title: 'Starkite runner', sculpt: kiterunner }, { title: 'Saucepan knight', sculpt: potknight }],
};
