import type { Meeple, Point } from './realm.ts';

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
  smite(x: number, z: number, radius: number, how: MiracleKind): number;
  witness(kind: MiracleKind, x: number, z: number, radius: number): number;
};

export type Raider = Point & { hp: number; alive: boolean };

export type Battle = {
  readonly active: boolean;
  readonly raiders: readonly Raider[];
  raid(size?: number): boolean;
  sim(dt: number): void;
  update(dt: number, raw: number, now: number): void;
  smite(x: number, z: number, radius: number, how: MiracleKind): number;
  hit(raider: Raider, damage: number): boolean;
};

export type Belief = { seen: MiracleKind | null; heard: MiracleKind | null; from: string; day: number };

export type Souls = {
  epithet(m: Meeple): string;
  nature(m: Meeple): string;
  thought(m: Meeple): string;
  belief(m: Meeple): Belief;
  speak(m: Meeple, text: string, seconds?: number): void;
  witness(kind: MiracleKind, x: number, z: number, radius: number): number;
  wish(kind: MiracleKind, m: Meeple): string;
  thanks(kind: MiracleKind, m: Meeple): string;
  readonly believers: number;
  sim(dt: number): void;
  update(raw: number, now: number): void;
};
