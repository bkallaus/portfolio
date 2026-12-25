import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from './copy/activities.ts';
import * as children from './copy/children.ts';
import * as epithets from './copy/epithets.ts';
import * as miracles from './copy/miracles.ts';
import { NATURES } from './copy/natures/index.ts';
import * as shared from './copy/shared.ts';
import { fillLine, PRAYER_LIMIT, THOUGHT_LIMIT } from './ledger.ts';

const names = { partner: 'Drusilla', friend: 'Drusilla', dog: 'Slaughter', parent: 'Drusilla', home: 'Oathstone Lane', from: 'Drusilla', tale: miracles.TALES.storm };

const poolsIn = (value: unknown): string[][] => {
  if (Array.isArray(value) && value.every(v => typeof v === 'string')) return [value as string[]];
  return value && typeof value === 'object' ? Object.values(value).flatMap(poolsIn) : [];
};
const textsIn = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : [];
};

const prayers = [miracles.WISHES, miracles.THANKS, children.CHILD_WISHES, children.CHILD_THANKS, ...NATURES.flatMap(n => [n.wishes, n.thanks])];
const thoughts = [
  shared,
  ACTIVITIES,
  miracles.BEHOLDS,
  children.CHILD_GENERAL,
  children.CHILD,
  children.CHILD_SEASONS,
  children.CHILD_ACTIVITIES,
  children.CHILD_DREAMS,
  children.CHILD_BEHOLDS,
  ...NATURES.flatMap(n => [n.general, n.on, n.beholds]),
];
const everything = [prayers, thoughts, epithets, miracles.TALES, miracles.MIRACLE_NAMES, NATURES.map(n => n.word)];

describe('the writing', () => {
  it('fits every thought in a small bubble, names included', () => {
    expect(textsIn(thoughts).filter(line => fillLine(line, names, THOUGHT_LIMIT) === null)).toEqual([]);
  });

  it('fits every prayer in ninety characters', () => {
    expect(textsIn(prayers).filter(line => line.length > PRAYER_LIMIT)).toEqual([]);
  });

  it('never says the same line twice anywhere', () => {
    const lines = textsIn([prayers, thoughts]);
    expect(lines.filter((line, i) => lines.indexOf(line) !== i)).toEqual([]);
  });

  it('uses no dashes as punctuation, no exclamation marks and no curly quotes', () => {
    expect(textsIn(everything).filter(line => /[‐-―!‘-”…]|--| - /.test(line))).toEqual([]);
  });

  it('gives every nature enough to say', () => {
    for (const nature of NATURES) {
      expect(nature.general.length, nature.word).toBeGreaterThanOrEqual(12);
      for (const pool of poolsIn(nature.on)) expect(pool.length, nature.word).toBeGreaterThanOrEqual(3);
    }
  });

  it('has five prayers and four thanks for each miracle', () => {
    for (const pool of poolsIn(miracles.WISHES)) expect(pool.length).toBeGreaterThanOrEqual(5);
    for (const pool of poolsIn(miracles.THANKS)) expect(pool.length).toBeGreaterThanOrEqual(4);
  });

  it('keeps every title distinct', () => {
    const titles = [epithets.YOUNGSTER_TITLES, epithets.NEWCOMER_TITLES, epithets.WONDER_TITLES, ...Object.values(epithets.LADDERS).map(tiers => tiers.map(t => t.titles))].flatMap(textsIn);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
