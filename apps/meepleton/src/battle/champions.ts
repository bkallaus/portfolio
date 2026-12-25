import type * as Three from 'three';
import type { Actor, Battle, Raider, Stage } from '../contracts.ts';
import type { Point, Realm } from '../realm.ts';
import { assignTargets } from './assign.ts';
import { gatherCrowd, type Show } from './audience.ts';
import { strikeBolt } from './bolt.ts';
import { CHAMPION_SCALE, championForge, type ChampionRig } from './championModel.ts';
import { glowMaterial } from './halo.ts';
import { lineUp, paradeGround } from './parade.ts';
import { followTrail, plotTrail } from './trail.ts';

type Champion = Point & {
  face: number;
  rig: ChampionRig;
  aura: Three.Sprite;
  column: Three.Mesh;
  due: number;
  struck: boolean;
  post: Point;
  posted: boolean;
  quarry: Raider | null;
  bound: Point | null;
  marks: Point[];
  leg: number;
  stale: number;
  swing: number;
  landed: boolean;
  striding: boolean;
  gait: number;
};

const COMPANY = 3, STAGGERED = 0.38, RISE = 1.1, STAY = 24, LONGEST_STAY = 45, PARADE = 10, STRIDE = 2.4;
const ARM_REACH = 0.8, BLOW_REACH = 1.45, SWING = 1, IMPACT = 0.56, SALUTE_EVERY = 5.2, SALUTE = 1.7, ASCENT = 2.7;
const ARRIVED = STAGGERED * (COMPANY - 1) + 0.3 + RISE;
const HOLY = '#ffd76a';

const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

function landingNear(realm: Realm, x: number, z: number): Point | null {
  const i = realm.tI(x), j = realm.tJ(z);
  if (realm.reached(i, j) && realm.passable(i, j)) return { x, z };
  const tile = realm.nearestReached(realm.clamp(i, 0, realm.N - 1), realm.clamp(j, 0, realm.N - 1));
  return tile && { x: realm.wx(tile[0]), z: realm.wz(tile[1]) };
}

export function callChampions(realm: Realm, stage: Stage, battle: Battle, x: number, z: number): Actor | null {
  const landing = landingNear(realm, x, z);
  if (!landing) return null;
  const { THREE, hearth } = realm, forge = championForge(realm), few = realm.reduced ? 0.35 : 1;
  const count = (n: number) => Math.ceil(n * few);

  const away = gap(landing, hearth) > 0.6 ? Math.atan2(landing.x - hearth.x, landing.z - hearth.z) : realm.az;
  const open = (at: Point) => {
    const i = realm.tI(at.x), j = realm.tJ(at.z);
    return realm.reached(i, j) && realm.passable(i, j);
  };
  const spots = lineUp(open, landing, realm.az);
  const { centre: parade, facing: attention, posts } = paradeGround(open, hearth, away) ?? { centre: landing, facing: away + Math.PI, posts: spots };

  const root = new THREE.Group();
  const auraPaint = glowMaterial(realm, HOLY, 0);
  const beam = new THREE.MeshBasicMaterial({ color: '#ffe08a', vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const show: Show = { over: false, salutes: 0 };
  const strikes = new Set<Actor>();
  realm.scene.add(root);

  const company = spots.map((spot, k): Champion => {
    const rig = forge.forge(), aura = new THREE.Sprite(auraPaint), column = new THREE.Mesh(forge.column, beam);
    aura.scale.set(2.1, 2.1, 1);
    column.visible = rig.root.visible = aura.visible = false;
    rig.root.rotation.y = realm.az;
    root.add(rig.root, aura, column);
    return {
      ...spot, face: realm.az, rig, aura, column, due: k * STAGGERED, struck: false, post: posts[k], posted: false,
      quarry: null, bound: null, marks: [], leg: 0, stale: 0, swing: 0, landed: true, striding: false, gait: 0,
    };
  });

  let age = 0, muster = 0, drill = SALUTE_EVERY - 1.2, saluting = 0, paraded = 0, ascending = -1, witnessed = false, crowded = false, disposed = false;

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    show.over = true;
    for (const strike of strikes) strike.dispose();
    strikes.clear();
    realm.scene.remove(root);
    auraPaint.dispose();
    beam.dispose();
  };

  function descend(hero: Champion, first: boolean): void {
    hero.struck = true;
    strikes.add(strikeBolt(realm, stage, hero.x, hero.z, '#ffc93a'));
    hero.rig.root.visible = hero.aura.visible = true;
    if (first) stage.sfx('arrive');
    realm.emit(hero.x, 0.1, hero.z, { n: count(20), color: ['#8f8aa3', '#c4bfd2', '#6d6880', '#fff3c4'], v: 0.7, vy: [0.3, 1.1], size: 0.2, life: [0.9, 1.7], grav: -0.25, grow: 1.2, drag: 1.5, fall: true, spread: 0.3 });
  }

  function assignQuarries(): void {
    const free = company.filter((hero) => !hero.swing);
    const perTarget = Math.max(1, Math.ceil(company.length / battle.raiders.length));
    const engaged = (raider: Raider) => company.filter((hero) => hero.swing && hero.quarry === raider).length;
    for (const hero of free) hero.quarry = null;
    for (const [hero, raider] of assignTargets(free, battle.raiders, { reach: 80, perTarget, limit: free.length, engaged })) hero.quarry = raider;
  }

  function strideTo(hero: Champion, goal: Point, halt: number, dt: number): boolean {
    hero.stale -= dt;
    let left = STRIDE * dt;
    while (left > 0 && gap(hero, goal) > halt) {
      if (hero.stale <= 0 || hero.bound !== goal || hero.leg >= hero.marks.length) {
        const trail = hero.stale <= 0 || hero.bound !== goal ? plotTrail(realm, hero, goal) : null;
        hero.bound = goal;
        hero.stale = 0.7;
        if (!trail) return false;
        hero.marks = trail;
        hero.leg = 0;
      }
      const pace = Math.min(left, 0.08, Math.max(0.01, gap(hero, goal) - halt + 0.005));
      hero.leg = followTrail(hero, hero.marks, hero.leg, pace);
      hero.striding = true;
      left -= pace;
    }
    return gap(hero, goal) <= halt;
  }

  function smash(hero: Champion): void {
    hero.landed = true;
    const { quarry } = hero, reach = 0.85, hx = hero.x + Math.sin(hero.face) * reach, hz = hero.z + Math.cos(hero.face) * reach;
    realm.flash(hx, 0.6, hz, HOLY, 0.8 + realm.nightF);
    realm.shake(0.07);
    realm.ripple(hx, hz, 0.9, 0.4);
    realm.emit(hx, 0.2, hz, { n: count(16), color: ['#ffffff', '#fff4b0', HOLY], v: 2, vy: [0.8, 2.6], size: 0.065, life: [0.2, 0.55], glow: true, spread: 0.08 });
    if (quarry?.alive && gap(hero, quarry) < BLOW_REACH) battle.hit(quarry, 2);
    else stage.sfx('clash', 0.6);
  }

  function serve(hero: Champion, dt: number): void {
    hero.striding = false;
    if (hero.swing > 0) {
      const before = hero.swing;
      hero.swing = Math.min(SWING, hero.swing + dt);
      if (!hero.landed && before < IMPACT && hero.swing >= IMPACT) smash(hero);
      if (hero.swing >= SWING) hero.swing = 0;
      return;
    }
    if (hero.quarry?.alive) {
      hero.posted = false;
      if (strideTo(hero, hero.quarry, ARM_REACH, dt)) {
        hero.face = Math.atan2(hero.quarry.x - hero.x, hero.quarry.z - hero.z);
        hero.swing = 0.001;
        hero.landed = false;
      }
      return;
    }
    if (battle.active || hero.posted) return;
    hero.posted = strideTo(hero, hero.post, 0.06, dt);
    if (hero.posted) hero.face = attention;
  }

  function parkDrill(dt: number): void {
    if (battle.active || !company.every((hero) => hero.posted)) {
      saluting = 0;
      return;
    }
    if (!crowded) {
      crowded = true;
      gatherCrowd(realm, parade, attention, show);
    }
    drill += dt;
    paraded += dt;
    const before = saluting;
    saluting = Math.max(0, saluting - dt);
    if (before > 0.35 && saluting <= 0.35) {
      stage.sfx('step', 0.7);
      for (const hero of company) realm.emit(hero.x, 0.04, hero.z, { n: count(6), color: ['#fff4b0', '#d9c49a'], v: 0.9, vy: [0.2, 0.7], size: 0.05, life: [0.25, 0.5] });
    }
    if (drill < SALUTE_EVERY) return;
    drill = 0;
    saluting = SALUTE;
    show.salutes++;
  }

  function beginAscent(): void {
    ascending = 0;
    show.over = true;
    stage.sfx('arrive', 0.7);
    for (const hero of company) {
      hero.swing = 0;
      hero.striding = false;
      hero.column.visible = true;
      realm.flash(hero.x, 1.2, hero.z, HOLY, 0.9 + realm.nightF);
      realm.ripple(hero.x, hero.z, 1.4, 0.9);
    }
  }

  function hammerAngle(hero: Champion): number {
    if (hero.swing > 0) {
      if (hero.swing < 0.42) return realm.lerp(0, -1.9, realm.smooth(hero.swing / 0.42));
      if (hero.swing < IMPACT) return realm.lerp(-1.9, 1.75, (hero.swing - 0.42) / (IMPACT - 0.42));
      return hero.swing < 0.7 ? 1.75 : realm.lerp(1.75, 0, realm.smooth((hero.swing - 0.7) / 0.3));
    }
    return hero.striding ? -0.35 + Math.sin(hero.gait) * 0.08 : 0;
  }

  function pose(hero: Champion, dt: number): void {
    const { root: stand, body, cape, hammer } = hero.rig, risen = realm.smooth(realm.clamp((age - hero.due - 0.3) / RISE, 0, 1));
    const lifted = ascending < 0 ? 0 : Math.max(0, ascending - 0.75) ** 2.4 * 3.4;
    const turn = hero.face - stand.rotation.y;
    stand.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 9);
    stand.position.set(hero.x, lifted, hero.z);
    stand.scale.setScalar(CHAMPION_SCALE * (ascending < 0 ? 1 : realm.clamp((ASCENT - ascending) / 0.5, 0.02, 1)));
    if (hero.striding) hero.gait += dt * 11;
    const step = hero.striding ? Math.sin(hero.gait) : 0, crouch = 1 - risen;
    const presenting = ascending >= 0 ? realm.clamp(ascending / 0.4, 0, 1) : realm.clamp(Math.min((SALUTE - saluting) / 0.3, (saluting - 0.3) / 0.12), 0, 1);
    const blow = hero.swing > 0 ? realm.clamp((hero.swing - 0.42) / 0.14, 0, 1) - realm.clamp((hero.swing - 0.72) / 0.28, 0, 1) : 0;
    body.position.y = Math.abs(step) * 0.05 - crouch * 0.03;
    body.scale.y = 1 - crouch * 0.38;
    body.rotation.set(crouch * 0.6 + (hero.striding ? 0.12 : 0) + blow * 0.32, 0, step * 0.07);
    hammer.rotation.set(hammerAngle(hero), 0, 0);
    hammer.position.y = 0.26 + presenting * 0.3;
    cape.rotation.x = 0.1 + (hero.striding ? 0.35 + Math.abs(step) * 0.1 : Math.sin(age * 1.7 + hero.due * 9) * 0.045) + lifted * 0.02;
    hero.aura.position.set(hero.x, 0.5 + lifted, hero.z);
    if (ascending >= 0) {
      const girth = realm.clamp(ascending / 0.3, 0.02, 1) * realm.clamp((ASCENT - ascending) / 0.7, 0.02, 1);
      hero.column.position.set(hero.x, 0, hero.z);
      hero.column.scale.set(girth, 1, girth);
      if (realm.chance(dt * 26 * few)) realm.emit(hero.x, 0.1, hero.z, { n: 1, color: ['#fff4b0', HOLY, '#ffffff'], v: 0.1, vy: [2, 4.5], size: 0.07, life: [0.6, 1.2], grav: -1, glow: true, fall: true, spread: 0.4 });
    }
  }

  return {
    update(dt, raw, now) {
      if (disposed) return true;
      for (const strike of strikes) if (strike.update(dt, raw, now)) strikes.delete(strike);
      age += dt;
      company.forEach((hero, k) => {
        if (!hero.struck && age >= hero.due) descend(hero, k === 0);
      });
      if (!witnessed && age >= ARRIVED * 0.6) {
        witnessed = true;
        stage.witness('champions', landing.x, landing.z, 8);
      }
      if (ascending >= 0) ascending += dt;
      else if (age >= ARRIVED) {
        muster -= dt;
        if (muster <= 0 && battle.raiders.length) {
          muster = 0.35;
          assignQuarries();
        }
        for (const hero of company) serve(hero, dt);
        parkDrill(dt);
        if (age >= LONGEST_STAY || (age >= STAY && paraded >= PARADE)) beginAscent();
      }
      auraPaint.opacity = realm.clamp(age / 1.2, 0, 1) * (0.1 + realm.nightF * 0.5) + (ascending >= 0 ? 0.25 : 0);
      beam.opacity = 0.42 + realm.nightF * 0.06;
      for (const hero of company) if (hero.struck) pose(hero, dt);
      if (ascending >= ASCENT) dispose();
      return disposed;
    },
    dispose,
  };
}
