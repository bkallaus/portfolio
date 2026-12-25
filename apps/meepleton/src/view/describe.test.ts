import type { Clan, Meeple } from '../realm.ts';
import { describeBuilding, describeHearth, describeMeeple, describeTree, type Works } from './describe.ts';

const clan = { id: 0, name: 'Skarn', temper: 'grasping', livery: { primary: '#5c6b34' }, fallen: false } as Clan;
const person = (over: Partial<Meeple> = {}) => ({ name: 'Hilda', role: 'miner', age: 1, since: 2, doing: 'Fast asleep', clan, home: {}, partner: null, dog: null, ...over }) as Meeple;
const about = { epithet: 'Oak-Breaker', nature: 'Grump', day: 4, children: 0 };
const building = (over: Partial<Works> = {}) =>
  ({ type: 'cottage', done: true, clan, street: 'Ashen Way', occupants: 0, residents: [], T: { cap: 2, label: 'homestead', cost: { wood: 3, stone: 1 } }, ...over }) as Works;

describe('describing people', () => {
  it('gives name, title, trade, clan and what they are doing', () => {
    const look = describeMeeple(person(), about);
    expect(look.title).toBe('Hilda Oak-Breaker');
    expect(look.note).toBe('Miner of Skarn');
    expect(look.lines).toEqual(['Fast asleep', 'Grump. Here for 3 days']);
  });

  it('mentions family, dogs and homelessness', () => {
    const look = describeMeeple(person({ partner: person({ name: 'Bram' }), dog: { name: 'Doom' }, home: null }), { ...about, children: 1 });
    expect(look.lines[1]).toBe('Married to Bram. 1 child. Has a dog called Doom');
    expect(look.lines).toContain('Has no home');
  });

  it('knows children and elders', () => {
    expect(describeMeeple(person({ age: 0.4, parents: [person({ name: 'Odo' }), person({ name: 'Una' })] }), about)).toMatchObject({ note: 'Child of Skarn', lines: expect.arrayContaining(['Child of Odo and Una']) });
    expect(describeMeeple(person({ elder: true }), about).note).toBe('Elder miner of Skarn');
  });
});

describe('describing buildings and places', () => {
  it('lets a working building speak for itself once it is finished', () => {
    const smithy = building({ type: 'smithy', report: () => ['3 sets of arms on the rack'] });
    expect(describeBuilding(smithy).lines).toEqual(['3 sets of arms on the rack']);
    expect(describeBuilding({ ...smithy, done: false, delivered: { wood: 0, stone: 1 } }).lines).toEqual(['Being built. Still needs 3 wood']);
  });

  it('says what a building site is waiting for', () => {
    expect(describeBuilding(building({ done: false, delivered: { wood: 1, stone: 0 } })).lines).toEqual(['Being built. Still needs 2 wood and 1 stone']);
    expect(describeBuilding(building({ done: false, delivered: { wood: 3, stone: 1 }, prog: 0.42 })).lines).toEqual(['Being built, 42% done']);
  });

  it('says who lives there and whether anyone is in', () => {
    const look = describeBuilding(building({ residents: [person(), person({ name: 'Bram' })], occupants: 1 }));
    expect(look).toMatchObject({ title: 'Homestead', note: 'Skarn, Ashen Way', lines: ['Home to Hilda and Bram', '1 person inside'] });
  });

  it('tells how far a crop has grown', () => {
    const T = { cap: 0, label: 'field', cost: { wood: 1, stone: 0 } };
    expect(describeBuilding(building({ type: 'field', T, crop: 'rice', grow: 0.5 })).lines).toEqual(['Silverreed, 50% grown']);
    expect(describeBuilding(building({ type: 'field', T, crop: 'wheat', grow: 1 })).lines).toEqual(['Wheat, ready to harvest']);
  });

  it('names trees, stumps and hearths, and copes with an unknown tree', () => {
    expect(describeTree('willow', 'standing').title).toBe('Willow');
    expect(describeTree('oak', 'stump').title).toBe('Oak stump');
    expect(describeTree(undefined, 'sapling').title).toBe('Young tree');
    expect(describeHearth(clan, 12)).toMatchObject({ title: 'Skarn hearth', note: 'Raiders', lines: ['12 people call it home'] });
    expect(describeHearth({ ...clan, fallen: true }, 0).lines).toEqual(['The fire is out']);
  });
});
