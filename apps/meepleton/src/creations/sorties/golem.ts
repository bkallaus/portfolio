import type * as Three from 'three';
import { crowd, openKit } from '../../beasts/kit.ts';
import { tread } from '../../beasts/gait.ts';
import { easeStance, footPlace, GAITS, NEUTRAL, stompsBetween, strideStance } from '../../beasts/strut.ts';
import { sowGarden, type Stance } from '../../beasts/titanModel.ts';
import { clamp01, layTrack, mix, ramp, type Spot, type Track } from '../../beasts/track.ts';
import type { Actor } from '../../contracts.ts';
import type { Building, Point } from '../../realm.ts';
import { nearestFoe, worthiest } from '../havoc.ts';
import { DUST } from '../masonry.ts';
import { type Body, openRampage } from '../rampage.ts';
import { haltBefore, lobbed, planWay } from '../routes.ts';
import type { Sortie } from '../sortie.ts';
import { HILL_SIZE as SIZE, type Hill } from '../works/hill.ts';

type Mood = 'waking' | 'deciding' | 'marching' | 'slamming' | 'kicking' | 'hurling' | 'settling' | 'falling' | 'rubble';
type Plank = { body: Three.Object3D; home: Three.Vector3; turn: Three.Euler; vx: number; vy: number; vz: number; spin: number };

const HP = 100, PACE = 0.98 * SIZE, ASSAULT = 72, SIGHT = 11, THROWING_RANGE = 17, WAKING = 5.6, BREAKS_FREE = 2.5;
const SLAM = { length: 2.1, lands: 1.12 }, KICK = { length: 1.7, lands: 0.86 }, HURL = { length: 2.3, lifts: 0.7, looses: 1.42, flight: 0.85, gravity: 9 };
const ROCKS = 30, RUBBLE = 15, MIGHT = 1.25;

export function walkTheHill({ realm, stage, clan, against, site, arena, name }: Sortie, hill: Hill): Actor {
  const { THREE } = realm, { titan, stance } = hill, { root } = titan, kit = openKit(realm), garden = sowGarden(realm, kit), havoc = openRampage(realm, stage, clan, against, name), gait = GAITS(SIZE), few = realm.reduced ? 0.35 : 1;
  const body: Body = arena.enlist({ x: site.at.x, z: site.at.z, y: 3.2, hp: HP, full: HP, alive: true, clan, girth: 1.7, kind: 'golem' });
  const aim: Stance = { ...NEUTRAL }, spot: Spot = { x: 0, y: 0, z: 0 }, ahead: Spot = { x: 0, y: 0, z: 0 }, print: Point = { x: 0, z: 0 }, fist = new THREE.Vector3();
  let mood: Mood = 'waking', since = 0, age = 0, assault = -1, heading = site.face, track: Track | null = null, walked = 0, prey: Building | null = null, foe: Body | null = null, struck = false, homeward = false, done = false, flare = 0, lastHp = HP, grumble = 6, rock: { from: Spot; vx: number; vy: number; vz: number; t: number; at: Body } | null = null;

  const planks: Plank[] = hill.scaffold.map((plank, k) => {
    const a = site.face + (k * 2.4 + 0.6);
    return { body: plank, home: plank.position.clone(), turn: plank.rotation.clone(), vx: Math.sin(a) * realm.rr(1.4, 3), vy: realm.rr(1.5, 3.6), vz: Math.cos(a) * realm.rr(1.4, 3), spin: realm.rr(-1.6, 1.6) };
  });
  const rockPaint = realm.mat('#8c877c'), boulder = kit.show(new THREE.Mesh(kit.own(new THREE.DodecahedronGeometry(0.62, 0)), rockPaint));
  boulder.castShadow = true;
  boulder.visible = false;
  const rubble = kit.show(crowd(kit, realm, new THREE.DodecahedronGeometry(1, 0), rockPaint, ROCKS)), falling = new Float32Array(ROCKS * 9), place = new THREE.Matrix4(), where = new THREE.Vector3(), spin = new THREE.Quaternion(), big = new THREE.Vector3(), axis = new THREE.Vector3(0.6, 0.5, 0.62).normalize();
  rubble.visible = false;
  rubble.castShadow = true;

  const enter = (next: Mood) => {
    mood = next;
    since = 0;
    struck = false;
  };
  const dust = (x: number, z: number, n: number, force: number) => realm.emit(x, 0.06, z, { n: Math.ceil(n * few), color: DUST, spread: 0.5, v: force, vy: [0.4, 1.6], size: 0.12, life: [0.7, 1.5], grav: 0.8, grow: 1.6, drag: 2 });
  const turnTo = (goal: number, rate: number) => {
    heading += Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading)) * Math.min(1, rate);
    root.rotation.y = heading;
  };
  const facing = (at: Point) => Math.atan2(at.x - body.x, at.z - body.z);
  const setOut = (to: Point, over: Point, halt: number): boolean => {
    const way = haltBefore(planWay(realm, body, to), over, halt);
    if (way.length < 2) return false;
    track = layTrack(way.map((p) => ({ x: p.x, y: 0, z: p.z })));
    walked = 0;
    enter('marching');
    return true;
  };
  const stomp = (side: number, along: number) => {
    footPlace(track, along, side, SIZE, print);
    const { x, z } = print, wet = realm.isWater(x, z);
    if (wet) {
      for (let k = 1; k < 4; k++) realm.ripple(x, z, k * 1.2, 0.5 + k * 0.2);
      realm.emit(x, 0.1, z, { n: Math.ceil(26 * few), color: ['#cfeaf8', '#8fdcf0', '#ffffff'], spread: 0.5, v: 1.6, vy: [2, 4.6], size: 0.13, life: [0.5, 1], grav: 9 });
      stage.sfx('splash', 0.6);
    } else dust(x, z, 16, 2);
    realm.shake(0.13);
    stage.sfx('step', 1);
    realm.ripple(x, z, 2.2, 0.5);
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) {
      const i = realm.tI(x) + a, j = realm.tJ(z) + c, tree = realm.inb(i, j) ? realm.trees.find((t) => t && t.i === i && t.j === j) : null;
      if (tree && tree.state === 'standing') realm.shakeTree(tree, 0.8);
    }
    wound(print, 1.2, 5);
    if (assault < 0) return;
    havoc.rout(x, z, 6.5);
    havoc.sweep(x, z, 1.15, 'crushed', 0.12);
    stage.smite(x, z, 1.6, 'titan', clan);
  };
  const wound = (at: Point, reach: number, harm: number) => {
    for (const other of arena.bodies) if (other.clan !== clan && other.alive && other.y < 4 && Math.hypot(other.x - at.x, other.z - at.z) < reach + other.girth * 0.5) other.hp -= harm;
  };
  const land = (force: number, reach: number) => {
    const out = 1.75, x = body.x + Math.sin(heading) * out, z = body.z + Math.cos(heading) * out;
    struck = true;
    dust(x, z, 34, 3.2);
    realm.shake(0.34);
    realm.flash(x, 0.8, z, '#ffe2b0', 0.9);
    for (let k = 1; k < 4; k++) realm.ripple(x, z, k * 1.4, 0.35 + k * 0.14);
    stage.sfx('impact', 1);
    if (prey) havoc.batter(prey, MIGHT * force, 'crushed');
    wound({ x, z }, reach, 16 * force);
    havoc.sweep(x, z, reach, 'crushed', 0.22);
    havoc.rout(x, z, 8);
    stage.smite(x, z, reach, 'titan', clan);
  };

  const decide = () => {
    foe = nearestFoe(arena.bodies, body, clan, THROWING_RANGE);
    if (foe && !homeward) {
      const far = Math.hypot(foe.x - body.x, foe.z - body.z);
      prey = null;
      if (foe.y > 2.6) return enter('hurling');
      if (far < 3.6 + foe.girth * 0.4) return enter('slamming');
      if (far < SIGHT) {
        if (setOut(foe, foe, 2.2)) return;
        return enter('slamming');
      }
    }
    if (assault > ASSAULT || havoc.spent) homeward = true;
    if (homeward) {
      if (Math.hypot(site.at.x - body.x, site.at.z - body.z) > 0.8 && setOut(site.at, site.at, 0.05)) return;
      return enter('settling');
    }
    prey = worthiest(havoc.targets, body);
    if (!prey) {
      homeward = true;
      return;
    }
    const over = { x: prey.cx, z: prey.cz }, halt = prey.size * 0.5 + 1.45;
    if (Math.hypot(over.x - body.x, over.z - body.z) <= halt + 0.5) {
      if (assault < 0) assault = 0;
      return enter(realm.chance(0.45) ? 'kicking' : 'slamming');
    }
    if (!setOut({ x: realm.wx(prey.entry.i), z: realm.wz(prey.entry.j) }, over, halt)) enter('slamming');
  };

  const moods: Record<Mood, (dt: number) => void> = {
    waking(dt) {
      const strain = ramp(since, 0.6, BREAKS_FREE) * (1 - ramp(since, BREAKS_FREE, BREAKS_FREE + 0.4)), spread = ramp(since, BREAKS_FREE - 0.1, BREAKS_FREE + 0.45) * (1 - ramp(since, 4.4, WAKING));
      Object.assign(aim, NEUTRAL);
      titan.lids.visible = since < 0.5;
      aim.chestPitch = 0.1 + strain * 0.32 - spread * 0.42;
      aim.chestRoll = Math.sin(age * 21) * 0.035 * strain;
      aim.headPitch = mix(0.4, 0, ramp(since, 0, 0.8)) + strain * 0.2 - spread * 0.6;
      aim.leftHandX = 0.94 + spread * 0.75;
      aim.rightHandX = -0.94 - spread * 0.75;
      aim.leftHandY = aim.rightHandY = 0.6 + spread * 1.35;
      flare = Math.max(flare, spread * 1.6);
      if (since < BREAKS_FREE) {
        for (const plank of planks) plank.body.rotation.z = plank.turn.z + Math.sin(age * 34 + plank.vx * 9) * 0.02 * strain;
        if (realm.chance(dt * 9)) dust(body.x + realm.rr(-1.4, 1.4), body.z + realm.rr(-1.4, 1.4), 5, 0.8);
        realm.shake(0.05 * strain);
      } else {
        if (!struck) {
          struck = true;
          stage.sfx('roar', 1);
          stage.sfx('impact', 1);
          realm.shake(0.6);
          realm.flash(body.x, 4.5, body.z, '#aef4ff', 1.3);
          dust(body.x, body.z, 60, 4);
          for (let k = 1; k < 4; k++) realm.ripple(body.x, body.z, k * 2.6, 0.5 + k * 0.2);
          stage.witness('titan', body.x, body.z, 14);
        }
        const flying = since - BREAKS_FREE, drop = 9;
        for (const plank of planks) {
          if (!plank.body.visible) continue;
          plank.vy -= drop * dt;
          plank.body.position.x += plank.vx * dt;
          plank.body.position.y += plank.vy * dt;
          plank.body.position.z += plank.vz * dt;
          plank.body.rotation.z += plank.spin * dt;
          plank.body.rotation.x += plank.spin * 0.7 * dt;
          if (flying < 1.7 && plank.body.position.y > -3.6) continue;
          plank.body.visible = false;
          dust(body.x + plank.vx * flying, body.z + plank.vz * flying, 9, 1.4);
        }
      }
      if (since >= WAKING) decide();
    },
    deciding(dt) {
      Object.assign(aim, NEUTRAL);
      if (since > 0.25 + dt) decide();
    },
    marching(dt) {
      const left = track.length - walked, pace = PACE * tread(gait, walked) * (0.35 + 0.65 * Math.min(ramp(walked, -0.4, 1.8), ramp(left, -0.2, 1.6)));
      const next = Math.min(track.length, walked + pace * dt);
      stompsBetween(gait, walked, next, stomp);
      walked = next;
      track.at(walked, spot);
      track.headingAt(walked, ahead);
      root.position.set(spot.x, Math.max(0, root.position.y - dt * 0.2), spot.z);
      turnTo(Math.atan2(ahead.x, ahead.z), dt * 3.4);
      strideStance(track, walked, heading, root.position, SIZE, aim);
      const gone = !homeward && ((prey?.scrapped) || (foe && !foe.alive));
      const ambushed = !homeward && !foe && nearestFoe(arena.bodies, body, clan, SIGHT);
      const beset = !homeward && nearestFoe(arena.bodies, body, clan, 3.3);
      if (walked >= track.length || gone || beset || (ambushed && since > 1)) enter('deciding');
    },
    slamming(dt) {
      const goal = foe?.alive ? foe : prey ? { x: prey.cx, z: prey.cz } : null;
      if (goal) turnTo(facing(goal), dt * 5);
      const up = ramp(since, 0, 0.82) * (1 - ramp(since, 0.95, SLAM.lands)), down = ramp(since, 0.95, SLAM.lands) * (1 - ramp(since, 1.45, SLAM.length));
      Object.assign(aim, NEUTRAL);
      aim.leftHandX = 0.42 + (1 - Math.max(up, down)) * 0.55;
      aim.rightHandX = -aim.leftHandX;
      aim.leftHandY = aim.rightHandY = mix(mix(0.7, 2.75, up), 0.12, down);
      aim.leftHandZ = aim.rightHandZ = mix(0.16, 0.2, up) + down * 0.85;
      aim.chestPitch = 0.1 - up * 0.42 + down * 0.78;
      aim.hipY = 0.82 - down * 0.22;
      aim.hipZ = down * 0.1;
      aim.headPitch = -up * 0.3 + down * 0.05;
      aim.leftFootZ = 0.18;
      aim.rightFootZ = -0.18;
      flare = Math.max(flare, up * 0.7);
      if (!struck && since >= SLAM.lands) land(1.25, 2);
      if (since >= SLAM.length) enter('deciding');
    },
    kicking(dt) {
      if (prey) turnTo(facing({ x: prey.cx, z: prey.cz }), dt * 5);
      const back = ramp(since, 0, 0.6) * (1 - ramp(since, 0.66, KICK.lands)), through = ramp(since, 0.66, KICK.lands) * (1 - ramp(since, 1.05, KICK.length));
      Object.assign(aim, NEUTRAL);
      aim.rightFootZ = -back * 0.6 + through * 0.86;
      aim.rightFootY = back * 0.34 + through * 0.36;
      aim.hipX = 0.12 * Math.max(back, through);
      aim.hipPitch = back * 0.18 - through * 0.22;
      aim.chestPitch = 0.12 + back * 0.2 - through * 0.12;
      aim.leftHandZ = 0.16 + through * 0.4 - back * 0.4;
      aim.rightHandZ = 0.16 - through * 0.5 + back * 0.4;
      if (!struck && since >= KICK.lands) land(1, 1.6);
      if (since >= KICK.length) enter('deciding');
    },
    hurling(dt) {
      if (foe) turnTo(facing(foe), dt * 5);
      const stoop = ramp(since, 0, 0.6) * (1 - ramp(since, 0.66, 1.05)), aloft = ramp(since, 0.62, 1.1) * (1 - ramp(since, 1.28, HURL.looses)), follow = ramp(since, 1.28, HURL.looses) * (1 - ramp(since, 1.8, HURL.length));
      Object.assign(aim, NEUTRAL);
      aim.chestPitch = 0.1 + stoop * 0.75 - aloft * 0.35 + follow * 0.4;
      aim.hipY = 0.82 - stoop * 0.2;
      aim.rightHandX = -0.8 + follow * 0.3;
      aim.rightHandY = mix(mix(0.7, 0.14, stoop), 2.7, aloft) + follow * 0.7;
      aim.rightHandZ = 0.16 + stoop * 0.55 - aloft * 0.45 + follow * 0.95;
      aim.leftHandX = 1 + aloft * 0.4;
      aim.leftHandY = 0.72 + aloft * 0.9;
      aim.headPitch = -aloft * 0.4;
      aim.leftFootZ = 0.24;
      aim.rightFootZ = -0.24;
      if (since > HURL.lifts && !struck) {
        titan.rightHand.getWorldPosition(fist);
        boulder.visible = true;
        boulder.position.set(fist.x, fist.y - 0.35, fist.z);
      }
      if (since >= HURL.looses && !struck) {
        struck = true;
        if (foe?.alive) {
          const from = { x: boulder.position.x, y: boulder.position.y, z: boulder.position.z };
          rock = { from, ...lobbed(from, foe, HURL.flight, HURL.gravity), t: 0, at: foe };
          stage.sfx('whistle', 0.5);
        } else boulder.visible = false;
      }
      if (since >= HURL.length) enter('deciding');
    },
    settling(dt) {
      turnTo(site.face, dt * 3);
      Object.assign(aim, NEUTRAL);
      const rest = ramp(since, 0.4, 3);
      root.position.x += (site.at.x - root.position.x) * Math.min(1, dt * 2);
      root.position.z += (site.at.z - root.position.z) * Math.min(1, dt * 2);
      root.position.y += (0.14 - root.position.y) * Math.min(1, dt * 2);
      aim.headPitch = rest * 0.42;
      aim.leftHandX = 0.94;
      aim.rightHandX = -0.94;
      aim.leftHandY = aim.rightHandY = 0.6;
      titan.lids.visible = since > 2.6;
      if (since > 4) done = true;
    },
    falling() {
      const kneel = ramp(since, 0, 1.1), slump = ramp(since, 1.2, 2.3);
      Object.assign(aim, NEUTRAL);
      aim.hipY = 0.82 - kneel * 0.38;
      aim.leftFootZ = 0.3 * kneel;
      aim.rightFootZ = -0.55 * kneel;
      aim.chestPitch = 0.1 + kneel * 0.25 + slump * 0.6;
      aim.chestRoll = kneel * 0.12;
      aim.headPitch = slump * 0.4;
      aim.leftHandZ = aim.rightHandZ = 0.16 + kneel * 0.5;
      aim.leftHandY = aim.rightHandY = mix(0.72, 0.15, kneel);
      if (since < 2.6) return;
      shatter();
      enter('rubble');
    },
    rubble(dt) {
      tumble(dt);
      if (since > RUBBLE) done = true;
    },
  };

  const shatter = () => {
    root.visible = false;
    rubble.visible = true;
    site.shattered = true;
    for (let k = 0; k < ROCKS; k++) {
      const a = k * 2.4, out = realm.rr(0.1, 1.5);
      falling.set([body.x + Math.sin(a) * out, realm.rr(0.4, 5.2), body.z + Math.cos(a) * out, Math.sin(a) * realm.rr(0.3, 2.2), realm.rr(0, 2.5), Math.cos(a) * realm.rr(0.3, 2.2), realm.rr(0.22, 0.72), realm.rr(0, 6), realm.rr(-4, 4)], k * 9);
    }
    dust(body.x, body.z, 80, 4.5);
    realm.emit(body.x, 2.4, body.z, { n: Math.ceil(40 * few), color: ['#9ff5ff', '#ffffff', '#5c9a48'], spread: 1.4, v: 2.2, vy: [1, 4.5], size: 0.12, life: [0.9, 2], grav: 3, glow: true, sy: 2 });
    realm.shake(0.75);
    realm.flash(body.x, 2.5, body.z, '#aef4ff', 1.2);
    stage.sfx('impact', 1);
    stage.sfx('rumble', 1);
    garden.sprout(body.x, body.z, 40, 2.6);
    havoc.sweep(body.x, body.z, 1.6, 'crushed', 0.1);
  };
  const tumble = (dt: number) => {
    const sinking = ramp(since, RUBBLE - 3, RUBBLE);
    for (let k = 0; k < ROCKS; k++) {
      const f = k * 9, size = falling[f + 6], floor = size * 0.5;
      falling[f + 4] -= 10 * dt;
      for (const n of [0, 1, 2]) falling[f + n] += falling[f + 3 + n] * dt;
      falling[f + 7] += falling[f + 8] * dt;
      if (falling[f + 1] < floor) {
        falling[f + 1] = floor;
        falling[f + 4] = Math.abs(falling[f + 4]) > 1.4 ? -falling[f + 4] * 0.3 : 0;
        for (const n of [3, 5, 8]) falling[f + n] *= 0.5;
      }
      place.compose(where.set(falling[f], falling[f + 1] - sinking * size * 2.2, falling[f + 2]), spin.setFromAxisAngle(axis, falling[f + 7]), big.set(size, size * 0.8, size * 0.92));
      rubble.setMatrixAt(k, place);
    }
    rubble.instanceMatrix.needsUpdate = true;
  };
  const flyRock = (dt: number) => {
    if (!rock) return;
    rock.t += dt;
    const { from, t, at } = rock, home = clamp01(t / HURL.flight) ** 2, dx = at.x - (from.x + rock.vx * HURL.flight), dy = at.y - (from.y + rock.vy * HURL.flight - HURL.gravity * HURL.flight ** 2 / 2), dz = at.z - (from.z + rock.vz * HURL.flight);
    boulder.position.set(from.x + rock.vx * t + dx * home, from.y + rock.vy * t - HURL.gravity * t * t / 2 + dy * home, from.z + rock.vz * t + dz * home);
    boulder.rotation.x += dt * 9;
    boulder.rotation.y += dt * 5;
    if (t < HURL.flight) return;
    const { x, y, z } = boulder.position;
    if (at.alive) at.hp -= 19;
    realm.emit(x, y, z, { n: Math.ceil(34 * few), color: ['#8c877c', '#a8a192', '#67635b'], v: 3, vy: [0, 3.5], size: 0.2, life: [0.7, 1.4], grav: 8, spin: 7 });
    realm.flash(x, y, z, '#ffe6bc', 1.8);
    realm.shake(0.3);
    stage.sfx('impact', 1);
    boulder.visible = false;
    rock = null;
  };

  const advance = (dt: number) => {
    since += dt;
    age += dt;
    if (assault >= 0) assault += dt;
    body.x = root.position.x;
    body.z = root.position.z;
    if (body.hp < lastHp - 0.01) {
      flare = Math.max(flare, 0.5);
      lastHp = body.hp;
    }
    if (mood !== 'falling' && mood !== 'rubble' && (body.hp <= 0 || clan.fallen)) {
      arena.dismiss(body);
      stage.sfx('roar', 0.7);
      enter('falling');
    }
    moods[mood](dt);
    grumble -= dt;
    if (grumble < 0 && assault >= 0 && body.alive) {
      grumble = 11;
      stage.sfx('roar', 0.5);
      flare = 1;
    }
    if (body.alive && assault >= 0 && !homeward) havoc.rally(body, dt);
    havoc.update(dt);
    flyRock(dt);
    garden.update(dt);
    if (!root.visible) return;
    easeStance(stance, aim, dt * (mood === 'slamming' || mood === 'kicking' || mood === 'hurling' ? 2.6 : 1), mood === 'marching' ? walked : null);
    titan.shape(stance);
    flare = Math.max(0, flare - dt * 0.9);
    const life = mood === 'falling' ? (1 - ramp(since, 0.5, 2.4)) * (0.6 + 0.4 * Math.sin(age * 26)) : mood === 'settling' ? 1 - ramp(since, 0.6, 3) : 0.75 + 0.2 * Math.sin(age * 2.4);
    titan.kindle(life + flare + realm.nightF * 0.25);
    hill.gleam(life + flare);
    titan.perch(age, mood === 'marching' ? 1 : mood === 'settling' ? ramp(since, 1, 3) : 0.35);
  };

  if (realm.touring) realm.cine(WAKING + 3, 8, 0, 0, body);
  stage.sfx('rumble', 1);

  return {
    update(dt) {
      for (let left = dt; left > 0 && !done; left -= 0.05) advance(Math.min(left, 0.05));
      return done;
    },
    dispose() {
      arena.dismiss(body);
      havoc.close();
      for (const { body: plank, home, turn } of planks) {
        plank.position.copy(home);
        plank.rotation.copy(turn);
      }
      root.visible = true;
      root.position.set(site.at.x, 0.14, site.at.z);
      root.rotation.y = site.face;
      kit.clear();
    },
  };
}
