import type { LootKind, Stock } from './loot.ts';

export type Hero = { name: string; felled: number };
export type RaidTally = { came: number; felled: number; stolen: Stock; hero: Hero | null };
export type RaidReport = { repelled: boolean; log: string; kicker: string; toast: string };

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const GOODS: Record<LootKind, [string, string]> = {
  food: ['basket of food', 'baskets of food'],
  wood: ['log', 'logs'],
  stone: ['stone', 'stones'],
};

export const countWord = (n: number): string => WORDS[n] ?? String(n);
export const leadWord = (n: number): string => {
  const word = countWord(n);
  return word[0].toUpperCase() + word.slice(1);
};
const raiders = (n: number): string => (n === 1 ? 'raider' : 'raiders');

export function lootWords(loot: Readonly<Stock>): string {
  const heaps = (Object.keys(GOODS) as LootKind[])
    .filter((kind) => loot[kind] > 0)
    .map((kind) => `${countWord(loot[kind])} ${GOODS[kind][loot[kind] === 1 ? 0 : 1]}`);
  return heaps.length < 2 ? heaps.join('') : `${heaps.slice(0, -1).join(', ')} and ${heaps[heaps.length - 1]}`;
}

function heroLine(hero: Hero | null, felled: number): string {
  if (!hero) return 'The meeples would like it known that they helped by watching.';
  if (hero.felled === felled && felled > 1) return `${hero.name} felled every one of them and has asked for a small statue.`;
  if (hero.felled === 1) return `${hero.name} felled one and will be mentioning it.`;
  return `${hero.name} felled ${countWord(hero.felled)} and will be mentioning it.`;
}

export function raidReport({ came, felled, stolen, hero }: RaidTally): RaidReport {
  const loot = lootWords(stolen), repelled = felled > 0 && !loot;
  if (repelled && felled >= came) {
    return {
      repelled,
      log: `The raid is over. All ${countWord(came)} ${raiders(came)} are now loose bones. The pantry is untouched. ${heroLine(hero, felled)}`,
      kicker: 'Raid repelled',
      toast: hero ? `The pantry holds. ${hero.name} is insufferable.` : 'The pantry holds. The heavens did the sweeping.',
    };
  }
  if (repelled) {
    return {
      repelled,
      log: `${leadWord(felled)} ${raiders(felled)} felled and the rest sent home with empty sacks. ${heroLine(hero, felled)}`,
      kicker: 'Raid repelled',
      toast: 'The bones went home hungry.',
    };
  }
  if (felled > 0) {
    return {
      repelled,
      log: `${leadWord(felled)} ${raiders(felled)} felled. The rest left with ${loot}. ${heroLine(hero, felled)}`,
      kicker: 'The gate closes',
      toast: `Stolen: ${loot}. An inquiry has been opened.`,
    };
  }
  if (loot) {
    return {
      repelled,
      log: `The raiders left with ${loot}. Nobody stopped them. They are said to have found the town very welcoming.`,
      kicker: 'Pantry raided',
      toast: `Stolen: ${loot}. Nobody saw a thing.`,
    };
  }
  return {
    repelled,
    log: 'The raiders found the pantry empty and went home. It was awkward for everyone.',
    kicker: 'The gate closes',
    toast: 'Nothing was stolen. There was nothing to steal.',
  };
}
