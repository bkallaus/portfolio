import { describe, expect, it } from 'vitest';
import { BLUEPRINTS, labelFor } from './blueprints.ts';
import { type Census, larderOf, leaning, nextYard, OWN, STREETS } from './plans.ts';

const TEMPERS = ['proud', 'grasping', 'patient', 'devout'] as const;

const census = (people: number, standing: readonly string[] = []): Census => ({ people, has: (type) => standing.includes(type), pressed: false });

const buildOut = (temper: string, people: number): string[] => {
  const standing: string[] = [];
  for (let next = nextYard(temper, census(people, standing)); next; next = nextYard(temper, census(people, standing))) standing.push(next);
  return standing;
};

describe('town plans', () => {
  it('builds nothing special while a clan is still a handful of tents', () => {
    for (const temper of TEMPERS) expect(nextYard(temper, census(5))).toBeNull();
  });

  it('starts every clan on something different', () => {
    expect(new Set(TEMPERS.map((temper) => buildOut(temper, 40)[0])).size).toBe(4);
  });

  it('gives every grown clan a full set of war buildings and one that is only theirs', () => {
    for (const temper of TEMPERS) {
      const built = buildOut(temper, 40);
      expect(built).toEqual(expect.arrayContaining(['hall', 'barracks', 'smithy', 'range', 'infirmary', 'granary']));
      expect(built.filter((type) => Object.values(OWN).includes(type))).toEqual([OWN[temper]]);
    }
  });

  it('replaces a smithy that burned down', () => {
    const built = buildOut('proud', 40);
    expect(nextYard('proud', census(40, built))).toBeNull();
    expect(nextYard('proud', census(40, built.filter((type) => type !== 'smithy')))).toBe('smithy');
  });

  it('puts swords before soup when a war is on', () => {
    const calm = census(16, ['chapel']);
    expect(nextYard('devout', calm)).toBe('infirmary');
    expect(nextYard('devout', { ...calm, pressed: true })).toBe('barracks');
  });

  it('has a blueprint and a name for everything it asks for', () => {
    for (const temper of TEMPERS)
      for (const type of buildOut(temper, 40)) {
        expect(type === 'hall' || BLUEPRINTS[type], type).toBeTruthy();
        expect(labelFor(type, temper), type).toBeTruthy();
      }
  });

  it('names the same building differently in each town', () => {
    expect(new Set(TEMPERS.map((temper) => labelFor('barracks', temper))).size).toBe(4);
  });
});

describe('town layouts', () => {
  it('keeps the wardens in a ring round their fire', () => {
    expect(leaning('patient', 'cottage', 5, 0, 0)).toBeLessThan(leaning('patient', 'cottage', 11, 0, 0));
    expect(leaning('patient', 'cottage', 5, 0, 0)).toBeLessThan(leaning('patient', 'cottage', 2, 0, 0));
  });

  it('lines the crusaders up along their two roads', () => {
    expect(leaning('devout', 'cottage', 6, 1.5, 0)).toBeLessThan(leaning('devout', 'cottage', 5, 5, 0));
  });

  it('turns the conquerors to face their rival', () => {
    expect(leaning('proud', 'barracks', 5, 0, Math.PI / 2)).toBeLessThan(leaning('proud', 'barracks', -5, 0, Math.PI / 2));
  });

  it('lets the raiders sprawl', () => {
    const spread = (temper: string) => leaning(temper, 'cottage', 10, 3, 0) - leaning(temper, 'cottage', 4, 1, 0);
    expect(spread('grasping')).toBeLessThan(spread('proud'));
    expect(STREETS.grasping.straight).toBeLessThan(STREETS.proud.straight);
  });
});

describe('granaries', () => {
  it('let a town keep more than it can eat', () => {
    expect(larderOf(0)).toBe(0);
    expect(larderOf(1)).toBeGreaterThan(15);
  });
});
