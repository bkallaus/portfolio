import { CREATIONS, creationFor, greatestThreat, undertake, type Undertaking } from './creations.ts';
import { TEMPERS } from './feud.ts';

const raise = (work: Undertaking, stages: number) => {
  for (let k = 0; k < stages; k++) work.give(work.lacks());
  return work;
};

describe('great creations', () => {
  it('gives every temperament a creation of its own', () => {
    const kinds = TEMPERS.map((temper) => creationFor(temper.name).kind);
    expect(new Set(kinds).size).toBe(TEMPERS.length);
  });

  it('rises one stage at a time as stone, crystal and labour arrive', () => {
    const golem = undertake(creationFor('patient'));
    const { stone, crystal, labour } = golem.lacks();
    expect(golem.give({ stone }).raised).toBe(false);
    expect(golem.give({ crystal }).raised).toBe(false);
    expect(golem.stage).toBe(0);
    expect(golem.progress).toBeGreaterThan(0);
    expect(golem.give({ labour }).raised).toBe(true);
    expect(golem.stage).toBe(1);
  });

  it('takes no more than it needs', () => {
    const golem = undertake(creationFor('patient'));
    const need = golem.lacks().stone;
    expect(golem.give({ stone: 500 }).used.stone).toBe(need);
    expect(golem.give({ stone: 5 }).used.stone).toBe(0);
  });

  it('is finished after its last stage and ignores further gifts', () => {
    for (const creation of CREATIONS) {
      const work = raise(undertake(creation), creation.stages.length);
      expect(work.complete).toBe(true);
      expect(work.progress).toBe(1);
      expect(work.give({ stone: 9 })).toEqual({ used: { stone: 0, crystal: 0, labour: 0 }, raised: false });
    }
  });

  it('can be set back by raiders, but never loses a finished stage', () => {
    const work = raise(undertake(creationFor('devout')), 1);
    work.give({ stone: 8 });
    const before = work.progress;
    work.damage(0.5);
    expect(work.progress).toBeLessThan(before);
    expect(work.stage).toBe(1);
  });

  it('loses a finished stage under a long siege, but not to a single blow', () => {
    const work = raise(undertake(creationFor('patient')), 2);
    work.damage(0.02);
    expect(work.stage).toBe(2);
    for (let blow = 0; blow < 20; blow++) work.damage(0.02);
    expect(work.stage).toBe(1);
    expect(work.progress).toBeGreaterThan(1 / 3);
    for (let blow = 0; blow < 2000; blow++) work.damage(0.02);
    expect(work.stage).toBe(0);
    expect(work.progress).toBeLessThan(0.01);
  });

  it('goes to war only when complete, then needs its last stage again', () => {
    const work = undertake(creationFor('proud'));
    expect(work.spendInWar()).toBe(false);
    raise(work, 3);
    expect(work.spendInWar()).toBe(true);
    expect(work.complete).toBe(false);
    expect(work.stage).toBe(2);
  });

  it('makes rivals nervous once it is past halfway', () => {
    const early = undertake(creationFor('patient'));
    const late = raise(undertake(creationFor('proud')), 2);
    expect(greatestThreat([early, late, null], 0)).toBe(1);
    expect(greatestThreat([early, late, null], 1)).toBeNull();
  });
});
