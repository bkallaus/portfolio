import type { Point } from '../realm.ts';

export type Kind = 'island' | 'town' | 'march' | 'siege' | 'collapse' | 'wonder' | 'fall' | 'guest' | 'feast';

export type Subject = { key: string; kind: Kind; importance: number; half: number; where(): Point | null };

export type Memory = { readonly now: number; lastSeen(key: string): number | null };

export type Holding = { subject: Subject; held: number; lost: number };

const STAYS: Record<Kind, { least: number; most: number }> = {
  island: { least: 12, most: 22 },
  town: { least: 25, most: 130 },
  march: { least: 30, most: 80 },
  siege: { least: 40, most: 300 },
  collapse: { least: 20, most: 35 },
  wonder: { least: 25, most: 45 },
  fall: { least: 18, most: 30 },
  guest: { least: 12, most: 60 },
  feast: { least: 20, most: Number.POSITIVE_INFINITY },
};

const URGENT = 88;
const GLIMPSE = 8;
const LINGER = 4;
const AGAIN = 45;
const GREATER = 1.1;

const calm = (subject: Subject) => subject.kind === 'town' || subject.kind === 'island';

function greatest(subjects: readonly Subject[], memory: Memory): Subject | null {
  let best: Subject | null = null;
  for (const subject of subjects) {
    const seen = memory.lastSeen(subject.key);
    if (calm(subject) || (seen !== null && memory.now - seen < AGAIN) || !subject.where()) continue;
    if (!best || subject.importance > best.importance) best = subject;
  }
  return best;
}

function nearestTown(subjects: readonly Subject[], eye: Point): Subject | null {
  let best: Subject | null = null;
  let least = Number.POSITIVE_INFINITY;
  for (const subject of subjects) {
    const at = subject.kind === 'town' ? subject.where() : null;
    const away = at ? Math.hypot(at.x - eye.x, at.z - eye.z) : least;
    if (away >= least) continue;
    least = away;
    best = subject;
  }
  return best;
}

function longestUnseen(subjects: readonly Subject[], memory: Memory): Subject | null {
  const age = (subject: Subject) => memory.lastSeen(subject.key) ?? Number.NEGATIVE_INFINITY;
  const towns = subjects.filter((subject) => subject.kind === 'town' && subject.where());
  return towns.reduce<Subject | null>((best, town) => (best && age(best) <= age(town) ? best : town), null);
}

export function nextSubject(holding: Holding | null, subjects: readonly Subject[], memory: Memory, eye: Point): Subject | null {
  if (!holding) return greatest(subjects, memory) ?? nearestTown(subjects, eye);
  const { subject: current, held, lost } = holding;
  const { least, most } = STAYS[current.kind];
  const others = subjects.filter((subject) => subject.key !== current.key);
  const news = greatest(others, memory);
  if (lost > 0) return lost > LINGER ? (news ?? nearestTown(others, eye)) : null;
  const pressing = news && news.importance >= URGENT && news.importance > current.importance * GREATER;
  if (held < (pressing ? GLIMPSE : least)) return null;
  if (news && (calm(current) || news.importance > current.importance * GREATER)) return news;
  if (held < most) return null;
  return news ?? (calm(current) ? longestUnseen(others, memory) : nearestTown(others, eye));
}
