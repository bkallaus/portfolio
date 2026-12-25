import { createLedger, FAITH_MAX, FAITH_START, POWERS, powerOf, secondsPerFaith } from './faith.ts';
import { altarStage, drawWish, raidDelay, wishWeights, type Omens } from './omens.ts';

const calm: Omens = { season: 0, raining: false, raid: false, day: 5, population: 12, children: 2, food: 40, growingFields: 3, trees: 400 };
const kinds = (o: Omens) => wishWeights(o).map((entry) => entry.kind);

describe('faith ledger', () => {
  it('starts rich enough to call the dragon', () => {
    expect(createLedger().canAfford('dragon')).toBe(true);
  });

  it('refuses a power it cannot pay for and leaves faith alone', () => {
    const ledger = createLedger(3);
    expect(ledger.spend('dragon')).toBe(false);
    expect(ledger.faith).toBe(3);
    expect(ledger.shortfall('dragon')).toBe(powerOf('dragon').cost - 3);
  });

  it('spends the listed cost', () => {
    const ledger = createLedger();
    expect(ledger.spend('titan')).toBe(true);
    expect(ledger.faith).toBe(FAITH_START - powerOf('titan').cost);
  });

  it('never holds more than the maximum', () => {
    const ledger = createLedger();
    ledger.earn(100);
    expect(ledger.faith).toBe(FAITH_MAX);
    ledger.accrue(10_000, 5, 5);
    expect(ledger.faith).toBe(FAITH_MAX);
  });

  it('grows faster the more of the town believes', () => {
    expect(secondsPerFaith(10, 10)).toBeLessThan(secondsPerFaith(2, 10));
    expect(secondsPerFaith(0, 0)).toBe(70);
    const ledger = createLedger(0);
    for (let s = 0; s < 26; s++) ledger.accrue(1, 10, 10);
    expect(ledger.faith).toBe(1);
  });

  it('gives every power its own key', () => {
    expect(new Set(POWERS.map((power) => power.key)).size).toBe(POWERS.length);
  });
});

describe('wishes', () => {
  it('only asks for champions while raiders are inside the walls', () => {
    expect(kinds({ ...calm, raid: true })).toEqual(['champions']);
  });

  it('never asks for a storm in the rain, in winter, or without crops', () => {
    expect(kinds(calm)).toContain('storm');
    expect(kinds({ ...calm, raining: true })).not.toContain('storm');
    expect(kinds({ ...calm, season: 3 })).not.toContain('storm');
    expect(kinds({ ...calm, growingFields: 0 })).not.toContain('storm');
  });

  it('keeps the dragon for later days', () => {
    expect(kinds({ ...calm, day: 1 })).not.toContain('dragon');
  });

  it('does not repeat the last wish when there is a choice', () => {
    const weights = wishWeights(calm);
    for (let roll = 0; roll < 1; roll += 0.02) expect(drawWish(weights, roll, 'bloom')).not.toBe('bloom');
    expect(drawWish([{ kind: 'champions', weight: 1 }], 0.5, 'champions')).toBe('champions');
  });
});

describe('pacing', () => {
  it('leaves more than a day between raids', () => {
    expect(raidDelay(160, 0)).toBeGreaterThan(160);
    expect(raidDelay(160, 1)).toBeLessThan(160 * 3);
  });

  it('grows the altar with the number of believers', () => {
    expect([0, 6, 14, 26, 64].map(altarStage)).toEqual([0, 1, 2, 3, 3]);
  });
});
