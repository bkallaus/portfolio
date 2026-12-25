import { describe, expect, it } from 'vitest';
import type { View } from './dolly.ts';
import { bestOf, type Holding, type Kind, type Memory, nextSubject, type Subject } from './shots.ts';

const eye: View = { x: 0, z: 0, half: 6 };
const ACROSS = 40;

const subject = (key: string, kind: Kind, importance: number, over: Partial<Subject> = {}): Subject => ({
  key,
  kind,
  importance,
  clan: null,
  half: 5,
  where: () => ({ x: 0, z: 0 }),
  ...over,
});
const memory = (over: { now?: number; seen?: Record<string, number>; clans?: Record<number, number>; company?: number; recent?: Kind[] } = {}): Memory => ({
  now: over.now ?? 300,
  lastSeen: (key) => over.seen?.[key] ?? null,
  lastWith: (clan) => over.clans?.[clan] ?? null,
  company: over.company ?? null,
  recent: over.recent ?? [],
});
const holding = (of: Subject, held: number, lost = 0): Holding => ({ subject: of, held, lost });
const best = (subjects: Subject[], of = memory()) => bestOf(subjects, of, eye, ACROSS)?.key;
const next = (now: Holding | null, subjects: Subject[], of = memory()) => nextSubject(now, subjects, of, eye, ACROSS)?.key ?? null;

const fisher = subject('fisher', 'person', 38);
const siege = subject('siege', 'siege', 80, { climax: true });

describe('choosing what to look at', () => {
  it('prefers what matters, then what has not been seen', () => {
    expect(best([fisher, siege])).toBe('siege');
    const twin = subject('twin', 'person', 36);
    expect(best([fisher, twin])).toBe('fisher');
    expect(best([fisher, twin], memory({ seen: { fisher: 290 } }))).toBe('twin');
  });

  it('visits the clan that has been neglected', () => {
    const one = subject('one', 'town', 24, { clan: 0 });
    const two = subject('two', 'town', 22, { clan: 1 });
    expect(best([one, two], memory({ clans: { 0: 295, 1: 100 } }))).toBe('two');
  });

  it('always comes back to people', () => {
    const work = subject('site', 'work', 36);
    const person = subject('stroller', 'person', 24);
    expect(best([work, person], memory({ recent: ['person'] }))).toBe('site');
    expect(best([work, person], memory({ recent: ['person', 'town', 'hearth'] }))).toBe('stroller');
  });

  it('arrives by way of the island, then a town, then somebody who lives there', () => {
    const town = subject('town', 'town', 28, { clan: 0 });
    const local = subject('local', 'person', 30, { clan: 0 });
    const stranger = subject('stranger', 'person', 32, { clan: 1 });
    expect(best([town, local, stranger], memory({ recent: ['island'] }))).toBe('town');
    expect(best([local, stranger], memory({ recent: ['island', 'town'], clans: { 0: 300 }, company: 0 }))).toBe('local');
  });

  it('does not cross the island for something no better than what is near', () => {
    const far = subject('far', 'person', 40, { where: () => ({ x: 34, z: 20 }) });
    expect(best([fisher, far])).toBe('fisher');
  });

  it('does not show the same pastime twice running', () => {
    const angler = subject('angler', 'person', 40, { theme: 'fish' });
    const dancer = subject('dancer', 'person', 34, { theme: 'dance' });
    expect(best([angler, dancer], memory({ seen: { fish: 280 } }))).toBe('dancer');
    expect(best([angler, dancer], memory({ seen: { fish: 20 } }))).toBe('angler');
  });

  it('ignores a subject that is no longer there', () => {
    expect(best([subject('ghost', 'siege', 99, { where: () => null }), fisher])).toBe('fisher');
  });
});

describe('knowing when to cut', () => {
  const other = subject('other', 'person', 42);
  const duel = subject('duel', 'duel', 86, { climax: true });

  it('leaves a calm shot alone until it has had its time', () => {
    expect(next(holding(fisher, 6), [fisher, other])).toBeNull();
    expect(next(holding(fisher, 12), [fisher, other])).toBeNull();
    expect(next(holding(fisher, 37), [fisher, other])).toBe('other');
  });

  it('goes to real news, but not the moment it arrives', () => {
    expect(next(holding(fisher, 1), [fisher, siege])).toBeNull();
    expect(next(holding(fisher, 10), [fisher, siege])).toBe('siege');
  });

  it('never leaves a climax for anything calm', () => {
    const march = subject('march', 'march', 90);
    expect(next(holding(siege, 300), [siege, fisher, march])).toBeNull();
  });

  it('leaves a climax only for a greater one, and only once it has been seen', () => {
    expect(next(holding(siege, 5), [siege, duel])).toBeNull();
    expect(next(holding(siege, 21), [siege, duel])).toBe('duel');
  });

  it('comes back from the duel to the battle around it', () => {
    expect(next(holding(duel, 8), [siege, duel])).toBeNull();
    expect(next(holding(duel, 21), [siege, duel])).toBe('siege');
  });

  it('returns to a battle still burning, however long everybody else has been neglected', () => {
    const local = subject('local', 'person', 50, { clan: 1 });
    const tired = memory({ seen: { siege: 297 }, recent: ['siege', 'duel', 'siege', 'duel'] });
    expect(next(holding(duel, 6, 4), [siege, local], tired)).toBe('siege');
    expect(next(null, [siege, local], tired)).toBe('siege');
  });

  it('leaves a long march for somebody at home, then goes back to it', () => {
    const march = subject('march', 'march', 68);
    expect(next(holding(march, 35), [march, fisher], memory({ seen: { march: 300 } }))).toBe('fisher');
    expect(next(holding(fisher, 11), [march, fisher], memory({ seen: { march: 270 } }))).toBe('march');
  });

  it('lingers where somebody was, then moves on', () => {
    expect(next(holding(fisher, 12, 1), [other])).toBeNull();
    expect(next(holding(fisher, 12, 3), [other])).toBe('other');
  });

  it('stays put when there is nothing else in the world', () => {
    expect(next(holding(fisher, 500), [fisher])).toBeNull();
  });
});
