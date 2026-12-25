import { openKit } from '../../beasts/kit.ts';
import { layTrack, mix, ramp, type Spot } from '../../beasts/track.ts';
import type { Actor } from '../../contracts.ts';
import type { Building, Meeple, Point } from '../../realm.ts';
import { openWorkshop } from '../craft.ts';
import { nearestFoe, worthiest } from '../havoc.ts';
import { type Body, openRampage } from '../rampage.ts';
import { haltBefore, planWay } from '../routes.ts';
import type { Sortie } from '../sortie.ts';
import { musterHorde, RANKS, type Stride } from '../works/horde.ts';
import type { Trench } from '../works/trench.ts';

type Warrior = Stride & {
  body: Body;
  due: number;
  up: number;
  from: Point;
  along: number;
  file: number;
  pace: number;
  loose: boolean;
  prey: Building | null;
  foe: Body | null;
  victim: Meeple | null;
  think: number;
  hack: number;
  gait: number;
  fell: number;
  climb: number;
};

const HOST = 44, MOST = 54, FIRST_OUT = 2.6, EVERY = 0.12, CLIMB = 1, ASSAULT = 58, SIGHT = 8, SCATTER = 7.5, HACK = 0.85, LANDS = 0.3, CRUMBLE = 0.7, MOB = 5, HP = 2.2;
const DUST = ['#d8ceb2', '#b3a582', '#8f877b'], GHOST = ['#7dff8a', '#c8ffb8', '#3fdc5a'];

export function openTheTrench({ realm, stage, clan, against, site, arena, name }: Sortie, trench: Trench): Actor {
  const kit = openKit(realm), shop = openWorkshop(realm, kit, clan.livery), horde = musterHorde(shop, MOST), havoc = openRampage(realm, stage, clan, against, name), few = realm.reduced ? 0.35 : 1;
  const town: Point = { x: realm.wx(against.i), z: realm.wz(against.j) }, route = haltBefore(planWay(realm, site.at, town, true), town, SCATTER), spot: Spot = { x: 0, y: 0, z: 0 }, ahead: Spot = { x: 0, y: 0, z: 0 };
  const track = layTrack((route.length > 1 ? route : [site.at, { x: site.at.x + Math.sin(site.face) * 2, z: site.at.z + Math.cos(site.face) * 2 }]).map((p) => ({ x: p.x, y: 0, z: p.z })));
  const { paint: pall, patch: shroud } = shop.groundGlow('#3fdc5a', site.at.x, site.at.z, 13), warriors: Warrior[] = [], middle: Point = { ...site.at };
  let age = 0, assault = -1, rattle = 0, omen = 0, crumbling = false, done = false, out = 0;

  const enrol = (from: Point, due: number, along: number, loose: boolean, rank: number) => {
    const size = rank === RANKS - 1 ? 1.75 : realm.rr(1.12, 1.36);
    warriors.push({
      x: from.x, y: -2, z: from.z, face: site.face, size, lean: 0, tilt: 0, squash: 1, step: 0, chop: 0, rank, from: { ...from }, due, up: 0, along, file: realm.rr(-1, 1), pace: realm.rr(2.1, 2.7), loose, prey: null, foe: null, victim: null,
      think: 0, hack: 0.2, gait: realm.rr(0, 6), fell: 0, climb: 0,
      body: { x: from.x, z: from.z, y: 0.5, hp: rank === RANKS - 1 ? HP * 3 : HP, full: HP, alive: true, clan, girth: 0.4, kind: 'bonehost' },
    });
    horde.hide(warriors.length - 1);
  };
  for (let k = 0; k < HOST; k++) {
    const side = k % 2 ? 1 : -1, slide = realm.rr(-1.3, 1.3), sin = Math.sin(site.face), cos = Math.cos(site.face), z = side * 0.75;
    enrol({ x: site.at.x + slide * cos + z * sin, z: site.at.z - slide * sin + z * cos }, FIRST_OUT + k * EVERY, 0, false, k % 13 === 0 ? RANKS - 1 : k % 2);
  }

  const crumble = (w: Warrior) => {
    if (w.fell > 0) return;
    arena.dismiss(w.body);
    w.fell = 0.001;
    realm.emit(w.x, w.y + 0.35, w.z, { n: Math.ceil(9 * few), color: DUST, v: 1.3, vy: [0.8, 2.6], size: 0.085, life: [0.6, 1.2], spin: 8, grav: 7 });
    realm.emit(w.x, w.y + 0.5, w.z, { n: Math.ceil(3 * few), color: GHOST, v: 0.2, vy: [0.8, 1.8], size: 0.07, life: [0.7, 1.4], grav: -0.6, glow: true, fall: true });
  };
  const choose = (w: Warrior) => {
    w.think = realm.rr(0.5, 1.1);
    w.foe = nearestFoe(arena.bodies, w, clan, SIGHT);
    if (w.foe && w.foe.y > 2.6 && w.foe.kind === 'dragon') w.foe = null;
    w.victim = !w.foe && realm.chance(0.4) ? (realm.meeples.find((m) => m.clan === against && m.age >= 1 && !m.inside && !m.riding && Math.hypot(m.x - w.x, m.z - w.z) < 5) ?? null) : null;
    if (w.foe || w.victim || (w.prey && !w.prey.scrapped)) return;
    const crowded = (b: Building) => warriors.reduce((sum, other) => sum + Number(other.prey === b && other.fell === 0), 0) >= MOB + b.size * 3;
    w.prey = worthiest(havoc.targets.filter((b) => !crowded(b)), { x: w.x + realm.rr(-5, 5), z: w.z + realm.rr(-5, 5) });
  };
  const strike = (w: Warrior) => {
    const { foe, prey } = w;
    if (foe?.alive) {
      foe.hp -= foe.full > 60 ? 0.7 : 3;
      realm.emit(mix(w.x, foe.x, 0.6), 0.6, mix(w.z, foe.z, 0.6), { n: 2, color: ['#fff2c8', '#ffe0a0'], v: 1.4, vy: [0.6, 1.8], size: 0.04, life: [0.15, 0.4], glow: true });
      if (realm.chance(0.12)) stage.sfx('clash', 0.35);
    } else if (prey && !prey.scrapped) havoc.batter(prey, 0.035, 'bones');
    const x = w.x + Math.sin(w.face) * 0.5, z = w.z + Math.cos(w.face) * 0.5;
    for (const lost of havoc.sweep(x, z, 0.65, 'bones', 0.24)) if (warriors.length < MOST && realm.chance(0.65)) {
      enrol(lost, age + 1.6, 0, true, 0);
      realm.ripple(lost.x, lost.z, 1.4, 1.2);
      realm.emit(lost.x, 0.1, lost.z, { n: Math.ceil(16 * few), color: GHOST, v: 0.3, vy: [0.6, 2], size: 0.07, life: [1, 2], grav: -0.3, glow: true, fall: true, spread: 0.3 });
    }
  };
  const scramble = (w: Warrior, tx: number, tz: number, halt: number, dt: number): boolean => {
    const dx = tx - w.x, dz = tz - w.z, far = Math.hypot(dx, dz);
    if (far <= halt) return true;
    const step = Math.min(far - halt + 0.01, w.pace * dt);
    w.face = Math.atan2(dx, dz);
    w.x += (dx / far) * step;
    w.z += (dz / far) * step;
    w.gait += step * 5.2;
    w.step = Math.sin(w.gait);
    return false;
  };
  const rampage = (w: Warrior, dt: number) => {
    w.think -= dt;
    if (w.think <= 0 || (w.foe && !w.foe.alive) || (w.prey?.scrapped)) choose(w);
    w.step *= 1 - Math.min(1, dt * 8);
    if (w.victim?.dead || w.victim?.inside) w.victim = null;
    const mark = w.foe ?? w.victim ?? (w.prey ? { x: w.prey.cx, z: w.prey.cz } : null);
    if (!mark) {
      scramble(w, town.x + Math.sin(w.gait) * 3, town.z + Math.cos(w.gait * 0.7) * 3, 0.5, dt);
      return;
    }
    const a = w.file * 2.6 + w.pace * 3, halt = w.foe ? 0.42 + w.foe.girth * 0.6 : w.victim ? 0.45 : 0.12, reach = w.prey && !w.foe && !w.victim ? w.prey.size * 0.5 + 0.3 : 0;
    if (!scramble(w, mark.x + Math.sin(a) * reach, mark.z + Math.cos(a) * reach, halt, dt)) {
      w.hack = 0;
      return;
    }
    w.face = Math.atan2(mark.x - w.x, mark.z - w.z);
    const was = w.hack;
    w.hack += dt * mix(0.85, 1.2, w.file * 0.5 + 0.5);
    if (was < LANDS && w.hack >= LANDS) strike(w);
    if (w.hack >= HACK) w.hack = 0;
  };
  const pour = (w: Warrior, dt: number) => {
    w.along += w.pace * dt;
    if (w.along >= track.length || nearestFoe(arena.bodies, w, clan, SIGHT * 0.8)) {
      w.loose = true;
      if (assault < 0) {
        assault = 0;
        stage.sfx('bones', 1);
        stage.sfx('horn', 0.4);
      }
      return;
    }
    track.at(w.along, spot);
    track.headingAt(w.along, ahead);
    const wide = w.file * 1.15 * ramp(w.along, 0, 3) + Math.sin(w.gait * 0.2) * 0.12;
    w.x += (spot.x + ahead.z * wide - w.x) * Math.min(1, dt * 5);
    w.z += (spot.z - ahead.x * wide - w.z) * Math.min(1, dt * 5);
    w.face = Math.atan2(ahead.x, ahead.z);
    w.gait += w.pace * dt * 5.2;
    w.step = Math.sin(w.gait);
  };
  const live = (w: Warrior, k: number, dt: number) => {
    if (age < w.due) return;
    if (w.fell > 0) {
      w.fell += dt;
      if (w.fell > CRUMBLE + 0.1) {
        horde.hide(k);
        return;
      }
      w.squash = Math.max(0.04, 1 - ramp(w.fell, 0, CRUMBLE * 0.7));
      w.tilt = ramp(w.fell, 0, CRUMBLE) * 0.5 * Math.sign(w.file || 1);
      horde.place(k, w);
      return;
    }
    if (w.up < 1) {
      if (w.up === 0) {
        arena.enlist(w.body);
        out++;
      }
      w.up = Math.min(1, w.up + dt / CLIMB);
      const risen = ramp(w.up, 0, 0.85);
      w.y = mix(-1.5, 0, risen);
      w.lean = (1 - w.up) * 0.75;
      w.chop = 0.5 + 0.4 * Math.sin(age * 13 + k);
      w.step = Math.sin(age * 12 + k);
      if (realm.chance(dt * 5 * few)) realm.emit(w.x, 0.05, w.z, { n: 2, color: ['#5a4433', '#6b523c'], v: 0.6, vy: [0.6, 1.6], size: 0.07, life: [0.3, 0.7], grav: 7 });
    } else {
      if (w.loose) rampage(w, dt);
      else pour(w, dt);
      w.chop = w.hack > 0 ? ramp(w.hack, 0, 0.2) * (1 - ramp(w.hack, 0.22, 0.4)) : w.rank === 1 ? 0.12 : 0.4 + 0.1 * Math.sin(w.gait);
      const high = w.loose && !realm.passable(realm.tI(w.x), realm.tJ(w.z)) && !w.foe?.alive && !w.victim ? 0.85 : 0;
      w.climb += (high - w.climb) * Math.min(1, dt * 6);
      w.y = w.climb + Math.abs(w.step) * 0.05;
      w.lean = 0.16 + Math.abs(w.step) * 0.05 + (w.hack > LANDS - 0.08 && w.hack < 0.48 ? 0.25 : 0);
      w.tilt = w.step * 0.06;
    }
    w.body.x = w.x;
    w.body.z = w.z;
    if (w.body.hp <= 0 || clan.fallen) crumble(w);
    horde.place(k, w);
  };

  const advance = (dt: number) => {
    age += dt;
    if (assault >= 0) assault += dt;
    if (age - dt <= 0.4 && age > 0.4) {
      stage.sfx('rumble', 1);
      stage.sfx('bones', 1);
    }
    if (age < FIRST_OUT + 1) realm.shake(0.1 * ramp(age, 0, 1.5));
    if (age - dt <= FIRST_OUT - 0.4 && age > FIRST_OUT - 0.4) {
      stage.sfx('roar', 0.6);
      realm.shake(0.45);
      realm.flash(site.at.x, 1.6, site.at.z, '#5dff7a', 2);
      for (let k = 1; k < 5; k++) realm.ripple(site.at.x, site.at.z, k * 1.7, 0.5 + k * 0.2);
      realm.emit(site.at.x, 0.2, site.at.z, { n: Math.ceil(70 * few), color: [...GHOST, '#5a4433'], spread: 1.2, v: 1.6, vy: [2.5, 7], size: 0.13, life: [0.8, 1.8], grav: 5, glow: true });
    }
    warriors.forEach((w, k) => { live(w, k, dt); });
    havoc.update(dt);
    let standing = 0, x = 0, z = 0, lead: Warrior | null = null;
    for (const w of warriors) {
      if (w.fell > 0 || w.up === 0) continue;
      standing++;
      x += w.x;
      z += w.z;
      if (w.loose && (!lead || Math.hypot(w.x - town.x, w.z - town.z) < Math.hypot(lead.x - town.x, lead.z - town.z))) lead = w;
    }
    if (standing) {
      middle.x += (x / standing - middle.x) * Math.min(1, dt * 2);
      middle.z += (z / standing - middle.z) * Math.min(1, dt * 2);
    }
    rattle -= dt;
    if (rattle < 0 && standing) {
      rattle = 0.7;
      stage.sfx('bones', Math.min(0.7, 0.2 + standing / 60));
      if (assault >= 0) havoc.rout(middle.x, middle.z, 6);
    }
    if (lead) havoc.rally(lead.body, dt);
    if (!crumbling && assault >= 0 && (assault > ASSAULT || (havoc.spent && assault > 6 && !nearestFoe(arena.bodies, middle, clan, 16)))) {
      crumbling = true;
      warriors.forEach((w, k) => {
        if (w.up === 0) w.due = Number.POSITIVE_INFINITY;
        w.body.hp = Math.min(w.body.hp, 0.01);
        realm.after(realm.rr(0, 2.2) + k * 0.01, () => {
          if (!done && w.up > 0) crumble(w);
        });
      });
    }
    if ((crumbling || out >= HOST || clan.fallen) && !standing && warriors.every((w) => w.fell > CRUMBLE || w.up === 0)) done = true;
  };

  if (realm.touring) realm.cine(8, 7, site.at.x, site.at.z);

  return {
    update(dt, _raw, now) {
      if (done || dt <= 0) return done;
      for (let left = dt; left > 0 && !done; left -= 0.05) advance(Math.min(left, 0.05));
      horde.flush();
      const wide = ramp(age, 0, 1.4) * (1 - ramp(age, FIRST_OUT + HOST * EVERY, FIRST_OUT + HOST * EVERY + 3));
      trench.open(wide);
      omen = mix(omen, wide * 0.6, Math.min(1, dt * 2));
      if (age < 14) realm.setOmen(omen);
      horde.glimmer(realm.nightF, now);
      pall.opacity = crumbling ? Math.max(0, pall.opacity - dt * 0.2) : ramp(age, FIRST_OUT, FIRST_OUT + 4) * (0.07 + realm.nightF * 0.28);
      shroud.position.set(middle.x, 0.028, middle.z);
      return done;
    },
    dispose() {
      done = true;
      for (const { body } of warriors) arena.dismiss(body);
      trench.open(0);
      realm.setOmen(0);
      havoc.close();
      kit.clear();
    },
  };
}
