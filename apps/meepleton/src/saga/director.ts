import type { Point } from '../realm.ts';
import { createDolly, type View } from './dolly.ts';
import { type Holding, type Kind, type Memory, nextSubject, type Subject } from './shots.ts';

export type Rig = {
  across: number;
  eye(): View;
  free(): boolean;
  running(): boolean;
  pace(): number;
  film(view: View): void;
  cut(view: View): void;
};

export type Guest = { half: number; seconds: number; where(): Point | null };

type Visit = { subject: Subject; until: number };

const GLANCE = 0.4;
const REMEMBERED = 8;
const GUEST_WEIGHT = 88;
const EN_ROUTE = 0.4;
const NEARBY = 0.9;
const ZOOMED = 1.5;
const LOOSE = 0.62;
const GONE = 1.3;
const LEAD = 0.5;
const SETTLED = 10;

export function createDirector(rig: Rig) {
  const dolly = createDolly();
  const seen = new Map<string, number>();
  const company = new Map<number, number>();
  const recent: Kind[] = [];
  let now = 0;
  let holding: Holding | null = null;
  let framed: View = { x: 0, z: 0, half: 10 };
  let glance = 0;
  let rested = 0;
  let guest: Visit | null = null;
  let insisted: Subject | null = null;
  let guests = 0;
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

  const within = (view: View) => {
    const eye = rig.eye();
    const away = Math.hypot(view.x - eye.x, view.z - eye.z) / Math.min(view.half, eye.half);
    return away < NEARBY && Math.max(view.half / eye.half, eye.half / view.half) < ZOOMED;
  };

  const frameUp = (view: View, gliding: boolean) => {
    framed = view;
    rested = 0;
    if (gliding) {
      dolly.depart(rig.eye(), view);
      return;
    }
    rig.cut(view);
    dolly.rest(view);
  };

  const cutTo = (subject: Subject) => {
    const at = subject.where();
    if (!at) return;
    leave();
    recent.push(subject.kind);
    if (recent.length > REMEMBERED) recent.shift();
    holding = { subject, held: 0, lost: 0 };
    seen.set(subject.key, now);
    const view = { x: at.x, z: at.z, half: subject.half * rig.pace() };
    frameUp(view, within(view));
  };

  const keepUp = (at: Point) => {
    if (!dolly.still) return;
    const { half } = framed;
    const dx = at.x - framed.x;
    const dz = at.z - framed.z;
    const strayed = Math.hypot(dx, dz) / half;
    if (strayed < LOOSE) return;
    const lead = strayed > GONE ? 0 : LEAD / strayed;
    frameUp({ x: at.x + dx * lead, z: at.z + dz * lead, half }, strayed <= GONE && rested > SETTLED);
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

  const attend = (raw: number) => {
    if (!holding) return;
    const { subject } = holding;
    const at = subject.where();
    if (at) keepUp(at);
    if (!rig.running()) return;
    holding.held += raw * (dolly.still ? 1 : EN_ROUTE);
    holding.lost = at ? 0 : holding.lost + raw;
    if (subject.clan !== null) {
      company.set(subject.clan, now);
      latest = subject.clan;
    }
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
        return;
      }
      glance -= raw;
      rested += raw;
      if (!holding || (glance <= 0 && rig.running())) {
        glance = GLANCE;
        look(scout);
      }
      attend(raw);
      if (holding) rig.film(dolly.step(raw));
    },
  };
}

export type Director = ReturnType<typeof createDirector>;
