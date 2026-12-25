import { describe, expect, it } from 'vitest';
import { chordLadder, degreeToMidi, leadVoices, major, midiToHz, scaleUnder, SEASONS, seasonIndex, TONIC } from './harmony.ts';

describe('midiToHz', () => {
  it('tunes A4 to 440', () => {
    expect(midiToHz(69)).toBe(440);
    expect(midiToHz(57)).toBeCloseTo(220);
  });
});

describe('season material', () => {
  it('gives every season two eight-bar progressions that come home to the tonic', () => {
    for (const { verse, refrain } of SEASONS) {
      expect(verse).toHaveLength(8);
      expect(refrain).toHaveLength(8);
      expect(refrain[0].root).toBe(0);
      expect(refrain[7].root).toBe(0);
    }
  });

  it('is hopeful in spring and minor for the rest of the year', () => {
    expect(SEASONS.map(({ refrain }) => refrain[0].tones.includes(4))).toEqual([true, false, false, false]);
  });

  it('accepts fractional and out of range seasons', () => {
    expect([0, 1.9, 3, 4, -1, Number.NaN].map(seasonIndex)).toEqual([0, 1, 3, 0, 3, 0]);
  });
});

describe('scaleUnder', () => {
  it('raises the seventh under a dominant chord and keeps seven degrees', () => {
    const winter = SEASONS[3].mode;
    expect(winter).toContain(10);
    expect(scaleUnder(winter, major(7))).toEqual([0, 2, 3, 5, 7, 8, 11]);
  });

  it('leaves the mode alone under a diatonic chord', () => {
    for (const { mode, refrain } of SEASONS) expect(scaleUnder(mode, refrain[0])).toEqual([...mode]);
  });
});

describe('degreeToMidi', () => {
  it('wraps octaves in both directions', () => {
    const { mode } = SEASONS[1];
    expect(degreeToMidi(mode, 0, TONIC)).toBe(TONIC);
    expect(degreeToMidi(mode, 7, TONIC)).toBe(TONIC + 12);
    expect(degreeToMidi(mode, -7, TONIC)).toBe(TONIC - 12);
    expect(degreeToMidi(mode, -1, TONIC)).toBe(TONIC - 2);
  });
});

describe('voicing', () => {
  it('climbs chord tones in order', () => {
    expect(chordLadder(major(0), 50, 5)).toEqual([50, 54, 57, 62, 66]);
  });

  it('moves the choir by small steps between chords', () => {
    for (const { verse, refrain } of SEASONS) {
      let voices = leadVoices(verse[0], []);
      for (const chord of [...verse, ...refrain]) {
        const next = leadVoices(chord, voices);
        expect(next).toHaveLength(4);
        for (const [i, midi] of next.entries()) expect(Math.abs(midi - voices[i])).toBeLessThanOrEqual(5);
        voices = next;
      }
    }
  });
});
