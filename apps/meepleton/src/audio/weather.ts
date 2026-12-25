import type { Mood } from '../contracts.ts';
import { seasonIndex } from './harmony.ts';
import { clamp } from './random.ts';

export type Soundscape = {
  wind: number;
  windPitch: number;
  rain: number;
  crickets: number;
  airCutoff: number;
  scoreCutoff: number;
  chatter: number;
};

const NEAREST_ZOOM = 3;
const FARTHEST_ZOOM = 25;
const SEASON_WIND = [0.8, 0.7, 1.1, 1.25];
const SEASON_WARMTH = [0.6, 1, 0.35, 0];
const OPEN_AIR = 18000;

const unit = (value: number): number => clamp(value || 0, 0, 1);

export const closeness = (zoom: number): number =>
  1 - unit((zoom - NEAREST_ZOOM) / (FARTHEST_ZOOM - NEAREST_ZOOM));

export function listenTo(mood: Mood): Soundscape {
  const near = closeness(mood.zoom);
  const season = seasonIndex(mood.season);
  const [night, rain, snow, omen] = [mood.night, mood.rain, mood.snow, mood.omen].map(unit);
  return {
    wind: (0.18 + 0.82 * (1 - near) ** 1.2) * SEASON_WIND[season] * (1 - 0.55 * snow) * (1 + 0.4 * rain),
    windPitch: 260 + 340 * (1 - near) - 120 * snow,
    rain: rain * (0.55 + 0.45 * near),
    crickets: unit((night - 0.3) / 0.7) * SEASON_WARMTH[season] * (1 - unit(rain * 3)) * (1 - snow) * (0.25 + 0.75 * near),
    airCutoff: OPEN_AIR * (1 - 0.72 * snow),
    scoreCutoff: 900 + (OPEN_AIR - 900) * (1 - omen) ** 2,
    chatter: 0.3 + 0.7 * near,
  };
}
