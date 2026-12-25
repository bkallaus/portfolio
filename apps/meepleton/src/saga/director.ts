import type { Point } from '../realm.ts';
import { createDolly, type View } from './dolly.ts';
import { type Holding, type Kind, MANNERS, type Memory, NEWS, nextSubject, type Subject } from './shots.ts';

export type Rig = {
  across: number;
  widest: number;
  eye(): View;
  free(): boolean;
  running(): boolean;
  pace(): number;
  film(view: View): void;
};

export type Guest = { half: number; seconds: number; where(): Point | null };

type Visit = { subject: Subject; until: number };

const GLANCE = 0.4;
const REMEMBERED = 8;
const FIRST_DESCENT = 7;
const GENTLE_RETURN = 4.5;
const GUEST_WEIGHT = 88;
const EN_ROUTE = 0.4;
const LEAP = 0.4;

export function createDirector(rig: Rig) {
  const dolly = createDolly(rig.widest);
  const seen = new Map<string, number>();
  const company = new Map<number, number>();
  const recent: Kind[] = [];
  let now = 0;
  let holding: Holding | null = null;
  let place: Point = { x: 0, z: 0 };
  let glance = 0;
  let guest: Visit | null = null;
  let insisted: Subject | null = null;
  let guests = 0;
  let returning = false;
  let latest: number | null = null;

  const memory: Memory = {
    get now() {
      return now;
    },
    get company() {
      return latest;
    },
    lastSeen: (key) => seen.get(key) ?? null,
    lastWith: (clan) => company.get(clan) ?? null,
    recent,
  };

  const leave = () => {
    if (holding) {
      seen.set(holding.subject.key, now);
      if (holding.subject.theme) seen.set(holding.subject.theme, now);
    }
    holding = null;
  };

  const cutTo = (subject: Subject) => {
    const at = subject.where();
    if (!at) return;
    leave();
    const atLeast = !recent.length ? FIRST_DESCENT : returning ? GENTLE_RETURN : 0;
    returning = false;
    recent.push(subject.kind);
    if (recent.length > REMEMBERED) recent.shift();
    holding = { subject, held: 0, lost: 0 };
    place = { x: at.x, z: at.z };
    seen.set(subject.key, now);
    dolly.depart(rig.eye(), { ...place, half: subject.half * rig.pace() }, subject.importance >= NEWS, atLeast);
  };

  const look = (scout: () => Subject[]) => {
    if (insisted) {
      if (holding?.subject !== insisted) cutTo(insisted);
      return;
    }
    if (guest && now > guest.until) guest = null;
    const subjects = guest ? [...scout(), guest.subject] : scout();
    if (holding) {
      const { subject } = holding;
      holding.subject = subjects.find((other) => other.key === subject.key) ?? { ...subject, climax: false, importance: subject.importance * 0.9 };
    }
    const opening = recent.length ? undefined : subjects.find((subject) => subject.kind === 'island');
    const next = opening ?? nextSubject(holding, subjects, memory, rig.eye(), rig.across);
    if (next) cutTo(next);
  };

  const frame = (raw: number): View | null => {
    if (!holding) return null;
    const { subject, held } = holding;
    const at = subject.where();
    if (at) {
      const leapt = Math.hypot(at.x - place.x, at.z - place.z) > subject.half * LEAP;
      place = { x: at.x, z: at.z };
      if (leapt) dolly.depart(rig.eye(), { ...place, half: subject.half * rig.pace() }, subject.importance >= NEWS);
    }
    if (rig.running()) {
      holding.held += raw * (dolly.arrived ? 1 : EN_ROUTE);
      holding.lost = at ? 0 : holding.lost + raw;
      if (subject.clan !== null) {
        company.set(subject.clan, now);
        latest = subject.clan;
      }
    }
    const { most, drift } = MANNERS[subject.kind];
    const share = Math.min(1, held / most);
    return { ...place, half: subject.half * rig.pace() * (1 + (drift - 1) * share * share * (3 - 2 * share)) };
  };

  return {
    get subject() {
      return holding?.subject ?? null;
    },
    get held() {
      return holding?.held ?? 0;
    },
    invite({ half, seconds, where }: Guest) {
      const until = now + seconds;
      const visit: Visit = {
        until,
        subject: {
          key: `guest:${++guests}`,
          kind: 'guest',
          clan: null,
          importance: GUEST_WEIGHT,
          half,
          climax: true,
          where: () => (guest === visit && now <= until ? where() : null),
        },
      };
      guest = visit;
    },
    dismiss() {
      guest = null;
    },
    insist(subject: Subject) {
      insisted = subject;
    },
    update(raw: number, scout: () => Subject[]) {
      if (rig.running()) now += raw;
      if (!rig.free()) {
        leave();
        returning = true;
        return;
      }
      glance -= raw;
      if (!holding || (glance <= 0 && rig.running())) {
        glance = GLANCE;
        look(scout);
      }
      const view = frame(raw);
      if (view) rig.film(dolly.step(raw, view));
    },
  };
}

export type Director = ReturnType<typeof createDirector>;
