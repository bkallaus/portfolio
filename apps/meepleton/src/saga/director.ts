import type { Point } from '../realm.ts';
import { createDolly, type View } from './dolly.ts';
import { type Holding, type Memory, nextSubject, type Subject } from './shots.ts';

export type Rig = {
  eye(): View;
  free(): boolean;
  running(): boolean;
  pace(): number;
  film(view: View): void;
};

export type Guest = { half: number; seconds: number; where(): Point | null };

type Visit = { subject: Subject; until: number };

const GLANCE = 0.4;
const GUEST_WEIGHT = 88;
const CLOSEST = 8;
const IN_FRAME = 0.55;
const CRAMPED = 1.3;
const DISTANT = 1.9;
const LOOSE = 0.8;
const LEAD = 0.5;
const SETTLED = 10;

export function createDirector(rig: Rig) {
  const dolly = createDolly();
  const seen = new Map<string, number>();
  let now = 0;
  let holding: Holding | null = null;
  let framed: View | null = null;
  let glance = 0;
  let rested = 0;
  let guest: Visit | null = null;
  let insisted: Subject | null = null;
  let guests = 0;
  let opened = false;

  const memory: Memory = {
    get now() {
      return now;
    },
    lastSeen: (key) => seen.get(key) ?? null,
  };

  const leave = () => {
    if (holding) seen.set(holding.subject.key, now);
    holding = null;
  };

  const inFrame = (view: View) =>
    !!framed && Math.hypot(view.x - framed.x, view.z - framed.z) < framed.half * IN_FRAME && view.half < framed.half * CRAMPED && view.half > framed.half / DISTANT;

  const travel = (view: View) => {
    framed = view;
    rested = 0;
    dolly.depart(rig.eye(), view);
  };

  const turnTo = (subject: Subject) => {
    const at = subject.where();
    if (!at) return;
    leave();
    holding = { subject, held: 0, lost: 0 };
    const view = { x: at.x, z: at.z, half: Math.max(CLOSEST, subject.half) * rig.pace() };
    if (!inFrame(view)) travel(view);
  };

  const keepUp = (at: Point) => {
    if (!dolly.still || !framed || rested < SETTLED) return;
    const { half } = framed;
    const dx = at.x - framed.x;
    const dz = at.z - framed.z;
    const strayed = Math.hypot(dx, dz) / half;
    if (strayed < LOOSE) return;
    const lead = LEAD / strayed;
    travel({ x: at.x + dx * lead, z: at.z + dz * lead, half });
  };

  const look = (subjects: Subject[]) => {
    if (insisted) {
      if (holding?.subject !== insisted) turnTo(insisted);
      return;
    }
    if (guest && now > guest.until) guest = null;
    const known = guest ? [...subjects, guest.subject] : subjects;
    const opening = opened ? undefined : known.find((subject) => subject.kind === 'island');
    opened = true;
    const next = opening ?? nextSubject(holding, known, memory, rig.eye());
    if (next) turnTo(next);
  };

  const attend = (raw: number) => {
    if (!holding) return;
    const at = holding.subject.where();
    if (at) keepUp(at);
    if (!rig.running()) return;
    if (dolly.still) holding.held += raw;
    holding.lost = at ? 0 : holding.lost + raw;
  };

  return {
    get subject() {
      return holding?.subject ?? null;
    },
    invite({ half, seconds, where }: Guest) {
      const until = now + seconds;
      const visit: Visit = {
        until,
        subject: { key: `guest:${++guests}`, kind: 'guest', importance: GUEST_WEIGHT, half, where: () => (guest === visit && now <= until ? where() : null) },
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
        framed = null;
        return;
      }
      glance -= raw;
      rested += raw;
      if (!holding || (glance <= 0 && rig.running())) {
        glance = GLANCE;
        look(scout());
      }
      attend(raw);
      if (holding) rig.film(dolly.step(raw));
    },
  };
}

export type Director = ReturnType<typeof createDirector>;
