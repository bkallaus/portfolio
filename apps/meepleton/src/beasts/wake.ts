import { mix, type Spot } from './track.ts';

export type Wake = {
  readonly head: number;
  advance(x: number, y: number, z: number): void;
  at(distance: number, out: Spot): void;
  headingAt(distance: number, out: Spot): void;
  upAt(distance: number, out: Spot): void;
};

export type Course = Spot & { hx: number; hy: number; hz: number; pace: number };

const STEP = 0.1, KEPT = 512, FIELDS = 9, LEVELLING = 0.07, BANKING = 3.2, HINDSIGHT = 6;

export function openWake(start: Spot, heading: Spot): Wake {
  const log = new Float32Array(KEPT * FIELDS), origin = { ...start }, behind = { ...heading };
  let count = 1, head = 0, tipX = start.x, tipY = start.y, tipZ = start.z;
  const write = (n: number, x: number, y: number, z: number, hx: number, hy: number, hz: number, ux: number, uy: number, uz: number) => {
    const a = (n % KEPT) * FIELDS, along = ux * hx + uy * hy + uz * hz, px = ux - hx * along, py = uy - hy * along, pz = uz - hz * along, size = Math.hypot(px, py, pz) || 1;
    log[a] = x;
    log[a + 1] = y;
    log[a + 2] = z;
    log[a + 3] = hx;
    log[a + 4] = hy;
    log[a + 5] = hz;
    log[a + 6] = px / size;
    log[a + 7] = py / size;
    log[a + 8] = pz / size;
  };
  const steep = Math.abs(heading.y) > 0.9;
  write(0, start.x, start.y, start.z, heading.x, heading.y, heading.z, 0, steep ? 0 : 1, steep ? 1 : 0);

  const read = (distance: number, field: number, out: Spot) => {
    const oldest = Math.max(0, count - KEPT), place = Math.max(oldest, Math.min(count - 1, distance / STEP)), k = Math.floor(place), next = Math.min(count - 1, k + 1), f = place - k;
    const a = (k % KEPT) * FIELDS + field, b = (next % KEPT) * FIELDS + field;
    out.x = mix(log[a], log[b], f);
    out.y = mix(log[a + 1], log[b + 1], f);
    out.z = mix(log[a + 2], log[b + 2], f);
  };

  return {
    get head() {
      return head;
    },
    advance(x, y, z) {
      const far = Math.hypot(x - tipX, y - tipY, z - tipZ);
      if (far < 1e-6) return;
      const hx = (x - tipX) / far, hy = (y - tipY) / far, hz = (z - tipZ) / far, last = head + far;
      for (; count * STEP <= last; count++) {
        const was = ((count - 1) % KEPT) * FIELDS, past = (Math.max(0, count - HINDSIGHT) % KEPT) * FIELDS, reach = HINDSIGHT * STEP, pull = LEVELLING * (1 - hy * hy);
        const leanX = (hx - log[past + 3]) / reach * BANKING, leanZ = (hz - log[past + 5]) / reach * BANKING, along = count * STEP - head;
        write(count, tipX + hx * along, tipY + hy * along, tipZ + hz * along, hx, hy, hz, mix(log[was + 6], leanX, pull), mix(log[was + 7], 1, pull), mix(log[was + 8], leanZ, pull));
      }
      tipX = x;
      tipY = y;
      tipZ = z;
      head = last;
    },
    at(distance, out) {
      if (distance < 0) {
        out.x = origin.x + behind.x * distance;
        out.y = origin.y + behind.y * distance;
        out.z = origin.z + behind.z * distance;
        return;
      }
      read(distance, 0, out);
      const logged = (count - 1) * STEP;
      if (distance <= logged || head <= logged) return;
      const f = Math.min(1, (distance - logged) / (head - logged));
      out.x = mix(out.x, tipX, f);
      out.y = mix(out.y, tipY, f);
      out.z = mix(out.z, tipZ, f);
    },
    headingAt: (distance, out) => read(distance, 3, out),
    upAt: (distance, out) => read(distance, 6, out),
  };
}

export function fly(course: Course, goal: Spot, pace: number, agility: number, dt: number): number {
  const dx = goal.x - course.x, dy = goal.y - course.y, dz = goal.z - course.z, far = Math.hypot(dx, dy, dz) || 1e-4;
  const facing = Math.max(-1, Math.min(1, (dx * course.hx + dy * course.hy + dz * course.hz) / far)), swing = Math.acos(facing), turn = Math.min(1, agility * dt / Math.max(1e-3, swing));
  const hx = mix(course.hx, dx / far, turn), hy = mix(course.hy, dy / far, turn), hz = mix(course.hz, dz / far, turn), size = Math.hypot(hx, hy, hz) || 1;
  course.hx = hx / size;
  course.hy = hy / size;
  course.hz = hz / size;
  course.pace += (pace - course.pace) * Math.min(1, dt * 1.6);
  course.x += course.hx * course.pace * dt;
  course.y += course.hy * course.pace * dt;
  course.z += course.hz * course.pace * dt;
  return far;
}
