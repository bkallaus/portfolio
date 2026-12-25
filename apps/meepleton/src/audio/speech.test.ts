import { describe, expect, it } from 'vitest';
import { seededRandom } from './random.ts';
import { MAX_BLIPS, timbreOf, utter } from './speech.ts';

describe('timbreOf', () => {
  it('gives a meeple the same voice for life', () => {
    expect(timbreOf(17)).toEqual(timbreOf(17));
  });

  it('gives a village of distinct voices within a small-throated range', () => {
    const pitches = Array.from({ length: 60 }, (_, voice) => timbreOf(voice).pitch);
    expect(new Set(pitches.map((pitch) => pitch.toFixed(1))).size).toBeGreaterThan(40);
    for (const pitch of pitches) {
      expect(pitch).toBeGreaterThanOrEqual(190);
      expect(pitch).toBeLessThanOrEqual(520);
    }
  });

  it('survives odd ids', () => {
    for (const voice of [-3, 1.5, Number.NaN, 1e12]) expect(Number.isFinite(timbreOf(voice).pitch)).toBe(true);
  });
});

describe('utter', () => {
  it('says one blip a word, up to a limit', () => {
    expect(utter(1, 4, seededRandom(1))).toHaveLength(4);
    expect(utter(1, 0, seededRandom(1))).toHaveLength(1);
    expect(utter(1, Number.NaN, seededRandom(1))).toHaveLength(1);
    expect(utter(1, 400, seededRandom(1))).toHaveLength(MAX_BLIPS);
  });

  it('speaks in order and drops gravely at the end', () => {
    const blips = utter(5, 8, seededRandom(6));
    for (const [i, blip] of blips.slice(1).entries()) expect(blip.at).toBeGreaterThan(blips[i].at);
    expect(blips[7].frequency).toBeLessThan(blips[0].frequency);
  });
});
