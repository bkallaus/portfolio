import { describe, expect, it } from 'vitest';
import { type Holding, type Kind, type Memory, nextSubject, type Subject } from './shots.ts';

const eye = { x: 0, z: 0 };
const subject = (key: string, kind: Kind, importance: number, x = 0): Subject => ({ key, kind, importance, half: 9, where: () => ({ x, z: 0 }) });
const memory = (seen: Record<string, number> = {}): Memory => ({ now: 300, lastSeen: (key) => seen[key] ?? null });
const holding = (of: Subject, held: number, lost = 0): Holding => ({ subject: of, held, lost });
const next = (now: Holding | null, subjects: Subject[], of = memory()) => nextSubject(now, subjects, of, eye)?.key ?? null;

const home = subject('home', 'town', 28, 2);
const away = subject('away', 'town', 28, 30);
const third = subject('third', 'town', 28, 40);
const march = subject('march', 'march', 68, 15);
const siege = subject('siege', 'siege', 80, 30);
const dragon = subject('dragon', 'wonder', 94, 10);

describe('knowing when to travel', () => {
  it('lives in one town for a good while, then visits the one it has not seen for longest', () => {
    expect(next(holding(home, 120), [home, away, third])).toBeNull();
    expect(next(holding(home, 131), [home, away, third], memory({ away: 200, third: 90 }))).toBe('third');
  });

  it('leaves a town for real news, once it has settled there', () => {
    expect(next(holding(home, 10), [home, away, march])).toBeNull();
    expect(next(holding(home, 26), [home, away, march])).toBe('march');
  });

  it('does not wait long for a dragon', () => {
    expect(next(holding(home, 4), [home, dragon])).toBeNull();
    expect(next(holding(home, 9), [home, dragon])).toBe('dragon');
    expect(next(holding(siege, 9), [siege, dragon])).toBe('dragon');
  });

  it('stays with a battle until it is over, then settles in the nearest town', () => {
    expect(next(holding(siege, 200), [home, away, siege, march])).toBeNull();
    expect(next(holding(siege, 200, 2), [home, away])).toBeNull();
    expect(nextSubject(holding(siege, 200, 5), [home, away], memory(), { x: 30, z: 0 })?.key).toBe('away');
  });

  it('does not hurry back to something it has just left', () => {
    expect(next(holding(home, 30), [home, march], memory({ march: 290 }))).toBeNull();
    expect(next(holding(home, 30), [home, march], memory({ march: 200 }))).toBe('march');
  });

  it('starts with the news, or the nearest town', () => {
    expect(next(null, [away, home])).toBe('home');
    expect(next(null, [away, home, siege])).toBe('siege');
  });

  it('stays put when there is nothing else in the world', () => {
    expect(next(holding(home, 900), [home])).toBeNull();
  });
});
