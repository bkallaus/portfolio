import type { Actor, Stage } from '../contracts.ts';
import type { Clan, Realm } from '../realm.ts';
import type { Arena } from './rampage.ts';
import type { Site } from './site.ts';
import { sendTheOath } from './sorties/champions.ts';
import { wakeTheDragon } from './sorties/dragon.ts';
import { walkTheHill } from './sorties/golem.ts';
import { openTheTrench } from './sorties/host.ts';

export type Sortie = { realm: Realm; stage: Stage; clan: Clan; against: Clan; site: Site; arena: Arena; name: string };

export function rouse(sortie: Sortie): Actor {
  const { built } = sortie.site;
  switch (built.kind) {
    case 'golem':
      return walkTheHill(sortie, built.monument);
    case 'dragon':
      return wakeTheDragon(sortie, built.monument);
    case 'champions':
      return sendTheOath(sortie, built.monument);
    case 'bonehost':
      return openTheTrench(sortie, built.monument);
  }
}
