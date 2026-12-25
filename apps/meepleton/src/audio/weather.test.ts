import { describe, expect, it } from 'vitest';
import type { Mood } from '../contracts.ts';
import { closeness, listenTo } from './weather.ts';

const calm: Mood = { season: 1, night: 0, rain: 0, snow: 0, festival: false, battle: false, omen: 0, zoom: 10 };

describe('listenTo', () => {
  it('blows harder the higher the god is looking from', () => {
    expect(listenTo({ ...calm, zoom: 25 }).wind).toBeGreaterThan(listenTo({ ...calm, zoom: 3 }).wind * 2);
  });

  it('keeps crickets for warm dry nights', () => {
    expect(listenTo({ ...calm, night: 1 }).crickets).toBeGreaterThan(0);
    expect(listenTo(calm).crickets).toBe(0);
    expect(listenTo({ ...calm, night: 1, season: 3 }).crickets).toBe(0);
    expect(listenTo({ ...calm, night: 1, rain: 1 }).crickets).toBe(0);
  });

  it('muffles the world and stills the wind in snow', () => {
    const snowy = listenTo({ ...calm, snow: 1 });
    expect(snowy.airCutoff).toBeLessThan(listenTo(calm).airCutoff / 2);
    expect(snowy.wind).toBeLessThan(listenTo(calm).wind);
  });

  it('follows the rain', () => {
    expect(listenTo(calm).rain).toBe(0);
    expect(listenTo({ ...calm, rain: 1 }).rain).toBeGreaterThan(listenTo({ ...calm, rain: 0.3 }).rain);
  });
});

describe('closeness', () => {
  it('runs from one up close to zero far away and clamps', () => {
    expect([0, 3, 25, 80].map(closeness)).toEqual([1, 1, 0, 0]);
  });
});
