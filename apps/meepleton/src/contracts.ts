import type { Undertaking } from './clans/creations.ts';
import type { Stance } from './clans/feud.ts';
import type { Building, Clan, Meeple, Point } from './realm.ts';
import type { Company } from './war/company.ts';

export type MiracleKind = 'storm' | 'bloom' | 'meteor' | 'champions' | 'titan' | 'dragon';

export type SfxName =
  | 'thunder'
  | 'bloom'
  | 'whistle'
  | 'impact'
  | 'arrive'
  | 'clash'
  | 'step'
  | 'rumble'
  | 'roar'
  | 'wing'
  | 'breath'
  | 'splash'
  | 'horn'
  | 'bones'
  | 'granted'
  | 'denied'
  | 'arm'
  | 'gate';

export type Mood = {
  season: number;
  night: number;
  rain: number;
  snow: number;
  festival: boolean;
  battle: boolean;
  omen: number;
  zoom: number;
};

export type Audio = {
  readonly on: boolean;
  toggle(force?: boolean): boolean;
  sfx(name: SfxName, power?: number): void;
  babble(voice: number, words: number): void;
  mood(mood: Mood): void;
};

export type Actor = {
  update(dt: number, raw: number, now: number): boolean;
  dispose(): void;
};

export type Stage = {
  sfx(name: SfxName, power?: number): void;
  smite(x: number, z: number, radius: number, how: MiracleKind, spare?: Clan | null): number;
  witness(kind: MiracleKind, x: number, z: number, radius: number): number;
};

export type Belief = { seen: MiracleKind | null; heard: MiracleKind | null; from: string; day: number };

export type Souls = {
  epithet(m: Meeple): string;
  nature(m: Meeple): string;
  thought(m: Meeple): string;
  belief(m: Meeple): Belief;
  speak(m: Meeple, text: string, seconds?: number): void;
  witness(kind: MiracleKind, x: number, z: number, radius: number): number;
  readonly believers: number;
  sim(dt: number): void;
  update(raw: number, now: number): void;
};

export type Combatant = Point & { hp: number; alive: boolean; clan: Clan | null };

export type GreatWorks = {
  readonly abroad: readonly Combatant[];
  of(clan: Clan): Undertaking;
  site(clan: Clan): (Point & { radius: number }) | null;
  harm(clan: Clan, share: number): void;
  ready(clan: Clan): boolean;
  unleash(clan: Clan, against: Clan): Actor | null;
  sim(dt: number): void;
  update(dt: number, raw: number, now: number): void;
};

export type Headline =
  | { kind: 'war'; by: Clan; on: Clan }
  | { kind: 'march'; by: Clan; on: Clan; size: number }
  | { kind: 'siege'; by: Clan; on: Clan }
  | { kind: 'razed'; building: Building; clan: Clan; by: Clan | null }
  | { kind: 'death'; meeple: Meeple; cause: string; by: string }
  | { kind: 'peace'; by: Clan; on: Clan; terms: string }
  | { kind: 'broke'; clan: Clan; on: Clan }
  | { kind: 'rising'; clan: Clan; stage: number; sight: string }
  | { kind: 'finished'; clan: Clan; name: string }
  | { kind: 'unleashed'; clan: Clan; against: Clan; name: string }
  | { kind: 'seized'; building: Building; by: Clan; from: Clan }
  | { kind: 'battle'; by: Clan; on: Clan }
  | { kind: 'clanfall'; clan: Clan; by: Clan | null };

export type Herald = (news: Headline, at?: Point & { half?: number }) => void;

export type War = {
  readonly fighting: boolean;
  readonly front: (Point & { heat: number }) | null;
  readonly campaigns: readonly Company[];
  danger(at: Point, clan: Clan): boolean;
  stance(a: Clan, b: Clan): Stance;
  strength(clan: Clan): number;
  foesNear(x: number, z: number, radius: number, of: Clan): Combatant[];
  smite(x: number, z: number, radius: number, how: MiracleKind, spare: Clan | null): number;
  sim(dt: number): void;
  update(dt: number, raw: number, now: number): void;
};

export type Saga = {
  herald: Herald;
  sim(dt: number): void;
  update(dt: number, raw: number, now: number): void;
};
