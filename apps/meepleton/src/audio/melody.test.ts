import { describe, expect, it } from 'vitest';
import { SEASONS, TONIC } from './harmony.ts';
import { inventTale, MOTIF, type Phrase, sing, varyMotif } from './melody.ts';
import { seededRandom } from './random.ts';

const barLength = (bar: Phrase[number]) => bar.reduce((sum, step) => sum + step.length, 0);

describe('the motif', () => {
  it('fills eight bars of six eighths and ends at home', () => {
    expect(MOTIF).toHaveLength(8);
    for (const bar of MOTIF) expect(barLength(bar)).toBe(6);
    expect(MOTIF[7][0].degree).toBe(0);
  });

  it('keeps its contour in every season', () => {
    const contour = (season: number) => {
      const { mode, refrain } = SEASONS[season];
      const notes = MOTIF.flatMap((bar, i) => sing(bar, mode, refrain[i], TONIC)).map(({ midi }) => midi);
      return notes.slice(1).map((midi, i) => Math.sign(midi - notes[i]));
    };
    const spring = contour(0);
    for (const season of [1, 2, 3]) {
      const matching = contour(season).filter((direction, i) => direction === spring[i]).length;
      expect(matching / spring.length).toBeGreaterThan(0.9);
    }
  });
});

describe('variations', () => {
  it('keeps the bar length whatever happens to the notes', () => {
    for (const variation of ['stated', 'ornamented', 'inverted'] as const) {
      for (const bar of varyMotif(variation)) expect(barLength(bar)).toBeCloseTo(6);
    }
  });

  it('ornaments with more notes and fragments with fewer', () => {
    const count = (phrase: Phrase) => phrase.flat().length;
    expect(count(varyMotif('ornamented'))).toBeGreaterThan(count(MOTIF));
    expect(count(varyMotif('fragmented'))).toBeLessThan(count(MOTIF));
  });

  it('inverts the opening rise into a fall and still ends at home', () => {
    const inverted = varyMotif('inverted');
    expect(inverted[0].map(({ degree }) => degree)).toEqual([4, 2, 0]);
    expect(inverted[7][0].degree).toBe(0);
  });
});

describe('sing', () => {
  it('never leaves a strong beat a semitone from a chord tone', () => {
    for (const { mode, verse, refrain } of SEASONS) {
      for (const [phrase, chords] of [
        [MOTIF, refrain],
        [varyMotif('inverted'), verse],
      ] as const) {
        phrase.forEach((bar, i) => {
          for (const { at, midi } of sing(bar, mode, chords[i], TONIC)) {
            if (at % 3 !== 0) continue;
            const pitchClass = (midi - TONIC + 120) % 12;
            const { tones } = chords[i];
            const clashes = !tones.includes(pitchClass) && tones.some((tone) => [1, 11].includes((pitchClass - tone + 12) % 12));
            expect(clashes).toBe(false);
          }
        });
      }
    }
  });
});

describe('inventTale', () => {
  it('is repeatable for a seed, fills its bars and stays in a singable range', () => {
    const { verse, mode } = SEASONS[2];
    const tale = inventTale(verse, mode, seededRandom(4));
    expect(tale).toEqual(inventTale(verse, mode, seededRandom(4)));
    expect(tale).toHaveLength(8);
    for (const bar of tale) {
      expect(barLength(bar)).toBe(6);
      for (const { degree } of bar) {
        expect(degree).toBeGreaterThanOrEqual(-3);
        expect(degree).toBeLessThanOrEqual(9);
      }
    }
  });

  it('never leaps more than a fifth', () => {
    const { verse, mode } = SEASONS[0];
    const degrees = inventTale(verse, mode, seededRandom(9)).flat().map(({ degree }) => degree);
    const leaps = degrees.slice(1).filter((degree, i) => Math.abs(degree - degrees[i]) > 4);
    expect(leaps).toHaveLength(0);
  });
});
