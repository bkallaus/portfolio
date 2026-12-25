import type { MiracleKind } from '../../contracts.ts';

export type OwnContext = 'rain' | 'snow' | 'night' | 'hungry' | 'homeless' | 'love' | 'parent' | 'elder' | 'raid' | 'awe' | 'work' | 'dream';

export type NatureVoice = {
  word: string;
  greetings: readonly string[];
  general: readonly string[];
  on: Record<OwnContext, readonly string[]>;
  beholds: Record<MiracleKind, readonly string[]>;
  wishes: Record<MiracleKind, readonly string[]>;
  thanks: readonly string[];
};
