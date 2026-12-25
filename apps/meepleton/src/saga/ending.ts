import type { Stance } from '../clans/feud.ts';
import type { Point } from '../realm.ts';

export type Outcome = 'playing' | 'victory' | 'union' | 'silence';
export type Chapter = 'aftermath' | 'gathering' | 'feast' | 'fading' | 'over';

type Side = { readonly id: number; readonly fallen: boolean };

const DUSK = 0.7;
const DAYBREAK = 0.28;
const BREATH = 15;
const STRAGGLERS = 14;
const MOST = 0.75;
const FEAST = 20;
const SILENCE = 26;
const FADE = 5;
const INNER = 1.55;
const RING_GAP = 0.72;
const ELBOW = 0.66;

export function outcomeOf<T extends Side>(clans: readonly T[], stance: ((a: T, b: T) => Stance) | null): Outcome {
  if (clans.length < 2) return 'playing';
  const standing = clans.filter((clan) => !clan.fallen);
  if (standing.length === 0) return 'silence';
  if (standing.length === 1) return 'victory';
  const united = stance && standing.every((a, k) => standing.slice(k + 1).every((b) => stance(a, b) === 'allied'));
  return united ? 'union' : 'playing';
}

export function createFinale(outcome: Outcome, day: number) {
  let chapter: Chapter = 'aftermath';
  let since = 0;
  let waited = 0;
  const turn = (next: Chapter) => {
    chapter = next;
    since = 0;
  };
  return {
    get chapter() {
      return chapter;
    },
    get dark() {
      return chapter === 'over' ? 1 : chapter === 'fading' ? Math.min(1, since / FADE) : 0;
    },
    update(raw: number, dt: number, dayT: number, gathered: number) {
      if (dt <= 0) return;
      since += raw;
      waited += dt;
      const daylight = dayT >= DAYBREAK && dayT < DUSK;
      if (chapter === 'aftermath') {
        if (outcome === 'silence') {
          if (since >= SILENCE) turn('fading');
        } else if (since >= BREATH && (!daylight || waited >= day)) turn('gathering');
      } else if (chapter === 'gathering') {
        if (gathered >= MOST || since >= STRAGGLERS) turn('feast');
      } else if (chapter === 'feast') {
        if (since >= FEAST) turn('fading');
      } else if (chapter === 'fading' && since >= FADE) turn('over');
    },
  };
}

export type Finale = ReturnType<typeof createFinale>;

export function circleSeats(people: number): Point[] {
  const seats: Point[] = [];
  for (let ring = 0; seats.length < people; ring++) {
    const radius = INNER + ring * RING_GAP;
    const room = Math.floor((Math.PI * 2 * radius) / ELBOW);
    const taken = Math.min(room, people - seats.length);
    for (let k = 0; k < taken; k++) {
      const angle = (k / taken) * Math.PI * 2 + ring * 0.5 + 0.35;
      seats.push({ x: Math.cos(angle) * radius, z: Math.sin(angle) * radius });
    }
  }
  return seats;
}

export function nextAge(href: string, size: string, seed: number): string {
  const next = new URL(href);
  next.searchParams.set('seed', String(seed));
  next.searchParams.set('size', size.toLowerCase());
  return next.href;
}
