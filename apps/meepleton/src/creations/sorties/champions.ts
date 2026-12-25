import type * as Three from 'three';
import { openKit } from '../../beasts/kit.ts';
import { layTrack, mix, ramp, type Spot, type Track } from '../../beasts/track.ts';
import { strikeBolt } from '../../battle/bolt.ts';
import type { Actor } from '../../contracts.ts';
import type { Building, Point } from '../../realm.ts';
import { openWorkshop } from '../craft.ts';
import { nearestFoe, worthiest } from '../havoc.ts';
import { type Body, openRampage } from '../rampage.ts';
import { haltBefore, planWay } from '../routes.ts';
import type { Sortie } from '../sortie.ts';
import { HERO_SIZE, type Oath } from '../works/oath.ts';
import type { Plate } from '../works/plate.ts';

type Hero = {
  body: Body;
  rig: Plate;
  halo: Three.Sprite;
  size: number;
  due: number;
  struck: boolean;
  face: number;
  gait: number;
  striding: boolean;
  way: Point[];
  leg: number;
  prey: Building | null;
  foe: Body | null;
  swing: number;
  landed: boolean;
  calling: number;
  rest: number;
  file: Point;
  fell: number;
  look: number;
};

const COMPANY: readonly { x: number; z: number; size: number; due: number; hp: number }[] = [
  { x: 0, z: 0, size: 1.25, due: 1.3, hp: 30 },
  { x: -1.25, z: -1.15, size: 1.12, due: 1.9, hp: 24 },
  { x: 1.25, z: -1.15, size: 1.12, due: 2.4, hp: 24 },
  { x: -2.5, z: -2.4, size: 0.86, due: 3, hp: 16 },
  { x: 2.5, z: -2.4, size: 0.86, due: 3.25, hp: 16 },
  { x: -0.95, z: -2.6, size: 0.86, due: 3.5, hp: 16 },
  { x: 0.95, z: -2.6, size: 0.86, due: 3.75, hp: 16 },
];
const SUITS = [1, 0, 2], MUSTERED = 6, MARCH = 1.9, CHARGE = 2.7, ASSAULT = 62, SIGHT = 9, CALLING_RANGE = 13, ASCENT = 3.4;
const SWING = 1.05, IMPACT = 0.6, CALL = 1.9, CALLS_AT = 1.05, HOLY = '#ffd27a';
const SPARKS = ['#ffffff', '#fff1c0', HOLY];

export function sendTheOath({ realm, stage, clan, against, site, arena, name }: Sortie, oath: Oath): Actor {
  const { THREE } = realm, kit = openKit(realm), shop = openWorkshop(realm, kit, clan.livery), havoc = openRampage(realm, stage, clan, against, name), few = realm.reduced ? 0.35 : 1;
  const strikes = new Set<Actor>(), leader: Point & { face: number } = { ...site.at, face: site.face }, spot: Spot = { x: 0, y: 0, z: 0 }, ahead: Spot = { x: 0, y: 0, z: 0 };
  const shaftPaint = kit.own(new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })), shaftGeo = kit.own(new THREE.CylinderGeometry(0.42, 0.62, 16, 12, 1, true).translate(0, 8, 0));
  const company = COMPANY.map(({ x, z, size, due, hp }, k): Hero => {
    const stand = k < SUITS.length ? oath.stands[SUITS[k]] : null, a = site.face + (k - 4.5) * 0.7, at = stand ?? { x: site.at.x + Math.sin(a) * 3.3, z: site.at.z + Math.cos(a) * 3.3 }, rig = oath.armoury.suit();
    kit.show(rig.root);
    rig.root.visible = false;
    rig.soul.visible = true;
    return {
      body: { ...at, y: 1, hp, full: hp, alive: true, clan, girth: 0.6, kind: 'champions' }, rig, size: HERO_SIZE * size, due, halo: shop.halo(rig.root, HOLY, 2.2, [0, 0.75, 0]),
      struck: false, face: site.face, gait: k * 0.4, striding: false, way: [], leg: 0, prey: null, foe: null, swing: 0, landed: true, calling: 0, rest: realm.rr(0, 0.4), file: { x, z }, fell: 0, look: 0,
    };
  });
  const shafts = company.map(() => {
    const shaft = kit.show(new THREE.Mesh(shaftGeo, shaftPaint));
    shaft.visible = false;
    return shaft;
  });
  let age = 0, assault = -1, ascending = -1, track: Track | null = null, walked = 0, beat = 0, omen = 0, done = false;

  const standing = () => company.filter((hero) => hero.struck && hero.body.alive);
  const strike = (x: number, z: number) => strikes.add(strikeBolt(realm, stage, x, z, HOLY));
  const sparkle = (x: number, y: number, z: number, n: number, v: number) => realm.emit(x, y, z, { n: Math.ceil(n * few), color: SPARKS, v, vy: [0.6, 3], size: 0.08, life: [0.3, 0.9], glow: true, spread: 0.2, grav: 5 });

  const descend = (hero: Hero, k: number) => {
    hero.struck = true;
    arena.enlist(hero.body);
    strike(hero.body.x, hero.body.z);
    if (k < SUITS.length) oath.suits[SUITS[k]].root.visible = false;
    hero.rig.root.visible = true;
    sparkle(hero.body.x, 1, hero.body.z, 40, 2.8);
    if (k === 0) stage.sfx('arrive', 1);
    if (k === 2) stage.witness('champions', site.at.x, site.at.z, 13);
  };
  const walk = (hero: Hero, dt: number, pace: number): boolean => {
    const { body, way } = hero;
    let left = pace * dt;
    while (hero.leg < way.length && left > 0) {
      const mark = way[hero.leg], dx = mark.x - body.x, dz = mark.z - body.z, far = Math.hypot(dx, dz);
      if (far > 0.02) hero.face = Math.atan2(dx, dz);
      const step = Math.min(left, far);
      if (far > 1e-4) {
        body.x += (dx / far) * step;
        body.z += (dz / far) * step;
      }
      left -= step;
      hero.striding = true;
      if (step >= far - 1e-4) hero.leg++;
    }
    return hero.leg >= way.length;
  };
  const headFor = (hero: Hero, to: Point, over: Point, halt: number) => {
    hero.way = haltBefore(planWay(realm, hero.body, to, true), over, halt);
    hero.leg = 1;
  };
  const choose = (hero: Hero) => {
    const { body } = hero;
    hero.foe = nearestFoe(arena.bodies, body, clan, CALLING_RANGE);
    hero.prey = null;
    if (hero.foe) {
      const far = Math.hypot(hero.foe.x - body.x, hero.foe.z - body.z);
      if (hero.foe.y > 2.4 && hero.foe.kind === 'dragon') hero.calling = 0.001;
      else if (far < SIGHT || hero.foe.kind !== 'bonehost') headFor(hero, hero.foe, hero.foe, hero.foe.girth * 0.5 + 0.7);
      else hero.foe = null;
      if (hero.foe) return;
    }
    const busy = new Map<Building, number>();
    for (const other of company) if (other.prey) busy.set(other.prey, (busy.get(other.prey) ?? 0) + 1);
    hero.prey = worthiest(havoc.targets.filter((b) => (busy.get(b) ?? 0) < 2 + b.size), body);
    if (hero.prey) headFor(hero, { x: realm.wx(hero.prey.entry.i), z: realm.wz(hero.prey.entry.j) }, { x: hero.prey.cx, z: hero.prey.cz }, hero.prey.size * 0.5 + 0.55);
  };
  const blow = (hero: Hero) => {
    hero.landed = true;
    const { body, prey } = hero, x = body.x + Math.sin(hero.face) * 0.95, z = body.z + Math.cos(hero.face) * 0.95, weight = hero.size / HERO_SIZE;
    realm.flash(x, 0.9, z, HOLY, 0.8 + realm.nightF * 0.8);
    realm.shake(0.07 * weight);
    realm.ripple(x, z, 1.5 * weight, 0.4);
    sparkle(x, 0.4, z, 16, 2.2);
    stage.sfx('clash', 0.7);
    let met = 0;
    for (const other of arena.bodies) {
      if (other.clan === clan || !other.alive || other.y > 3.4 || Math.hypot(other.x - x, other.z - z) > other.girth * 0.5 + 0.62) continue;
      other.hp -= 5.5 * weight;
      if (++met >= (weight > 1 ? 2 : 1)) break;
    }
    if (met) return;
    if (prey && !prey.scrapped) havoc.batter(prey, 0.3 * weight, 'blade');
    havoc.sweep(x, z, 0.95, 'blade', 0.16);
    havoc.rout(x, z, 5.5);
  };
  const serve = (hero: Hero, dt: number) => {
    hero.striding = false;
    const { body } = hero;
    if (hero.calling > 0) {
      const was = hero.calling;
      hero.calling += dt;
      if (hero.foe?.alive) hero.face = Math.atan2(hero.foe.x - body.x, hero.foe.z - body.z);
      if (was < CALLS_AT && hero.calling >= CALLS_AT && hero.foe?.alive) {
        strike(hero.foe.x, hero.foe.z);
        hero.foe.hp -= 7;
        realm.flash(hero.foe.x, hero.foe.y, hero.foe.z, HOLY, 2);
      }
      if (hero.calling >= CALL) {
        hero.calling = 0;
        hero.rest = realm.rr(0.5, 1.5);
      }
      return;
    }
    if (hero.swing > 0) {
      const was = hero.swing;
      hero.swing += dt;
      if (was < IMPACT && hero.swing >= IMPACT) blow(hero);
      if (hero.swing >= SWING) {
        hero.swing = 0;
        hero.rest = realm.rr(0.05, 0.35);
      }
      return;
    }
    hero.rest -= dt;
    if (hero.rest > 0) return;
    hero.look -= dt;
    if (hero.look < 0 && !hero.foe) {
      hero.look = 0.5;
      if (nearestFoe(arena.bodies, body, clan, SIGHT)) hero.prey = null;
    }
    if ((hero.foe && !hero.foe.alive) || (hero.prey?.scrapped) || (!hero.foe && !hero.prey)) choose(hero);
    if (!hero.foe && !hero.prey) {
      hero.rest = 0.6;
      return;
    }
    if (hero.foe) {
      hero.foe = nearestFoe(arena.bodies, body, clan, SIGHT) ?? hero.foe;
      hero.way = [hero.foe];
      hero.leg = 0;
    }
    const mark = hero.foe ?? { x: hero.prey.cx, z: hero.prey.cz }, reach = (hero.foe ? hero.foe.girth * 0.5 + 0.95 : hero.prey.size * 0.5 + 0.9);
    const arrived = walk(hero, dt, CHARGE), far = Math.hypot(mark.x - body.x, mark.z - body.z);
    if (far > reach + 0.5 && !arrived) return;
    if (hero.foe && far > reach + 0.6) {
      choose(hero);
      hero.rest = 0.15;
      return;
    }
    hero.face = Math.atan2(mark.x - body.x, mark.z - body.z);
    hero.swing = 0.001;
    if (!hero.foe && nearestFoe(arena.bodies, body, clan, SIGHT)) hero.prey = null;
  };
  const parade = (dt: number) => {
    if (!track) {
      const town = { x: realm.wx(against.i), z: realm.wz(against.j) }, way = haltBefore(planWay(realm, leader, town, true), town, 8);
      track = layTrack((way.length > 1 ? way : [leader, { x: leader.x + Math.sin(leader.face) * 0.5, z: leader.z + Math.cos(leader.face) * 0.5 }]).map((p) => ({ x: p.x, y: 0, z: p.z })));
      stage.sfx('horn', 0.6);
    }
    walked = Math.min(track.length, walked + MARCH * dt * ramp(age, MUSTERED, MUSTERED + 1.5));
    track.at(walked, spot);
    track.headingAt(walked, ahead);
    leader.x = spot.x;
    leader.z = spot.z;
    leader.face += Math.atan2(Math.sin(Math.atan2(ahead.x, ahead.z) - leader.face), Math.cos(Math.atan2(ahead.x, ahead.z) - leader.face)) * Math.min(1, dt * 2);
    const sin = Math.sin(leader.face), cos = Math.cos(leader.face);
    for (const hero of standing()) {
      hero.striding = false;
      hero.way = [{ x: leader.x + hero.file.x * cos + hero.file.z * sin, z: leader.z - hero.file.x * sin + hero.file.z * cos }];
      hero.leg = 0;
      const lag = Math.hypot(hero.way[0].x - hero.body.x, hero.way[0].z - hero.body.z);
      walk(hero, dt, Math.min(CHARGE * 1.2, lag * 2.4));
      hero.striding = lag > 0.05;
      hero.face = leader.face;
    }
    beat -= dt;
    if (beat < 0) {
      beat = 0.44;
      stage.sfx('step', 0.55);
      realm.shake(0.025);
      for (const { body } of standing()) realm.emit(body.x, 0.04, body.z, { n: 2, color: ['#fff1c0', '#b7a88f'], v: 0.5, vy: [0.1, 0.5], size: 0.05, life: [0.3, 0.6] });
    }
    if (walked >= track.length || nearestFoe(arena.bodies, leader, clan, SIGHT)) {
      assault = 0;
      stage.sfx('horn', 0.9);
      for (const hero of company) hero.rest = realm.rr(0, 0.5);
    }
  };
  const perish = (hero: Hero) => {
    arena.dismiss(hero.body);
    hero.fell = 0.001;
    const { x, z } = hero.body;
    sparkle(x, 1, z, 46, 3);
    realm.emit(x, 0.8, z, { n: Math.ceil(16 * few), color: ['#b98a35', '#dcb863', clan.livery.primary], v: 2, vy: [1.5, 3.6], size: 0.16, life: [0.9, 1.6], grav: 8, spin: 8 });
    realm.flash(x, 1.4, z, HOLY, 1.8);
    stage.sfx('clash', 1);
  };
  const pose = (hero: Hero, dt: number) => {
    const { rig, body, size } = hero, { root } = rig, turn = hero.face - root.rotation.y, rise = ramp(age, hero.due, hero.due + 1.1), lift = ascending < 0 ? 0 : Math.max(0, ascending - 0.7) ** 2.2 * 2.6;
    root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 9);
    if (hero.striding) hero.gait += dt * (assault < 0 ? 7.14 : 9.5);
    const step = hero.striding ? Math.sin(hero.gait) : 0, bob = hero.striding ? Math.abs(Math.cos(hero.gait)) * 0.04 : Math.sin(age * 1.8 + hero.due * 5) * 0.008, sunk = hero.fell > 0 ? ramp(hero.fell, 0, 0.5) : 0, falls = age < hero.due + 0.5 ? 0.34 : 0;
    root.position.set(body.x, lift + falls * (1 - ramp(age, hero.due + 0.2, hero.due + 0.5)), body.z);
    root.scale.setScalar(Math.max(0.001, size * (1 - sunk) * (ascending < 0 ? 1 : 1 - ramp(ascending, ASCENT - 0.6, ASCENT))));
    rig.body.position.y = bob - (1 - rise) * 0.06;
    const raised = hero.calling > 0 ? ramp(hero.calling, 0, 0.5) * (1 - ramp(hero.calling, 1.4, CALL)) : ascending >= 0 ? ramp(ascending, 0, 0.5) : ramp(age, 4.4, 4.9) * (1 - ramp(age, 5.6, MUSTERED));
    const wind = hero.swing > 0 ? ramp(hero.swing, 0, 0.42) * (1 - ramp(hero.swing, 0.44, IMPACT)) : 0, through = hero.swing > 0 ? ramp(hero.swing, 0.46, IMPACT) * (1 - ramp(hero.swing, 0.75, SWING)) : 0;
    rig.arm.rotation.set(-0.12 - wind * 2.3 + through * 1.55 + step * 0.12, 0, -raised * 0.12);
    rig.arm.position.y = 0.56 + raised * 0.42;
    rig.body.rotation.set((1 - rise) * 0.35 + through * 0.38 - wind * 0.2 + (hero.striding ? 0.09 : 0), through * 0.25 - wind * 0.3, step * 0.04);
    rig.legs[0].rotation.x = step * 0.62 - through * 0.5;
    rig.legs[1].rotation.x = -step * 0.62 + through * 0.4;
    rig.cape.rotation.x = 0.12 + (hero.striding ? 0.4 + Math.abs(step) * 0.12 : Math.sin(age * 1.6 + hero.due) * 0.05) + lift * 0.05;
    hero.halo.material.opacity = rise * (0.12 + realm.nightF * 0.4) + raised * 0.35 + Number(hero.fell > 0) * 0.5 * (1 - sunk);
    root.visible = sunk < 0.999;
  };

  const advance = (dt: number) => {
    age += dt;
    if (age > 0.5 && age - dt <= 0.5) {
      strike(site.at.x, site.at.z);
      realm.bolt();
      realm.shake(0.5);
    }
    company.forEach((hero, k) => {
      if (!hero.struck && age >= hero.due) descend(hero, k);
      if (hero.struck && hero.body.alive && (hero.body.hp <= 0 || clan.fallen)) perish(hero);
      if (hero.fell > 0) hero.fell += dt;
    });
    havoc.update(dt);
    if (ascending >= 0) {
      ascending += dt;
      if (ascending > ASCENT) done = true;
      return;
    }
    if (age < MUSTERED) return;
    const left = standing();
    if (assault < 0) parade(dt);
    else {
      assault += dt;
      for (const hero of left) serve(hero, dt);
      if (left.length) havoc.rally(left[Math.floor(age / 3) % left.length].body, dt);
      if (assault > ASSAULT || (havoc.spent && !nearestFoe(arena.bodies, left[0]?.body ?? leader, clan, 20))) {
        ascending = 0;
        stage.sfx('arrive', 0.8);
        for (const hero of left) {
          hero.striding = false;
          hero.swing = hero.calling = 0;
          realm.flash(hero.body.x, 1.6, hero.body.z, HOLY, 1.6);
          realm.ripple(hero.body.x, hero.body.z, 2, 0.8);
        }
      }
    }
    if (!left.length) {
      ascending = ASCENT - 1.2;
      stage.sfx('denied', 0.6);
    }
  };

  if (realm.touring) realm.cine(8, 7, site.at.x, site.at.z);

  return {
    update(dt, raw, now) {
      if (done) return true;
      for (const bolt of strikes) if (bolt.update(dt, raw, now)) strikes.delete(bolt);
      for (let left = dt; left > 0 && !done; left -= 0.05) advance(Math.min(left, 0.05));
      for (const hero of company) if (hero.struck) pose(hero, dt);
      const charge = ramp(age, 0, 0.6) * (1 - ramp(age, 4.5, 6.5));
      oath.call(charge * 1.4);
      omen = mix(omen, charge * 0.7, Math.min(1, dt * 3));
      if (age < 9) realm.setOmen(omen);
      shaftPaint.opacity = ascending < 0 ? 0 : ramp(ascending, 0, 0.4) * (1 - ramp(ascending, ASCENT - 0.8, ASCENT)) * 0.15;
      company.forEach(({ body }, k) => {
        shafts[k].visible = ascending >= 0 && body.alive;
        shafts[k].position.set(body.x, 0, body.z);
      });
      return done;
    },
    dispose() {
      for (const { body } of company) arena.dismiss(body);
      for (const bolt of strikes) bolt.dispose();
      strikes.clear();
      for (const suit of oath.suits) suit.root.visible = true;
      oath.call(0);
      realm.setOmen(0);
      havoc.close();
      kit.clear();
    },
  };
}
