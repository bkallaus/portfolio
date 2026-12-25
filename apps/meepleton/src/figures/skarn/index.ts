import type { Warband } from '../roster.ts';
import { anchorHeaver, bellBreaker } from './axes.ts';
import { bottleSlinger, harpArcher } from './bows.ts';
import { crookedCarpenter, scrapTinkerer } from './builders.ts';
import { borrowedKing } from './captain.ts';
import { gooseThief, helmetRunaway } from './children.ts';
import { coinCounter, hoardingGrandmother } from './elders.ts';
import { mushroomKeeper, snailHerder } from './farmers.ts';
import { barrowPicker, graveLanternDigger } from './miners.ts';
import { doorThief, gravestoneSentry } from './shields.ts';
import { lampPostLookout, pitchforkLurker } from './spears.ts';
import { bogOakHewer, rootGatherer } from './woodcutters.ts';

export const SKARN: Warband = {
  captain: [{ title: 'The borrowed king', sculpt: borrowedKing }],
  shield: [{ title: 'Door thief', sculpt: doorThief }, { title: 'Gravestone sentry', sculpt: gravestoneSentry }],
  axe: [{ title: 'Anchor heaver', sculpt: anchorHeaver }, { title: 'Bell breaker', sculpt: bellBreaker }],
  spear: [{ title: 'Pitchfork lurker', sculpt: pitchforkLurker }, { title: 'Lamp-post lookout', sculpt: lampPostLookout }],
  bow: [{ title: 'Bottlefire slinger', sculpt: bottleSlinger }, { title: 'Harp archer', sculpt: harpArcher }],
  builder: [{ title: 'Scrap tinkerer', sculpt: scrapTinkerer }, { title: 'Crooked carpenter', sculpt: crookedCarpenter }],
  woodcutter: [{ title: 'Bog-oak hewer', sculpt: bogOakHewer }, { title: 'Root gatherer', sculpt: rootGatherer }],
  miner: [{ title: 'Grave-lantern digger', sculpt: graveLanternDigger }, { title: 'Barrow picker', sculpt: barrowPicker }],
  farmer: [{ title: 'Mushroom keeper', sculpt: mushroomKeeper }, { title: 'Snail herder', sculpt: snailHerder }],
  elder: [{ title: 'Hoarding grandmother', sculpt: hoardingGrandmother }, { title: 'Miserly coin counter', sculpt: coinCounter }],
  child: [{ title: 'Helmet runaway', sculpt: helmetRunaway }, { title: 'Goose thief', sculpt: gooseThief }],
};
