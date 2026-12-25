import { describe, expect, it } from 'vitest';
import { faithLine, hear, see, unconvinced } from './belief.ts';
import { climbTitle, type Deeds, type Title } from './epithet.ts';
import { createLedger, fillLine } from './ledger.ts';
import { natureOf } from './nature.ts';
import { poolsFor } from './pools.ts';
import { activityOf, momentsFor, type Situation, urgencyOf } from './situation.ts';

const hash = (i: number, j: number, k: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + 4242) * 43758.5453;
  return s - Math.floor(s);
};
const calm: Situation = {
  child: false,
  elder: false,
  asleep: false,
  hostile: false,
  awe: null,
  news: false,
  hungry: false,
  homeless: false,
  parent: false,
  married: false,
  sweetheart: false,
  friend: false,
  dog: false,
  rain: false,
  storm: false,
  snow: false,
  night: false,
  festival: false,
  working: false,
  activity: null,
  season: 0,
  role: 'builder',
  faith: 'doubt',
};
const always = () => true;
const never = () => false;
const idle: Deeds = { trees: 0, stone: 0, build: 0, pave: 0, food: 0, plant: 0, days: 0, wed: 0, children: 0, dog: 0, wonders: 0 };

describe('natures', () => {
  it('are stable for a meeple', () => {
    for (let id = 1; id < 60; id++) expect(natureOf(id, hash)).toBe(natureOf(id, hash));
  });

  it('all occur among any ten neighbours in line', () => {
    expect(new Set(Array.from({ length: 10 }, (_, k) => natureOf(k + 1, hash).word)).size).toBe(10);
    expect(new Set(Array.from({ length: 10 }, (_, k) => natureOf(k + 21, hash).word)).size).toBe(10);
  });
});

describe('what is on a mind', () => {
  it('puts sleep before raids, raids before wonders, and wonders before hunger', () => {
    const everything = { ...calm, asleep: true, hostile: true, awe: 'dragon' as const, news: true, hungry: true, homeless: true, rain: true };
    expect(momentsFor(everything, always).slice(0, 6)).toEqual(['dream', 'raid', 'awe', 'news', 'hungry', 'homeless']);
  });

  it('always thinks about a raid, however distracted', () => {
    expect(momentsFor({ ...calm, hostile: true, rain: true }, never)).toEqual(['raid', 'general']);
  });

  it('falls back to idle thoughts when nothing presses', () => {
    expect(momentsFor(calm, never)).toEqual(['general']);
  });

  it('names the most urgent matter so that it can interrupt', () => {
    expect(urgencyOf({ asleep: false, hostile: true, awe: 'storm', news: true })).toBe('raid');
    expect(urgencyOf({ asleep: false, hostile: false, awe: 'storm', news: true })).toBe('storm');
    expect(urgencyOf(calm)).toBe('');
  });

  it('gives children pools of their own', () => {
    const nature = natureOf(1, hash);
    expect(poolsFor('raid', { ...calm, child: true }, nature).own).toContain('Can we keep one?');
    expect(poolsFor('general', { ...calm, child: true }, nature).own).not.toEqual(nature.general);
  });

  it('recognises what a meeple is doing', () => {
    expect(activityOf('Felling a pine')).toBe('fell');
    expect(activityOf('Hauling a cart home from the iron delve')).toBe('cart');
    expect(activityOf('Hauling wood to the smithy')).toBe('haul');
    expect(activityOf('Watching for Skarn, and eating a pie')).toBe('scout');
    expect(activityOf('Building a snowman')).toBe('snowman');
    expect(activityOf('Building the tavern on Hammerfall')).toBe('build');
    expect(activityOf("Riding on Hilda's shoulders")).toBe('ride');
    expect(activityOf('Cheering for Hilda and Bram')).toBe('wedding');
    expect(activityOf('Cheering on the citadel crew')).toBe('cheer');
    expect(activityOf('Building a bench by the road')).toBe('build');
    expect(activityOf('Looking around')).toBeNull();
  });
});

describe('the ledger', () => {
  const first = <T>(list: readonly T[]) => list[0];

  it('does not let the town repeat itself while something new is left to say', () => {
    const ledger = createLedger(first);
    ledger.record('One');
    expect(ledger.fresh(['One', 'Two'], {}, '')).toBe('Two');
    ledger.record('Two');
    expect(ledger.fresh(['One', 'Two'], {}, '')).toBeNull();
    expect(ledger.stalest(['One', 'Two'], {}, '')).toBe('One');
  });

  it('never gives a meeple the same line twice running', () => {
    expect(createLedger(first).stalest(['One', 'Two'], {}, 'One')).toBe('Two');
  });

  it('skips lines about people who are not there', () => {
    expect(fillLine('{partner} snores.', {})).toBeNull();
    expect(fillLine('{from} saw {tale}.', { from: 'Hilda', tale: 'a very large eel' })).toBe('Hilda saw a very large eel.');
  });
});

describe('epithets', () => {
  const nobody = new Set<string>();
  const claim = (deeds: Partial<Deeds>, wonder: 'dragon' | null = null) => ({ child: false, deeds: { ...idle, ...deeds }, wonder });

  it('begins with a newcomer and only ever climbs', () => {
    let title: Title | null = null;
    const ranks: number[] = [];
    for (let trees = 0; trees <= 200; trees++) {
      title = climbTitle(title, claim({ trees, days: Math.floor(trees / 10) }), 0.3, nobody);
      ranks.push(title.rank);
    }
    expect(ranks[0]).toBe(0);
    expect(ranks.at(-1)).toBe(4);
    expect(ranks.every((rank, i) => i === 0 || rank >= ranks[i - 1])).toBe(true);
  });

  it('keeps the same title until a greater one is earned, even if deeds are lost', () => {
    const wed = climbTitle(null, claim({ wed: 1 }), 0.6, nobody);
    expect(climbTitle(wed, claim({ wed: 0 }), 0.1, nobody)).toBe(wed);
    expect(climbTitle(wed, claim({ wed: 1, trees: 20 }), 0.1, nobody)).toBe(wed);
  });

  it('names the wonder that was seen', () => {
    expect(climbTitle(null, claim({ wonders: 1 }, 'dragon'), 0, nobody).title).toBe('Wyrm-Seen');
  });

  it('avoids a title somebody already holds', () => {
    expect(climbTitle(null, claim({ wonders: 1 }, 'dragon'), 0, new Set(['Wyrm-Seen'])).title).toBe('Who Met Its Eye');
  });

  it('gives a youngster a small title and a proper one on growing up', () => {
    const young = climbTitle(null, { child: true, deeds: idle, wonder: null }, 0, nobody);
    expect(young.rank).toBe(-1);
    expect(climbTitle(young, claim({}), 0, nobody).rank).toBe(0);
  });
});

describe('belief', () => {
  const plain = (text: string) => text;

  it('convinces somebody only once', () => {
    const belief = unconvinced();
    expect(faithLine(belief, plain)).toBe('Unconvinced');
    expect(see(belief, 'storm', 2)).toBe(true);
    expect(see(belief, 'dragon', 4)).toBe(false);
    expect(faithLine(belief, plain)).toBe('Saw the dragon, day 4');
  });

  it('keeps talking about the greatest wonder it saw', () => {
    const belief = unconvinced();
    see(belief, 'dragon', 4);
    see(belief, 'storm', 9);
    expect(belief).toMatchObject({ seen: 'dragon', day: 4 });
  });

  it('garbles a story the same way every time and credits the teller', () => {
    const belief = unconvinced();
    hear(belief, 'dragon', 'Hilda', 5);
    expect(faithLine(belief, plain)).toBe('Heard about the dragon from Hilda. Pictures a very large eel');
    expect(see(belief, 'titan', 6)).toBe(false);
  });
});
