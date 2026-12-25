import type * as Three from 'three';
import { BODY_LENGTH, buildDragon, type DragonPose, type Route } from '../../beasts/dragonModel.ts';
import { openKit } from '../../beasts/kit.ts';
import { kindleStormfire, raiseWaterspout } from '../../beasts/stormfire.ts';
import { mix, ramp, type Spot } from '../../beasts/track.ts';
import { type Course, fly, openWake } from '../../beasts/wake.ts';
import type { Actor } from '../../contracts.ts';
import type { Building, Point } from '../../realm.ts';
import { type Fire, openWorkshop } from '../craft.ts';
import { nearestFoe, worthiest } from '../havoc.ts';
import { type Body, openRampage } from '../rampage.ts';
import type { Sortie } from '../sortie.ts';
import type { Horn } from '../works/horn.ts';

type Mood = 'summoning' | 'rising' | 'crossing' | 'lining' | 'strafing' | 'climbing' | 'alighting' | 'roaring' | 'leaving' | 'diving' | 'sinking';
type Blaze = Fire & { halo: Three.Sprite; left: number };

const SOARING = new Set<Mood>(['crossing', 'lining', 'strafing', 'climbing', 'leaving']), LOWEST = 3.2, HIGHEST = 9;
const HP = 85, PASSES = 5, HORN = { sounds: 0.7, ends: 3.6 }, SURFACES = 3.9, CRUISE = 9.5, BLAZES = 9, BURNS = 11, ROAR = 6.5, COIL = 2.9;
const SPRAY = ['#cfeaf8', '#8fdcf0', '#ffffff', '#5fb8dc'], EMBERS = ['#dff6ff', '#8fd0ff', '#3f86ff'], SMOKE = ['#8f8b92', '#a9a5aa', '#77737c'];

export function wakeTheDragon({ realm, stage, clan, against, site, arena, name }: Sortie, horn: Horn): Actor {
  const { THREE } = realm, kit = openKit(realm), shop = openWorkshop(realm, kit, clan.livery), havoc = openRampage(realm, stage, clan, against, name), pond = realm.lake, winter = realm.seasonNow() === 3, few = realm.reduced ? 0.35 : 1;
  const wake = openWake({ x: pond.x, y: -2.4, z: pond.z }, { x: 0, y: 1, z: 0 }), course: Course = { x: pond.x, y: -2.4, z: pond.z, hx: 0, hy: 1, hz: 0, pace: 11 };
  const route: Route = { track: { at: wake.at, headingAt: wake.headingAt, upAt: wake.upAt, length: 2e9 }, surface: 2.4, hearth: 1e9 };
  const dragon = buildDragon(realm, kit, route), stormfire = kindleStormfire(realm, kit), spout = raiseWaterspout(realm, kit, pond.x, pond.z, winter), splash = raiseWaterspout(realm, kit, pond.x, pond.z, winter);
  const pose: DragonPose = { head: 0, t: 0, beat: 0, power: 0.8, raise: 0.14, furl: 1, gape: 0, nod: 0, charge: 0, brightness: 0.6 }, mouth = new THREE.Vector3(), target: Spot = { x: 0, y: 0.1, z: 0 }, goal: Spot = { x: 0, y: 0, z: 0 };
  const body: Body = arena.enlist({ x: pond.x, z: pond.z, y: -2, hp: HP, full: HP, alive: true, clan, girth: 1.8, kind: 'dragon' });
  const outer = kit.own(new THREE.MeshBasicMaterial({ color: '#3b86ff', transparent: true, opacity: 0.86 })), inner = shop.light('#e2f6ff'), hearths = kit.show(new THREE.Group());
  const blazes: Blaze[] = Array.from({ length: BLAZES }, () => ({ ...shop.fire(hearths, [0, 0, 0], 1.1, outer, inner), left: 0, halo: shop.halo(hearths, '#4f9dff', 4, [0, 0.8, 0]) }));
  const blare = kit.show(new THREE.Mesh(kit.own(new THREE.TorusGeometry(1, 0.05, 5, 30)), kit.own(new THREE.MeshBasicMaterial({ color: '#bfe4ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))));
  const lips = { x: site.at.x + Math.sin(site.face) * horn.mouth[2], y: horn.mouth[1], z: site.at.z + Math.cos(site.face) * horn.mouth[2] };
  blare.rotation.order = 'YXZ';
  blare.visible = false;
  const town = { x: realm.wx(against.i), z: realm.wz(against.j) };
  let mood: Mood = 'summoning', since = 0, age = 0, passes = 0, prey: Building | null = null, foe: Body | null = null, stroke = 0, tick = 0, nextBlaze = 0, sung = 0, surfaced = -9, dived = -9, spray = 0, hurt = false, lastHp = HP, wince = 0, turned = 0, bearing = 0, done = false, exhaling = 0, omen = 0;
  const perch: Point = { ...town }, spotted: Point = { x: 0, z: 0 };

  const enter = (next: Mood) => {
    mood = next;
    since = 0;
  };
  const away = () => {
    if (mood === 'leaving' || mood === 'diving' || mood === 'sinking') return;
    enter('leaving');
  };
  const erupt = () => {
    stage.sfx('splash', 1);
    realm.shake(0.55);
    for (let k = 0; k < 6; k++) realm.ripple(pond.x, pond.z, 1.6 + k, 0.8 + k * 0.3);
    realm.emit(pond.x, 0.4, pond.z, { n: Math.ceil(110 * few), color: winter ? ['#ffffff', '#dff4ff'] : SPRAY, spread: 0.9, v: 3.6, vy: [4, 11], size: 0.22, life: [0.8, 1.8], grav: 9, spin: 4, glow: true });
  };
  const line = () => {
    foe = nearestFoe(arena.bodies, course, clan, 26);
    prey = foe ? null : worthiest(havoc.targets, { x: town.x + realm.rr(-5, 5), z: town.z + realm.rr(-5, 5) });
    const mark = foe ?? (prey ? { x: prey.cx, z: prey.cz } : null);
    if (!mark) return false;
    enter('lining');
    return true;
  };
  const quarry = (): Point | null => {
    if (foe?.alive) return foe;
    if (!prey) return null;
    spotted.x = prey.cx;
    spotted.z = prey.cz;
    return spotted;
  };
  const settleDown = () => {
    let best = -1;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2, r = 5 + (k % 3) * 1.6, x = town.x + Math.sin(a) * r, z = town.z + Math.cos(a) * r;
      if (Math.max(Math.abs(x), Math.abs(z)) > realm.HALF - 4 || realm.isWater(x, z)) continue;
      let room = 0;
      for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) if (realm.passable(realm.tI(x) + p, realm.tJ(z) + q)) room++;
      if (room <= best) continue;
      best = room;
      perch.x = x;
      perch.z = z;
    }
    turned = 0;
    bearing = Math.atan2(course.x - perch.x, course.z - perch.z);
    enter('alighting');
  };
  const scorch = (dt: number) => {
    const flat = Math.hypot(course.hx, course.hz) || 1, reach = Math.max(1.5, mouth.y * 0.95);
    target.x = mouth.x + (course.hx / flat) * reach;
    target.z = mouth.z + (course.hz / flat) * reach;
    target.y = 0.1;
    if (foe?.alive && Math.hypot(foe.x - mouth.x, foe.z - mouth.z) < 8) {
      target.x = foe.x;
      target.y = foe.y * 0.7;
      target.z = foe.z;
    }
    exhaling = 0.12;
    stormfire.pour(mouth, target, dt);
    realm.flash(target.x, 2.2, target.z, '#a8d8ff', 1.3);
    tick -= dt;
    if (tick > 0) return;
    tick = 0.16;
    for (const b of [...havoc.targets]) if (Math.hypot(b.cx - target.x, b.cz - target.z) < 1.5 + b.size * 0.5 && havoc.batter(b, 0.8, 'fire')) ignite(b.cx, b.cz, 1.3);
    havoc.sweep(target.x, target.z, 1.9, 'fire', 0.12);
    havoc.rout(target.x, target.z, 9);
    stage.smite(target.x, target.z, 2.2, 'dragon', clan);
    for (const other of arena.bodies) if (other.clan !== clan && other.alive && Math.hypot(other.x - target.x, other.z - target.z) < 2.4 + other.girth * 0.5) other.hp -= other.full > 60 ? 6 : 2.2;
    if (realm.chance(0.4) && target.y < 1) ignite(target.x + realm.rr(-0.9, 0.9), target.z + realm.rr(-0.9, 0.9), realm.rr(0.6, 1));
  };
  const ignite = (x: number, z: number, size: number) => {
    if (realm.isWater(x, z)) return;
    const blaze = blazes[nextBlaze];
    nextBlaze = (nextBlaze + 1) % BLAZES;
    blaze.root.position.set(x, 0, z);
    blaze.root.scale.setScalar(size);
    blaze.halo.position.set(x, 0.8, z);
    blaze.left = BURNS;
  };
  const steer = (pace: number, agility: number, dt: number) => {
    const far = fly(course, goal, pace, agility, dt);
    const level = Math.max(LOWEST, Math.min(HIGHEST, course.y));
    if (course.y === level || !SOARING.has(mood)) return far;
    course.y += (level - course.y) * Math.min(1, dt * 4);
    course.hy = level === LOWEST ? Math.max(0, course.hy) : Math.min(0, course.hy);
    return far;
  };

  const moods: Record<Mood, (dt: number) => void> = {
    summoning(dt) {
      if (sung === 0 && since > HORN.sounds) {
        sung = 1;
        stage.sfx('horn', 1);
        realm.shake(0.35);
        stage.witness('dragon', site.at.x, site.at.z, 12);
      }
      const boil = ramp(since, 1.6, SURFACES);
      if (realm.chance(dt * boil * 26 * few)) {
        const a = realm.rr(0, Math.PI * 2), r = realm.rr(0.2, 1.8), x = pond.x + Math.sin(a) * r, z = pond.z + Math.cos(a) * r;
        realm.ripple(x, z, realm.rr(0.7, 2.1), realm.rr(0.6, 1.2));
        realm.emit(x, 0.05, z, { n: 2, color: SPRAY, v: 0.7, vy: [1, 2 + 4 * boil], size: 0.13, life: [0.4, 0.9], grav: 8, glow: true });
      }
      if (since > 2 && since - dt <= 2) stage.sfx('rumble', 1);
      if (since < SURFACES) return;
      enter('rising');
    },
    rising(dt) {
      const before = course.y;
      goal.x = pond.x + (town.x - pond.x) * 0.02;
      goal.z = pond.z + (town.z - pond.z) * 0.02;
      goal.y = 30;
      steer(mix(13, 7, ramp(since, 0, 1.4)), 1, dt);
      if (before < 0 && course.y >= 0) {
        surfaced = age;
        erupt();
      }
      if (surfaced > 0 && age - surfaced > 0.6 && sung === 1) {
        sung = 2;
        stage.sfx('roar', 1);
        stage.witness('dragon', pond.x, pond.z, 16);
      }
      if (course.y > 6.5) enter('crossing');
    },
    crossing(dt) {
      goal.x = town.x;
      goal.z = town.z;
      goal.y = 7.4 + Math.sin(age * 0.8) * 1;
      foe = nearestFoe(arena.bodies, course, clan, 15);
      if ((steer(CRUISE, 1.5, dt) < 13 || foe) && !line()) settleDown();
    },
    lining(dt) {
      const mark = quarry();
      if (!mark) return enter('climbing');
      const dx = mark.x - course.x, dz = mark.z - course.z, far = Math.hypot(dx, dz) || 1, closing = (dx * course.hx + dz * course.hz) / far, outward = far < 9 && closing < 0.9;
      goal.x = outward ? mark.x - (dx / far) * 16 - dz * 0.3 : mark.x;
      goal.z = outward ? mark.z - (dz / far) * 16 + dx * 0.3 : mark.z;
      goal.y = 6;
      steer(CRUISE * 0.9, outward ? 1.2 : 2.6, dt);
      if ((closing > 0.94 && far > 6.5 && far < 17) || since > 9) enter('strafing');
    },
    strafing(dt) {
      const mark = quarry(), dx = mark ? mark.x - course.x : 0, dz = mark ? mark.z - course.z : 0, far = Math.hypot(dx, dz);
      if (mark && since < 3) {
        goal.x = mark.x;
        goal.z = mark.z;
        goal.y = far > 4 ? (foe ? 6.2 : 3.9) : (foe ? 7.2 : 4.6);
      }
      const closing = mark ? (dx * course.hx + dz * course.hz) / (far || 1) : -1;
      steer(CRUISE * 1.08, far > 3.5 ? 2.2 : 0.7, dt);
      if (far < 9.5 && closing > 0.55 && course.y < 8) scorch(dt);
      if ((closing < -0.3 && since > 0.6) || !mark || since > 5) {
        passes++;
        const flat = Math.hypot(course.hx, course.hz) || 1;
        goal.x = course.x + (course.hx / flat) * 8;
        goal.z = course.z + (course.hz / flat) * 8;
        goal.y = 7;
        enter('climbing');
        if (passes % 2 === 0) stage.sfx('roar', 0.6);
      }
    },
    climbing(dt) {
      if (steer(CRUISE, 1.4, dt) > 3 && since < 1.5) return;
      if (against.fallen) away();
      else if (nearestFoe(arena.bodies, course, clan, 26) && passes < PASSES + 4) line();
      else if (passes >= PASSES || havoc.spent || !line()) settleDown();
    },
    alighting(dt) {
      const angle = Math.atan2(course.x - perch.x, course.z - perch.z), step = Math.atan2(Math.sin(angle - bearing), Math.cos(angle - bearing));
      turned += Math.max(0, step);
      bearing = angle;
      const f = ramp(turned, 0, Math.PI * 1.7), lead = 0.62, out = mix(6.5, COIL, f), rearing = ramp(turned, Math.PI * 3.5, Math.PI * 4);
      goal.x = perch.x + Math.sin(angle + lead) * out * (1 - rearing * 0.8);
      goal.z = perch.z + Math.cos(angle + lead) * out * (1 - rearing * 0.8);
      goal.y = mix(mix(6.5, 0.7, f), 4.8, rearing);
      steer(mix(CRUISE * 0.85, 6, f), 4.2, dt);
      course.y = Math.max(0.62, course.y);
      if (f > 0.6 && realm.chance(dt * 12)) realm.emit(course.x, 0.1, course.z, { n: 4, color: ['#b7a88f', '#8f877b'], spread: 0.8, v: 1.2, vy: [0.2, 0.9], size: 0.18, life: [0.6, 1.2], grav: 0.3, grow: 1.4, drag: 2 });
      if ((rearing > 0 && course.y > 3.3) || since > 13) {
        enter('roaring');
        tick = 0;
      }
    },
    roaring(dt) {
      course.pace = 0;
      if (since > 0.7 && tick === 0) {
        tick = 1;
        stage.sfx('roar', 1);
        realm.shake(0.7);
        realm.bolt();
        realm.flash(mouth.x, mouth.y, mouth.z, '#cfe9ff', 2.6);
        for (let k = 1; k < 8; k++) realm.ripple(perch.x, perch.z, k * 1.8, 0.4 + k * 0.18);
        stage.witness('dragon', perch.x, perch.z, 20);
        havoc.rout(perch.x, perch.z, 13);
      }
      if (since > 1.6) havoc.rally(body, dt);
      if (since > ROAR) away();
    },
    leaving(dt) {
      goal.x = pond.x;
      goal.z = pond.z;
      goal.y = since < 1.4 ? 9 : hurt ? 4.6 : 8;
      const far = Math.hypot(pond.x - course.x, pond.z - course.z);
      steer(hurt ? CRUISE * 0.8 : CRUISE * 1.1, since < 1 ? 3 : 1.5, dt);
      if (hurt && realm.chance(dt * 24)) realm.emit(course.x, course.y, course.z, { n: 2, color: SMOKE, v: 0.4, vy: [0, 0.7], size: 0.28, life: [0.9, 1.8], grav: -0.3, grow: 1.5, fall: true });
      if (far < 5 && since > 1.5) enter('diving');
    },
    diving(dt) {
      goal.x = pond.x;
      goal.z = pond.z;
      goal.y = -6;
      course.x = mix(course.x, pond.x, Math.min(1, dt * 1.4));
      course.z = mix(course.z, pond.z, Math.min(1, dt * 1.4));
      steer(12, 5, dt);
      if (course.y > 0 && since < 6) return;
      wake.advance(course.x, course.y, course.z);
      route.sunk = wake.head + 0.4;
      dived = age;
      erupt();
      stage.sfx('roar', 0.35);
      enter('sinking');
    },
    sinking(dt) {
      goal.x = course.x;
      goal.z = course.z;
      goal.y = -900;
      steer(13, 9, dt);
      if (wake.head > route.sunk + BODY_LENGTH + 2 && age - dived > 2.4) done = true;
    },
  };

  const flap = (dt: number) => {
    const climbing = ramp(course.hy, 0.1, 0.7), gliding = Number(mood === 'strafing'), landed = Number(mood === 'roaring'), wet = Number(course.y < 1 && mood !== 'alighting' && !landed), coiled = mood === 'alighting' ? ramp(turned, 2, 5) : 0;
    const ease = Math.min(1, dt * 3.5), furled = Math.max(wet, coiled * 0.85) * (1 - landed);
    pose.furl += (furled - pose.furl) * ease;
    pose.power += (mix(mix(mix(0.78, 1.05, climbing), 0.26, gliding), 0.24, landed) - pose.power) * ease;
    pose.raise += (mix(mix(0.14, 0.3, gliding), 0.72, landed) - pose.raise) * ease;
    pose.beat += dt * mix(mix(mix(0.8, 1.2, climbing), 0.5, gliding), 0.75, landed);
    if (Math.floor(pose.beat) <= stroke) return;
    stroke = Math.floor(pose.beat);
    if (pose.furl < 0.5 && !gliding && course.y > 0) stage.sfx('wing', mix(0.45, 0.9, climbing));
  };
  const voice = (dt: number) => {
    exhaling = Math.max(0, exhaling - dt);
    wince = Math.max(0, wince - dt * 2);
    const bellow = mood === 'rising' ? ramp(age - surfaced, 0.4, 0.8) * (1 - ramp(age - surfaced, 2, 2.6)) * Number(surfaced > 0) : mood === 'roaring' ? ramp(since, 0.4, 0.8) * (1 - ramp(since, 3.8, 4.5)) : 0, breathing = Number(exhaling > 0), drawing = mood === 'strafing' || mood === 'lining' ? ramp(since, 0, 1) : 0, ease = Math.min(1, dt * 9);
    pose.gape += (Math.max(bellow, breathing, wince * 0.7) - pose.gape) * ease;
    pose.nod += (breathing * 0.5 - bellow * (mood === 'roaring' ? -0.05 : 0.2) + (mood === 'roaring' ? Math.sin(since * 2.4) * 0.12 : 0) - pose.nod) * ease;
    pose.charge += (Math.max(drawing, bellow) - pose.charge) * Math.min(1, dt * 4);
    pose.brightness = 0.6 + pose.charge * 0.7 + wince + realm.nightF * 0.2;
  };
  const sound = () => {
    const blast = ramp(age, HORN.sounds - 0.2, HORN.sounds + 0.3) * (1 - ramp(age, HORN.ends - 0.6, HORN.ends));
    horn.blow(blast);
    blare.visible = blast > 0.02;
    if (!blare.visible) return;
    const swell = ((age - HORN.sounds) * 1.5) % 1, reach = swell * 4.5;
    blare.position.set(lips.x + Math.sin(site.face) * reach, lips.y + reach * 0.16, lips.z + Math.cos(site.face) * reach);
    blare.rotation.set(-0.16, site.face, 0);
    blare.scale.setScalar(0.8 + swell * 3);
    (blare.material as Three.MeshBasicMaterial).opacity = blast * (1 - swell) * 0.9;
  };

  const advance = (dt: number) => {
    since += dt;
    age += dt;
    moods[mood](dt);
    if (mood !== 'roaring' && mood !== 'summoning') wake.advance(course.x, course.y, course.z);
    const grounded = mood === 'roaring' || (mood === 'alighting' && course.y < 2.4);
    body.x = grounded ? perch.x : course.x;
    body.z = grounded ? perch.z : course.z;
    body.y = mood === 'summoning' || mood === 'sinking' ? -9 : grounded ? 1.6 : course.y;
    if (body.hp < lastHp - 1.5) wince = 1;
    lastHp = body.hp;
    if ((body.hp <= 0 || clan.fallen) && body.alive) {
      arena.dismiss(body);
      hurt = true;
      stage.sfx('roar', 0.9);
      realm.emit(course.x, course.y, course.z, { n: Math.ceil(50 * few), color: [...SMOKE, '#8fd0ff'], v: 2.6, vy: [0, 3], size: 0.24, life: [0.8, 1.7], grav: 3, spread: 0.8 });
      away();
    }
    flap(dt);
    voice(dt);
    havoc.update(dt);
    spray += dt * 30 * few * Number(course.y > 0.5);
    for (; spray >= 1; spray--) {
      const k = realm.ri(2, dragon.segments - 1) * 3;
      if (dragon.spine[k + 1] < 0.5) continue;
      const soaked = age - surfaced < 3 && realm.chance(0.7);
      realm.emit(dragon.spine[k], dragon.spine[k + 1], dragon.spine[k + 2], soaked ? { n: 2, color: SPRAY, v: 0.5, vy: [-1, 0.5], size: 0.11, life: [0.6, 1.1], grav: 8, spread: 0.4, glow: true } : { n: 1, color: EMBERS, v: 0.3, vy: [-0.5, 0.2], size: 0.08, life: [0.8, 1.6], grav: 0.3, glow: true, spread: 0.5, fall: true });
    }
  };

  if (realm.touring) realm.cine(9, 11, (pond.x + site.at.x) / 2, (pond.z + site.at.z) / 2);

  return {
    update(dt, _raw, now) {
      if (done || dt <= 0) return done;
      for (let left = dt; left > 0 && !done; left -= 0.05) advance(Math.min(left, 0.05));
      pose.t = age;
      pose.head = wake.head;
      dragon.pose(pose);
      dragon.mouth.getWorldPosition(mouth);
      stormfire.update(dt);
      spout(surfaced > 0 ? age - surfaced : -1);
      splash(dived > 0 ? age - dived : -1);
      sound();
      const dread = mood === 'leaving' || mood === 'diving' || mood === 'sinking' ? 0 : ramp(age, 0.5, 5) * 0.75;
      omen += (dread - omen) * Math.min(1, dt * 0.9);
      realm.setOmen(omen);
      if (course.y > 0.5 && exhaling <= 0) realm.flash(mouth.x, mouth.y, mouth.z, '#d8f0ff', 0.5);
      for (const blaze of blazes) {
        blaze.left = Math.max(0, blaze.left - dt);
        const heat = ramp(blaze.left, 0, 4);
        blaze.burn(now, heat);
        blaze.halo.material.opacity = heat * (0.2 + realm.nightF * 0.5);
        if (heat > 0.3 && !realm.reduced && realm.chance(dt * 5)) realm.emit(blaze.root.position.x, 0.9, blaze.root.position.z, { n: 1, color: SMOKE, v: 0.15, vy: [0.7, 1.5], size: 0.13, life: [1.2, 2.4], grav: -0.2, grow: 1.8, fall: true });
      }
      return done;
    },
    dispose() {
      arena.dismiss(body);
      havoc.close();
      horn.blow(0);
      realm.setOmen(0);
      kit.clear();
    },
  };
}
