import type * as Three from 'three';
import type { Kit } from '../beasts/kit.ts';
import { clamp01 } from '../beasts/track.ts';
import type { Point, Realm } from '../realm.ts';

export type Course = { at: number; body: Three.Object3D; drop?: number };

export type Glimpse = {
  progress: number;
  complete: boolean;
  away: boolean;
  alarm: number;
};

export type Monument = {
  root: Three.Group;
  courses: Course[];
  pool: string;
  update(dt: number, now: number, glimpse: Glimpse): void;
};

export type Masonry = {
  settle(progress: number, atOnce?: boolean): void;
  update(dt: number): void;
  crumble(): void;
};

type Laid = { course: Course; y: number; up: number; wanted: boolean; lean: number; falling: number };

const RISING = 0.9, TUMBLING = 0.6, RUBBLE = 9;
export const DUST = ['#b7a88f', '#8f877b', '#cdbfa4'];

export function layCourses(realm: Realm, kit: Kit, at: Point, courses: readonly Course[]): Masonry {
  const { THREE } = realm, few = realm.reduced ? 0.35 : 1;
  const laid = courses.map((course): Laid => {
    course.body.visible = false;
    return { course, y: course.body.position.y, up: 0, wanted: false, lean: 0, falling: 0 };
  });
  const rubble = kit.show(new THREE.Group());
  rubble.position.set(at.x, 0, at.z);
  rubble.visible = false;
  let ruined = false;

  const puff = (y: number, n: number) => realm.emit(at.x, y, at.z, { n: Math.ceil(n * few), color: DUST, spread: 1.4, v: 1, vy: [0.2, 1], size: 0.16, life: [0.6, 1.3], grav: 0.4, grow: 1.3, drag: 1.6 });
  const place = (stone: Laid) => {
    const { body, drop = 0 } = stone.course, up = stone.up, eased = up * up * (3 - 2 * up), bounce = up > 0.75 && up < 1 ? Math.sin((up - 0.75) * 4 * Math.PI) * 0.05 : 0;
    body.visible = up > 0.001;
    body.position.y = stone.y + drop * (1 - eased) + bounce * drop * 0.5;
    if (!drop) body.scale.setScalar(Math.max(0.001, eased + bounce));
    else body.scale.setScalar(Math.max(0.001, Math.min(1, up * 3)));
  };

  return {
    settle(progress, atOnce = false) {
      if (ruined) return;
      for (const stone of laid) {
        stone.wanted = progress >= stone.course.at;
        if (!atOnce || stone.up === Number(stone.wanted)) continue;
        stone.up = Number(stone.wanted);
        place(stone);
      }
    },
    update(dt) {
      for (const stone of laid) {
        if (stone.falling > 0) {
          stone.falling = Math.max(0, stone.falling - dt);
          const f = 1 - stone.falling;
          stone.course.body.rotation.z += dt * 0.5 * Math.sign(stone.lean) * f;
          stone.course.body.position.y -= dt * 2.2 * f;
          if (stone.falling === 0) stone.course.body.visible = false;
          continue;
        }
        const goal = Number(stone.wanted);
        if (ruined || stone.up === goal) continue;
        const was = stone.up;
        stone.up = clamp01(stone.up + (goal ? dt / RISING : -dt / TUMBLING));
        place(stone);
        if (stone.up === 1 || (was === 1 && !goal)) puff(stone.y + 0.2, goal ? 12 : 22);
      }
    },
    crumble() {
      if (ruined) return;
      ruined = true;
      const standing = laid.filter((stone) => stone.up > 0), keep = Math.ceil(standing.length * 0.4);
      standing.forEach((stone, k) => {
        if (k < keep) {
          stone.course.body.rotation.z += (realm.hash(k, 3, 91) - 0.5) * 0.16;
          stone.course.body.position.y -= 0.08 + realm.hash(k, 4, 92) * 0.12;
          return;
        }
        stone.lean = realm.hash(k, 5, 93) - 0.5 || 0.1;
        stone.falling = 1;
      });
      if (!standing.length) return;
      for (let k = 0; k < RUBBLE; k++) {
        const a = k * 2.4 + realm.hash(k, 1, 94), r = 0.5 + realm.hash(k, 2, 95) * 1.3, big = 0.14 + realm.hash(k, 6, 96) * 0.26;
        const chunk = realm.part(rubble, new THREE.DodecahedronGeometry(big, 0), ['#7b766d', '#8f8a80', '#5f5a55'][k % 3], Math.sin(a) * r, big * 0.5, Math.cos(a) * r);
        chunk.rotation.set(k, k * 2, 0);
      }
      realm.bake(rubble);
      rubble.visible = true;
      puff(0.6, 40);
      realm.shake(0.25);
    },
  };
}

