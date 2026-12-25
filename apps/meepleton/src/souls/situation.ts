import type { MiracleKind } from '../contracts.ts';
import type { Meeple } from '../realm.ts';
import type { Activity } from './copy/activities.ts';

export type Situation = {
  child: boolean;
  elder: boolean;
  asleep: boolean;
  hostile: boolean;
  awe: MiracleKind | null;
  news: boolean;
  hungry: boolean;
  homeless: boolean;
  parent: boolean;
  married: boolean;
  sweetheart: boolean;
  friend: boolean;
  dog: boolean;
  rain: boolean;
  storm: boolean;
  snow: boolean;
  night: boolean;
  festival: boolean;
  working: boolean;
  activity: Activity | null;
  season: number;
  role: Meeple['role'];
  faith: 'faith' | 'hearsay' | 'doubt';
};

export type Moment =
  | 'dream'
  | 'raid'
  | 'awe'
  | 'news'
  | 'hungry'
  | 'homeless'
  | 'activity'
  | 'storm'
  | 'snow'
  | 'rain'
  | 'festival'
  | 'parent'
  | 'night'
  | 'sweetheart'
  | 'love'
  | 'elder'
  | 'work'
  | 'creed'
  | 'season'
  | 'dog'
  | 'role'
  | 'friend'
  | 'general';

const PRIORITIES: readonly { moment: Moment; pull: number; applies: (s: Situation) => boolean }[] = [
  { moment: 'dream', pull: 1, applies: s => s.asleep },
  { moment: 'raid', pull: 1, applies: s => s.hostile },
  { moment: 'awe', pull: 0.85, applies: s => s.awe !== null },
  { moment: 'news', pull: 0.7, applies: s => s.news },
  { moment: 'hungry', pull: 0.5, applies: s => s.hungry },
  { moment: 'homeless', pull: 0.45, applies: s => s.homeless },
  { moment: 'activity', pull: 0.45, applies: s => s.activity !== null },
  { moment: 'storm', pull: 0.4, applies: s => s.storm },
  { moment: 'snow', pull: 0.35, applies: s => s.snow },
  { moment: 'rain', pull: 0.35, applies: s => s.rain },
  { moment: 'festival', pull: 0.35, applies: s => s.festival },
  { moment: 'parent', pull: 0.3, applies: s => s.parent },
  { moment: 'night', pull: 0.3, applies: s => s.night },
  { moment: 'sweetheart', pull: 0.3, applies: s => s.sweetheart },
  { moment: 'love', pull: 0.2, applies: s => s.married },
  { moment: 'elder', pull: 0.25, applies: s => s.elder },
  { moment: 'work', pull: 0.2, applies: s => s.working && !s.child },
  { moment: 'creed', pull: 0.14, applies: () => true },
  { moment: 'season', pull: 0.12, applies: () => true },
  { moment: 'dog', pull: 0.15, applies: s => s.dog },
  { moment: 'role', pull: 0.1, applies: s => !s.child },
  { moment: 'friend', pull: 0.1, applies: s => s.friend },
];

export function momentsFor(s: Situation, chance: (p: number) => boolean): Moment[] {
  const felt = PRIORITIES.filter(p => p.applies(s) && (p.pull >= 1 || chance(p.pull))).map(p => p.moment);
  return [...felt, 'general'];
}

export function urgencyOf(s: Pick<Situation, 'asleep' | 'hostile' | 'awe' | 'news'>): string {
  if (s.asleep) return 'dream';
  if (s.hostile) return 'raid';
  if (s.awe) return s.awe;
  return s.news ? 'news' : '';
}

const ACTIVITY_SIGNS: readonly [RegExp, Activity][] = [
  [/outlying harvest|^Digging ore|^Splitting logs|^Walking out to/, 'outpost'],
  [/a cart home|from the cart/, 'cart'],
  [/^Forging|^Carrying ore/, 'forge'],
  [/^Drilling|^Practising|^Reporting to|^Going to the/, 'drill'],
  [/bandaged|^Limping to/, 'mend'],
  [/^Scouting|^Watching for/, 'scout'],
  [/^Felling/, 'fell'],
  [/^(Cutting stone|Breaking up)/, 'quarry'],
  [/^Hauling/, 'haul'],
  [/snowman/, 'snowman'],
  [/^(Building|Raising stone|Planking)/, 'build'],
  [/^Paving/, 'pave'],
  [/^Harvesting/, 'harvest'],
  [/^Tending/, 'tend'],
  [/^Planting/, 'plant'],
  [/stroll|Wandering|Stretching their legs|Admiring/, 'stroll'],
  [/^(Chatting|Hugging)/, 'chat'],
  [/^Fishing/, 'fish'],
  [/^Fetching water/, 'well'],
  [/market stall/, 'stall'],
  [/in the garden/, 'garden'],
  [/^(Warming up|Snuggling|Gathering at the hearth)/, 'hearth'],
  [/^Dancing/, 'dance'],
  [/^Listening/, 'story'],
  [/lute|saga by the fire|tell a story/, 'perform'],
  [/^Stargazing/, 'stars'],
  [/^Heading to bed/, 'bed'],
  [/lamps/, 'lamps'],
  [/night watch/, 'watch'],
  [/^Moving in/, 'arrive'],
  [/picnic/, 'picnic'],
  [/swim/, 'swim'],
  [/^Skating/, 'skate'],
  [/^Snowball/, 'snowball'],
  [/leaves|leaf pile/, 'leaves'],
  [/^(Foraging|Picking wild)/, 'forage'],
  [/eggs|chickens/, 'hens'],
  [/ducks/, 'ducks'],
  [/^Playing fetch/, 'fetch'],
  [/kite/, 'kite'],
  [/knucklebone/, 'knuckle'],
  [/puddles/, 'puddles'],
  [/cat$/, 'cat'],
  [/war-stew/, 'stew'],
  [/moon ring/, 'ring'],
  [/^Getting married/, 'vows'],
  [/^Cheering for/, 'wedding'],
  [/^Cheering on/, 'cheer'],
  [/^Wrestling/, 'trial'],
  [/on a bench/, 'bench'],
  [/flowers/, 'flowers'],
  [/shoulder/, 'ride'],
  [/for a ride/, 'ride'],
  [/tavern/, 'tavern'],
  [/break at home/, 'rest'],
  [/oath/, 'oath'],
  [/^Learning/, 'learn'],
  [/game of tag|^Hiding|^Found by|^Counting to|^Seeking/, 'game'],
];

export function activityOf(doing: string): Activity | null {
  return ACTIVITY_SIGNS.find(([sign]) => sign.test(doing))?.[1] ?? null;
}
