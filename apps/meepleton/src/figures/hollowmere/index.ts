import type { Warband } from '../roster.ts';
import { ferryWright, menhirMason } from './builders.ts';
import { marshWatcher, reedCloakArcher } from './archers.ts';
import { stillwaterWarden } from './captain.ts';
import { frogCatcher, toyBoatCaptain } from './children.ts';
import { heronGrandmother, pipeElder } from './elders.ts';
import { eelTrapper, lilyGatherer } from './farmers.ts';
import { bogOakCleaver, maulBearer } from './heavies.ts';
import { deepVeinDigger, slateQuarryman } from './miners.ts';
import { eelTrident, lanternHalberdier } from './polearms.ts';
import { lilyWard, portcullisBearer } from './shields.ts';
import { bogOakFeller, saplingForester } from './woodcutters.ts';

export const HOLLOWMERE: Warband = {
  captain: [{ title: 'Warden of stillwater', sculpt: stillwaterWarden }],
  shield: [{ title: 'Portcullis bearer', sculpt: portcullisBearer }, { title: 'Lily ward sister', sculpt: lilyWard }],
  axe: [{ title: 'Menhir maul bearer', sculpt: maulBearer }, { title: 'Bog oak cleaver', sculpt: bogOakCleaver }],
  spear: [{ title: 'Lantern halberdier', sculpt: lanternHalberdier }, { title: 'Eel trident guard', sculpt: eelTrident }],
  bow: [{ title: 'Reed cloak archer', sculpt: reedCloakArcher }, { title: 'Marsh watcher', sculpt: marshWatcher }],
  builder: [{ title: 'Menhir mason', sculpt: menhirMason }, { title: 'Ferry wright', sculpt: ferryWright }],
  woodcutter: [{ title: 'Sapling forester', sculpt: saplingForester }, { title: 'Bog oak feller', sculpt: bogOakFeller }],
  miner: [{ title: 'Slate quarryman', sculpt: slateQuarryman }, { title: 'Deep vein digger', sculpt: deepVeinDigger }],
  farmer: [{ title: 'Eel trapper', sculpt: eelTrapper }, { title: 'Lily gatherer', sculpt: lilyGatherer }],
  elder: [{ title: 'Pipe smoke elder', sculpt: pipeElder }, { title: 'Heron grandmother', sculpt: heronGrandmother }],
  child: [{ title: 'Frog catcher', sculpt: frogCatcher }, { title: 'Toy boat captain', sculpt: toyBoatCaptain }],
};
