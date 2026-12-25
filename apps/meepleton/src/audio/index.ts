import type { Audio, Mood } from '../contracts.ts';
import { type Ambience, createAmbience } from './ambience.ts';
import { type Chatter, createChatter } from './chatter.ts';
import { createDesk, type Desk, FADE_OUT_MILLISECONDS } from './desk.ts';
import { createEffects, type Effects } from './effects.ts';
import { createInstruments } from './instruments.ts';
import { createOrchestra, type Orchestra } from './orchestra.ts';
import type { Random } from './random.ts';

export type MakeContext = () => AudioContext;

type Studio = {
  ctx: AudioContext;
  desk: Desk;
  orchestra: Orchestra;
  ambience: Ambience;
  effects: Effects;
  chatter: Chatter;
};

function attempt(makeContext: MakeContext): AudioContext | null {
  try {
    return makeContext();
  } catch {
    return null;
  }
}

function openStudio(makeContext: MakeContext, random: Random): Studio | null {
  const ctx = attempt(makeContext);
  if (!ctx) return null;
  const desk = createDesk(ctx, random);
  const instruments = createInstruments(ctx, random);
  return {
    ctx,
    desk,
    orchestra: createOrchestra(ctx, desk, instruments, random),
    ambience: createAmbience(ctx, desk, random),
    effects: createEffects(ctx, desk, instruments, random),
    chatter: createChatter(ctx, desk, random),
  };
}

export function createAudio(makeContext: MakeContext = () => new AudioContext(), random: Random = Math.random): Audio {
  let studio: Studio | null = null;
  let on = false;
  let suspending: ReturnType<typeof setTimeout> | undefined;

  const isAudible = () => on && !document.hidden;

  const settle = (): void => {
    if (!studio) return;
    const { ctx, desk } = studio;
    clearTimeout(suspending);
    desk.fade(isAudible());
    if (isAudible()) ctx.resume().catch(() => {});
    else suspending = setTimeout(() => ctx.suspend().catch(() => {}), FADE_OUT_MILLISECONDS);
  };

  return {
    get on() {
      return on;
    },
    toggle(force = !on) {
      if (force && !studio) {
        studio = openStudio(makeContext, random);
        if (studio) document.addEventListener('visibilitychange', settle);
      }
      on = force && studio !== null;
      settle();
      return on;
    },
    sfx(name, power = 1) {
      if (isAudible()) studio?.effects.sfx(name, power);
    },
    babble(voice, words) {
      if (isAudible()) studio?.chatter.babble(voice, words);
    },
    mood(mood: Mood) {
      if (!isAudible() || !studio) return;
      studio.ambience.follow(mood);
      studio.orchestra.play(mood);
    },
  };
}
