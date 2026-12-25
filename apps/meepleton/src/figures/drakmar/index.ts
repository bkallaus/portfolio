import type { Warband } from '../roster.ts';
import { furnaceMaul, twinReaver } from './axes.ts';
import { forgewife, gargoyleMason } from './builders.ts';
import { wingwarden } from './captain.ts';
import { deadeye, emberhunter } from './bows.ts';
import { hatchlingRider, woodenwing } from './children.ts';
import { emberMatriarch, sagaTeller } from './elders.ts';
import { drakeHerder, nestKeeper } from './farmers.ts';
import { orebearer, veinbreaker } from './miners.ts';
import { scalewarden, skullbreaker } from './shields.ts';
import { glaivelancer, tailbanner } from './spears.ts';
import { charwoodFeller, timberHauler } from './woodcutters.ts';

export const DRAKMAR: Warband = {
  captain: [{ title: 'Drake-winged warlord', sculpt: wingwarden }],
  shield: [
    { title: 'Dragonscale warden', sculpt: scalewarden },
    { title: 'Skull-boss breaker', sculpt: skullbreaker },
  ],
  axe: [
    { title: 'Twin-axe reaver', sculpt: twinReaver },
    { title: 'Furnace-maul bearer', sculpt: furnaceMaul },
  ],
  spear: [
    { title: 'Drake-tail bannerman', sculpt: tailbanner },
    { title: 'Ember-glaive lancer', sculpt: glaivelancer },
  ],
  bow: [
    { title: 'Bone-bow hunter', sculpt: emberhunter },
    { title: 'Horn-arbalest deadeye', sculpt: deadeye },
  ],
  builder: [
    { title: 'Dragonfire smith', sculpt: forgewife },
    { title: 'Gargoyle mason', sculpt: gargoyleMason },
  ],
  woodcutter: [
    { title: 'Charwood feller', sculpt: charwoodFeller },
    { title: 'Timber hauler', sculpt: timberHauler },
  ],
  miner: [
    { title: 'Ember-vein breaker', sculpt: veinbreaker },
    { title: 'Glowing-ore bearer', sculpt: orebearer },
  ],
  farmer: [
    { title: 'Drake herder', sculpt: drakeHerder },
    { title: 'Drake-nest keeper', sculpt: nestKeeper },
  ],
  elder: [
    { title: 'Scarred saga teller', sculpt: sagaTeller },
    { title: 'Ember matriarch', sculpt: emberMatriarch },
  ],
  child: [
    { title: 'Wooden-winged dreamer', sculpt: woodenwing },
    { title: 'Hobby-drake rider', sculpt: hatchlingRider },
  ],
};
