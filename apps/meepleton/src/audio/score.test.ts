import { describe, expect, it } from 'vitest';
import type { Mood } from '../contracts.ts';
import { seededRandom } from './random.ts';
import { type Bar, chooseScene, createComposer } from './score.ts';

const calm: Mood = { season: 1, night: 0, rain: 0, snow: 0, festival: false, battle: false, omen: 0, zoom: 10 };

const compose = (count: number, mood: Partial<Mood> = {}, composer = createComposer(seededRandom(1))): Bar[] =>
  Array.from({ length: count }, () => composer.next({ ...calm, ...mood }));

const instrumentsIn = (bars: Bar[]) => new Set(bars.flatMap(({ notes }) => notes.map(({ instrument }) => instrument)));

describe('chooseScene', () => {
  it('ranks battle over omen over festival over night', () => {
    const everything = { ...calm, night: 1, festival: true, omen: 1, battle: true };
    expect(chooseScene(everything, 'day')).toBe('battle');
    expect(chooseScene({ ...everything, battle: false }, 'day')).toBe('omen');
    expect(chooseScene({ ...everything, battle: false, omen: 0 }, 'day')).toBe('festival');
    expect(chooseScene({ ...calm, night: 1 }, 'day')).toBe('night');
    expect(chooseScene(calm, 'battle')).toBe('day');
  });

  it('does not flicker at dusk', () => {
    expect(chooseScene({ ...calm, night: 0.5 }, 'day')).toBe('day');
    expect(chooseScene({ ...calm, night: 0.5 }, 'night')).toBe('night');
  });
});

describe('composer', () => {
  it('writes only playable notes in every scene and season', () => {
    const scenes: Partial<Mood>[] = [
      {},
      { night: 1 },
      { festival: true },
      { battle: true },
      { omen: 1 },
      { battle: true, omen: 1 },
    ];
    const notes = [0, 1, 2, 3].flatMap((season) =>
      scenes.flatMap((scene) => {
        const bars = compose(48, { season, ...scene });
        expect(bars.every(({ seconds }) => seconds > 0.8 && seconds < 4)).toBe(true);
        return bars.flatMap((bar) => bar.notes);
      })
    );
    const unplayable = notes.filter(
      ({ at, midi, length, velocity }) =>
        !(at >= 0 && at < 6 && length > 0 && velocity > 0 && velocity <= 1 && midi >= 24 && midi <= 98)
    );
    expect(unplayable).toEqual([]);
  });

  it('brings the horn motif back during the day', () => {
    const hornBars = compose(48).map(({ notes }) => notes.some(({ instrument }) => instrument === 'horn'));
    expect(hornBars.slice(0, 8)).not.toContain(true);
    expect(hornBars.slice(8, 16)).toContain(true);
    expect(hornBars.slice(32, 40)).toContain(true);
  });

  it('is slower and sparser at night, with bells', () => {
    const day = compose(16);
    const night = compose(16, { night: 1 });
    const density = (bars: Bar[]) => bars.reduce((sum, { notes }) => sum + notes.length, 0);
    expect(night[0].seconds).toBeGreaterThan(day[0].seconds);
    expect(density(night)).toBeLessThan(density(day));
    expect(instrumentsIn(night)).toContain('bell');
  });

  it('dances faster to a frame drum at a festival', () => {
    expect(compose(1, { festival: true })[0].seconds).toBeLessThan(compose(1)[0].seconds);
    expect(instrumentsIn(compose(4, { festival: true }))).toContain('frameDrum');
  });

  it('goes to war on the very next bar and comes home on the horn refrain', () => {
    const composer = createComposer(seededRandom(2));
    compose(3, {}, composer);
    const [war] = compose(1, { battle: true }, composer);
    expect(war.scene).toBe('battle');
    expect(instrumentsIn([war])).toContain('warDrum');
    const [aftermath, ...peace] = compose(4, {}, composer);
    expect(aftermath.scene).toBe('day');
    expect(instrumentsIn(peace)).toContain('horn');
    expect(instrumentsIn(peace)).not.toContain('warDrum');
  });

  it('lets a low cluster swell under an omen, louder as the dragon nears', () => {
    const loudest = (omen: number) =>
      Math.max(
        ...compose(4, { omen })
          .flatMap(({ notes }) => notes)
          .filter(({ instrument }) => instrument === 'cluster')
          .map(({ velocity }) => velocity)
      );
    expect(loudest(1)).toBeGreaterThan(loudest(0.4));
  });

  it('waits for a four-bar boundary before changing season', () => {
    const composer = createComposer(seededRandom(3));
    const [summer] = compose(1, {}, composer);
    const bars = compose(4, { season: 3 }, composer);
    expect(bars.slice(0, 3).every(({ seconds }) => seconds === summer.seconds)).toBe(true);
    expect(bars[3].seconds).toBeGreaterThan(summer.seconds);
  });
});
