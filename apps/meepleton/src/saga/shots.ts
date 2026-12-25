import type { Point } from '../realm.ts';
import type { View } from './dolly.ts';

export type Kind = 'island' | 'town' | 'hearth' | 'person' | 'work' | 'muster' | 'march' | 'siege' | 'duel' | 'collapse' | 'grave' | 'wonder' | 'fall' | 'peace' | 'guest' | 'feast';

export type Subject = {
  key: string;
  kind: Kind;
  clan: number | null;
  importance: number;
  half: number;
  theme?: string;
  climax?: boolean;
  where(): Point | null;
};

export type Manner = { least: number; most: number; rest: number; drift: number; linger: number };

export const MANNERS: Record<Kind, Manner> = {
  island: { least: 8, most: 13, rest: 100, drift: 0.94, linger: 0 },
  town: { least: 10, most: 17, rest: 70, drift: 0.9, linger: 0 },
  hearth: { least: 10, most: 18, rest: 90, drift: 0.88, linger: 0 },
  person: { least: 10, most: 21, rest: 150, drift: 0.88, linger: 2.4 },
  work: { least: 8, most: 14, rest: 90, drift: 0.92, linger: 1.5 },
  muster: { least: 6, most: 13, rest: 60, drift: 1.12, linger: 1 },
  march: { least: 9, most: 24, rest: 22, drift: 1.1, linger: 2 },
  siege: { least: 11, most: 40, rest: 14, drift: 0.86, linger: 3.5 },
  duel: { least: 4, most: 11, rest: 40, drift: 0.88, linger: 3.2 },
  collapse: { least: 7, most: 12, rest: 60, drift: 1.45, linger: 2 },
  grave: { least: 8, most: 12, rest: 400, drift: 0.86, linger: 0 },
  wonder: { least: 8, most: 16, rest: 60, drift: 1.15, linger: 2 },
  fall: { least: 10, most: 15, rest: 400, drift: 1.4, linger: 2 },
  peace: { least: 8, most: 14, rest: 120, drift: 0.9, linger: 1 },
  guest: { least: 5, most: 60, rest: 5, drift: 1, linger: 1.5 },
  feast: { least: 20, most: 9999, rest: 0, drift: 1, linger: 0 },
};

export const NEWS = 58;
const THEME_REST = 60;
const STILL_NEWS = 0.6;
const WIDE_KINDS = new Set<Kind>(['island', 'town']);
const REPEATABLE = new Set<Kind>(['siege', 'guest']);

export type Memory = {
  readonly now: number;
  lastSeen(key: string): number | null;
  lastWith(clan: number): number | null;
  readonly company: number | null;
  readonly recent: readonly Kind[];
};

export type Holding = { subject: Subject; held: number; lost: number };

function novelty(subject: Subject, memory: Memory): number {
  const seen = memory.lastSeen(subject.key);
  const alike = subject.theme ? memory.lastSeen(subject.theme) : null;
  const fresh = alike === null ? 1 : 1 - 0.45 * Math.exp((alike - memory.now) / THEME_REST);
  if (seen === null) return 1.2 * fresh;
  return fresh * (0.1 + 0.9 * (1 - Math.exp((-2 * (memory.now - seen)) / Math.max(1, MANNERS[subject.kind].rest))));
}

function neglect(clan: number | null, memory: Memory): number {
  if (clan === null) return 1;
  const seen = memory.lastWith(clan);
  return seen === null ? 1.9 : 1 + 0.9 * Math.min(1, (memory.now - seen) / 90);
}

function rhythm(kind: Kind, recent: readonly Kind[]): number {
  const last = recent[recent.length - 1];
  if (kind === 'person') {
    const away = recent.length - 1 - recent.lastIndexOf('person');
    return [0.8, 1.25][away] ?? 1.7;
  }
  if (kind === 'town' && last === 'island') return 2.4;
  if (WIDE_KINDS.has(kind) && WIDE_KINDS.has(last)) return 0.6;
  if (kind === 'duel' && last === 'duel') return 0.45;
  return kind === last && !REPEATABLE.has(kind) ? 0.65 : 1;
}

const closerLook = (subject: Subject, memory: Memory) =>
  subject.kind === 'person' && subject.clan === memory.company && memory.recent[memory.recent.length - 1] === 'town' ? 2.4 : 1;

export function appeal(subject: Subject, memory: Memory, eye: View, across: number): number {
  const at = subject.where();
  if (!at) return 0;
  const near = subject.importance >= NEWS ? 1 : 1 - 0.35 * Math.min(1, Math.hypot(at.x - eye.x, at.z - eye.z) / across);
  return subject.importance * novelty(subject, memory) * neglect(subject.clan, memory) * rhythm(subject.kind, memory.recent) * closerLook(subject, memory) * near;
}

export function bestOf(subjects: readonly Subject[], memory: Memory, eye: View, across: number): Subject | null {
  let best: Subject | null = null;
  let most = 0;
  for (const subject of subjects) {
    const worth = appeal(subject, memory, eye, across);
    if (worth <= most) continue;
    best = subject;
    most = worth;
  }
  return best;
}

export function nextSubject(holding: Holding | null, subjects: readonly Subject[], memory: Memory, eye: View, across: number): Subject | null {
  const choose = (from: readonly Subject[]) => bestOf(from, memory, eye, across);
  const chooseFresh = (from: readonly Subject[]) => {
    const matters = choose(from.filter((subject) => subject.climax)) ?? choose(from.filter((subject) => subject.importance >= NEWS));
    return matters && (matters.climax || appeal(matters, memory, eye, across) >= NEWS * STILL_NEWS) ? matters : choose(from);
  };
  if (!holding) return chooseFresh(subjects);
  const { subject: current, held, lost } = holding;
  const { least, most, linger } = MANNERS[current.kind];
  const others = subjects.filter((subject) => subject.key !== current.key);
  if (lost > 0) return lost > linger ? chooseFresh(others) : null;

  if (current.climax) {
    if (held < least) return null;
    return choose(others.filter((subject) => subject.climax && (held >= most || subject.importance > current.importance)));
  }
  if (held >= Math.min(least, 4)) {
    const news = choose(others.filter((subject) => subject.importance >= NEWS && subject.importance > current.importance * 1.3));
    if (news && appeal(news, memory, eye, across) >= NEWS * STILL_NEWS) return news;
  }
  if (held < least) return null;
  if (held >= most) return chooseFresh(others);
  const rival = choose(others);
  const patience = 3 - (2 * (held - least)) / (most - least);
  return rival && appeal(rival, memory, eye, across) > current.importance * patience ? rival : null;
}
