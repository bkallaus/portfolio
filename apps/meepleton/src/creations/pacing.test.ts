import { creationFor, undertake } from '../clans/creations.ts';
import { crewSize, established, nextChore, spareStone } from './pacing.ts';

const NOTHING = { stone: 0, crystal: 0, labour: 0 };

describe('pacing a great work', () => {
  it('waits for a proper town before anyone gets ideas', () => {
    expect(established(9, 6)).toBe(false);
    expect(established(12, 1)).toBe(false);
    expect(established(10, 3)).toBe(true);
  });

  it('takes only a few people, more from a larger town, and none from a remnant', () => {
    expect(crewSize(4)).toBe(0);
    expect(crewSize(8)).toBeGreaterThan(0);
    expect(crewSize(30)).toBeGreaterThan(crewSize(10));
    for (let grown = 0; grown < 60; grown++) expect(crewSize(grown)).toBeLessThanOrEqual(Math.ceil(grown / 3));
  });

  it('spends only the stone that homes are not waiting for', () => {
    expect(spareStone(5, 0)).toBe(0);
    expect(spareStone(12, 0)).toBeGreaterThan(0);
    expect(spareStone(12, 9)).toBe(0);
  });

  it('sends people after whatever the stage is furthest from having', () => {
    const work = undertake(creationFor('patient')), { stone, crystal } = work.lacks();
    expect(nextChore(work, NOTHING, { stone: 0, crystal: 0 })).toBe('quarry');
    work.give({ stone });
    expect(nextChore(work, NOTHING, { stone: 0, crystal: 0 })).toBe('prospect');
    work.give({ crystal });
    expect(nextChore(work, NOTHING, { stone: 0, crystal: 0 })).toBe('labour');
  });

  it('hauls from the stockpile when there is something to haul', () => {
    const work = undertake(creationFor('patient')), { stone } = work.lacks();
    expect(nextChore(work, NOTHING, { stone: 3, crystal: 0 })).toBe('haulStone');
    work.give({ stone });
    expect(nextChore(work, NOTHING, { stone: 0, crystal: 2 })).toBe('haulCrystal');
  });

  it('counts what is already on its way, and stops when nothing is wanted', () => {
    const work = undertake(creationFor('patient')), need = work.lacks();
    expect(nextChore(work, { ...need, crystal: 0, labour: 0 }, { stone: 0, crystal: 0 })).not.toBe('quarry');
    expect(nextChore(work, need, { stone: 9, crystal: 9 })).toBeNull();
    for (let k = 0; k < 3; k++) work.give(work.lacks());
    expect(nextChore(work, NOTHING, { stone: 9, crystal: 9 })).toBeNull();
  });
});
