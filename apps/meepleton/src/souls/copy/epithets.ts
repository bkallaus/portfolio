import type { MiracleKind } from '../../contracts.ts';

export type Deed = 'trees' | 'stone' | 'build' | 'pave' | 'food' | 'plant' | 'days' | 'wed' | 'children' | 'dog' | 'wonders';
export type Tier = { at: number; rank: number; titles: readonly string[]; remark: string };

export const YOUNGSTER_TITLES = ['the Small', 'the Knee-High', 'the Not Yet Tall', 'the Recently Born', 'the Loud'];
export const NEWCOMER_TITLES = ['the Untested', 'the Unsung', 'the Unproven', 'the Hopeful', 'the Newly Arrived', 'the As Yet Unsung', 'the Mildly Promising', 'the Clean-Booted', 'the Unscathed', 'of No Deeds Yet', 'the Keen'];

export const LADDERS: Record<Deed, readonly Tier[]> = {
  trees: [
    { at: 5, rank: 1, titles: ['Twig-Bane', 'Bark-Biter', 'the Splintered', 'Kindling-Maker'], remark: '' },
    { at: 16, rank: 2, titles: ['Oak-Breaker', 'Pine-Humbler', 'Timber-Caller', 'Bough-Feller'], remark: 'The trees were not consulted.' },
    { at: 45, rank: 3, titles: ['Doom of Elms', 'Whom Trees Discuss', 'Stump-Lord'], remark: 'Several trees have begun to lean away.' },
    { at: 110, rank: 4, titles: ['the Last Thing the Oak Saw', 'Axe-Eternal'], remark: 'The squirrels have sent a delegation.' },
  ],
  stone: [
    { at: 5, rank: 1, titles: ['Pebble-Friend', 'Chip-Taker', 'the Dusty'], remark: '' },
    { at: 16, rank: 2, titles: ['Boulder-Scolder', 'Stone-Cleaver', 'Rock-Persuader'], remark: 'The boulders are taking it hard.' },
    { at: 45, rank: 3, titles: ['Hill-Shortener', 'Quarry-Shaker', 'Who Argued With a Hill'], remark: 'The hill is visibly shorter.' },
    { at: 110, rank: 4, titles: ["the Mountain's Regret", 'Elder of Boulders'], remark: 'The quarry has asked for a day of rest.' },
  ],
  build: [
    { at: 2, rank: 1, titles: ['Peg-Hammerer', 'Plank-Holder', 'the Sore Thumb'], remark: '' },
    { at: 6, rank: 2, titles: ['Raiser of Roofs', 'Beam-Lifter', 'Lintel-Warden'], remark: 'Nothing raised so far has fallen on anyone.' },
    { at: 14, rank: 3, titles: ['Wall-Mighty', 'Hammer of the Hearth', 'the Load-Bearing'], remark: 'Half the town sleeps beneath that hammer.' },
    { at: 30, rank: 4, titles: ['Who Built the Rest of It', 'Architect of the Age'], remark: 'The roofs have been told to look grateful.' },
  ],
  pave: [
    { at: 8, rank: 1, titles: ['Gravel-Blessed', 'Cobble-Setter', 'the Kneeling'], remark: '' },
    { at: 24, rank: 2, titles: ['Road-Binder', 'Kerb-Warden', 'Mud-Conqueror'], remark: 'The mud has withdrawn to the edges.' },
    { at: 60, rank: 3, titles: ['Author of the Long Road', 'Whom All Feet Thank'], remark: 'Carts no longer weep.' },
  ],
  food: [
    { at: 12, rank: 1, titles: ['Crumb-Bringer', 'Egg-Finder', 'the Basket'], remark: '' },
    { at: 45, rank: 2, titles: ['Pantry-Warden', 'Turnip-Lord', 'Loaf-Herald'], remark: 'The pantry shelves creak with respect.' },
    { at: 130, rank: 3, titles: ["Famine's Embarrassment", 'Feeder of Many', 'Harvest-Crowned'], remark: 'The cabbages speak of little else.' },
    { at: 350, rank: 4, titles: ['Who Fed the Realm', 'Bread-Eternal'], remark: 'Belts have been let out across the town.' },
  ],
  plant: [
    { at: 2, rank: 1, titles: ['Seed-Poker', 'Acorn-Pocketed'], remark: '' },
    { at: 6, rank: 2, titles: ['Sapling-Whisperer', 'Grove-Starter', 'Acorn-Marshal'], remark: 'The saplings stood up straight for it.' },
    { at: 16, rank: 3, titles: ['Forest-Mender', 'Giver of Shade'], remark: 'The owls have written a kind letter.' },
  ],
  days: [
    { at: 5, rank: 1, titles: ['Twice-Rained-On', 'the Still Here', 'Well-Weathered'], remark: '' },
    { at: 12, rank: 2, titles: ['the Winter-Proven', 'Four-Seasoned', 'the Unmelted'], remark: 'The weather has stopped trying.' },
    { at: 24, rank: 3, titles: ['the Immovable', 'Old as the Road', 'Hearth-Rooted'], remark: 'The hearth keeps a warm spot in that exact shape.' },
    { at: 60, rank: 4, titles: ['Who Was Here Before the Well', 'the Everlasting'], remark: 'Nobody can recall a time before.' },
  ],
  wed: [{ at: 1, rank: 2, titles: ['Hearth-Bound', 'Keeper of Half a Blanket', 'the Well-Matched', 'Vow-Keeper'], remark: 'The blanket is to be shared equally, in principle.' }],
  children: [
    { at: 1, rank: 2, titles: ['the Unrested', 'Cradle-Captain', 'Bearer of the Small'], remark: 'Nobody in that house has slept.' },
    { at: 2, rank: 3, titles: ['the Outnumbered', 'Founder of a Line'], remark: 'There are now more children than laps.' },
    { at: 4, rank: 4, titles: ['Dynasty-Starter', 'the Besieged'], remark: 'A bigger table has been ordered.' },
  ],
  dog: [{ at: 1, rank: 1, titles: ['Hound-Chosen', 'Thrower of the Stick', 'the Much Licked'], remark: '' }],
  wonders: [
    { at: 1, rank: 2, titles: [], remark: 'Several people have asked to borrow the title.' },
    { at: 3, rank: 3, titles: ['Thrice-Astonished', 'Whom the Sky Knows', 'the Often Amazed'], remark: 'The eyebrows have not come down since.' },
    { at: 5, rank: 4, titles: ['Friend of Heaven', 'Past All Surprise'], remark: 'Heaven has been informed, and seemed pleased.' },
  ],
};

export const WONDER_TITLES: Record<MiracleKind, readonly string[]> = {
  storm: ['Thunder-Nodded', 'the Gloriously Damp', 'Storm-Kissed'],
  bloom: ['Petal-Struck', 'the Blossomed', 'Who Saw the Wood Wake'],
  meteor: ['Star-Dodger', 'Ember-Browed', 'the Narrowly Missed'],
  champions: ['Gold-Dazzled', 'Who Shook the Golden Hand', 'Champion-Nodded'],
  titan: ['Titan-Greeted', 'Ankle-High to Greatness', 'Hill-Hailed'],
  dragon: ['Wyrm-Seen', 'Who Met Its Eye', 'the Lightly Singed'],
};
