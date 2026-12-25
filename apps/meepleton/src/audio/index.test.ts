import { describe, expect, it, vi } from 'vitest';
import type { Mood } from '../contracts.ts';
import { createAudio } from './index.ts';

const mood: Mood = { season: 0, night: 0, rain: 0, snow: 0, festival: false, battle: false, omen: 0, zoom: 10 };

describe('createAudio without WebAudio', () => {
  it('stays off and swallows every call', () => {
    const audio = createAudio();
    expect(audio.on).toBe(false);
    expect(audio.toggle()).toBe(false);
    expect(audio.toggle(true)).toBe(false);
    expect(audio.toggle(false)).toBe(false);
    expect(() => {
      audio.sfx('thunder', 2);
      audio.babble(3, 5);
      audio.mood(mood);
    }).not.toThrow();
    expect(audio.on).toBe(false);
  });

  it('does not ask for a context until it is turned on', () => {
    const makeContext = vi.fn(() => {
      throw new Error('no sound card');
    });
    const audio = createAudio(makeContext);
    audio.mood(mood);
    audio.sfx('arm');
    audio.toggle(false);
    expect(makeContext).not.toHaveBeenCalled();
    expect(audio.toggle(true)).toBe(false);
    expect(makeContext).toHaveBeenCalledOnce();
  });
});
