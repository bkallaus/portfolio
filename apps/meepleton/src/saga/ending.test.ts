import { describe, expect, it } from 'vitest';
import type { Stance } from '../clans/feud.ts';
import { circleSeats, createFinale, nextAge, outcomeOf } from './ending.ts';

const clan = (id: number, fallen = false) => ({ id, fallen });
const always = (stance: Stance) => () => stance;

describe('how a match ends', () => {
  it('goes on while rivals remain', () => {
    expect(outcomeOf([clan(0), clan(1), clan(2, true)], always('peace'))).toBe('playing');
    expect(outcomeOf([clan(0), clan(1)], null)).toBe('playing');
  });

  it('is won by the last clan standing', () => {
    expect(outcomeOf([clan(0, true), clan(1)], null)).toBe('victory');
  });

  it('is shared when everyone left is allied', () => {
    expect(outcomeOf([clan(0), clan(1), clan(2, true)], always('allied'))).toBe('union');
    expect(outcomeOf([clan(0), clan(1), clan(2)], (a, b) => (a.id + b.id === 3 ? 'wary' : 'allied'))).toBe('playing');
  });

  it('falls silent when nobody is left', () => {
    expect(outcomeOf([clan(0, true), clan(1, true)], null)).toBe('silence');
  });

  it('never ends an island that only ever had one clan', () => {
    expect(outcomeOf([clan(0)], null)).toBe('playing');
  });
});

describe('the last evening', () => {
  const until = (finale: ReturnType<typeof createFinale>, chapter: string, scene: { dayT: number; gathered: number; paused?: boolean }, limit = 400) => {
    let t = 0;
    while (finale.chapter !== chapter && t < limit) {
      finale.update(0.1, scene.paused ? 0 : 0.1, scene.dayT, scene.gathered);
      t += 0.1;
    }
    return t;
  };

  it('waits for dusk, gathers, celebrates for twenty seconds, then fades', () => {
    const finale = createFinale('victory', 160);
    until(finale, 'gathering', { dayT: 0.4, gathered: 0 }, 60);
    expect(finale.chapter).toBe('aftermath');
    until(finale, 'gathering', { dayT: 0.71, gathered: 0 });
    expect(finale.chapter).toBe('gathering');
    until(finale, 'feast', { dayT: 0.74, gathered: 0.9 });
    const feast = until(finale, 'fading', { dayT: 0.8, gathered: 1 });
    expect(feast).toBeGreaterThan(19);
    expect(feast).toBeLessThan(23);
    until(finale, 'over', { dayT: 0.9, gathered: 1 });
    expect(finale.dark).toBe(1);
  });

  it('starts the feast without the stragglers', () => {
    const finale = createFinale('victory', 160);
    until(finale, 'gathering', { dayT: 0.8, gathered: 0 });
    expect(until(finale, 'feast', { dayT: 0.8, gathered: 0.1 })).toBeLessThan(20);
  });

  it('holds everything while time is paused, even half way into the dark', () => {
    const finale = createFinale('victory', 160);
    until(finale, 'fading', { dayT: 0.8, gathered: 1 });
    for (let k = 0; k < 20; k++) finale.update(0.1, 0.1, 0.9, 1);
    const { dark } = finale;
    expect(dark).toBeGreaterThan(0);
    expect(dark).toBeLessThan(1);
    until(finale, 'over', { dayT: 0.9, gathered: 1, paused: true }, 60);
    expect(finale.dark).toBe(dark);
  });

  it('gives the empty island a long quiet look and no feast', () => {
    const finale = createFinale('silence', 160);
    const quiet = until(finale, 'fading', { dayT: 0.4, gathered: 0 });
    expect(quiet).toBeGreaterThan(18);
    expect(quiet).toBeLessThan(40);
  });
});

describe('the circle', () => {
  it('seats everybody apart, facing the same fire', () => {
    for (const people of [1, 5, 14, 36]) {
      const seats = circleSeats(people);
      expect(seats).toHaveLength(people);
      for (const [k, seat] of seats.entries()) {
        expect(Math.hypot(seat.x, seat.z)).toBeGreaterThan(1.1);
        expect(Math.hypot(seat.x, seat.z)).toBeLessThan(4.2);
        for (const other of seats.slice(k + 1)) expect(Math.hypot(seat.x - other.x, seat.z - other.z)).toBeGreaterThan(0.42);
      }
    }
  });
});

describe('a new age', () => {
  it('opens the same page on a fresh island of the same size', () => {
    const next = new URL(nextAge('https://example.com/meepleton/?seed=42&size=medium', 'Medium', 777));
    expect(next.pathname).toBe('/meepleton/');
    expect(next.searchParams.get('seed')).toBe('777');
    expect(next.searchParams.get('size')).toBe('medium');
  });

  it('remembers the size even when the address did not mention it', () => {
    expect(new URL(nextAge('https://example.com/meepleton/', 'Large', 5)).searchParams.get('size')).toBe('large');
  });
});
