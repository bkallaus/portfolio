import type { Actor, Stage } from '../contracts.ts';
import type { Realm } from '../realm.ts';
import { buildDragon, type DragonPose } from './dragonModel.ts';
import { BREATH, EMERGES_AT, FLIGHT_SECONDS, omenAt, PASSES_AT, planFlight } from './flight.ts';
import { openKit } from './kit.ts';
import { kindleStormfire, raiseWaterspout } from './stormfire.ts';
import { mix, ramp } from './track.ts';

const GLITTER = ['#8ff0ff', '#ffe08a', '#c9a4ff', '#ffffff'];
const SPRAY = ['#cfeaf8', '#8fdcf0', '#ffffff', '#5fb8dc'];
const ICE = ['#ffffff', '#dff4ff', '#a9dcf0'];
const BLESSING = ['#8fe36a', '#ffe066', '#c8ffb0'];
const BREATH_RADIUS = 5;

export function summonDragon(realm: Realm, stage: Stage): Actor {
  const kit = openKit(realm), plan = planFlight(realm.lake, realm.az), pond = realm.lake, winter = realm.seasonNow() === 3;
  const dragon = buildDragon(realm, kit, plan), stormfire = kindleStormfire(realm, kit), spout = raiseWaterspout(realm, kit, pond.x, pond.z, winter);
  const mouth = new realm.THREE.Vector3(), target = { x: 0, y: 0.1, z: 0 }, ahead = { x: 0, y: 0, z: 0 };
  const pose: DragonPose = { head: 0, t: 0, beat: 0, power: 0, raise: 0, furl: 1, gape: 0, nod: 0, charge: 0, brightness: 1 };
  const sparse = realm.reduced ? 0.3 : 1, wet = winter ? ICE : SPRAY;
  let t = 0, ended = false, scorch = 0, sparkle = 0, bubble = 0, stroke = 0;

  const ripenFields = () => {
    for (const b of realm.buildings) {
      if (b.type !== 'field' || !b.done) continue;
      b.grow = 1;
      realm.repaintField(b);
      realm.emit(b.cx, 0.3, b.cz, { n: Math.ceil(16 * sparse), color: BLESSING, spread: b.size * 0.5, v: 0.2, vy: [0.6, 1.6], size: 0.08, life: [0.8, 1.6], grav: 0.2, glow: true, fall: true });
    }
  };
  const erupt = () => {
    stage.sfx('splash', 1);
    realm.shake(0.5);
    for (let k = 0; k < 7; k++) realm.ripple(pond.x, pond.z, 1.6 + k * 0.85, 0.9 + k * 0.32);
    realm.emit(pond.x, 0.4, pond.z, { n: Math.ceil(110 * sparse), color: wet, spread: 0.9, v: 3.4, vy: [4, 11], size: 0.22, life: [0.8, 1.8], grav: 9, spin: 4, glow: true });
  };
  const moments: [number, () => void][] = [
    [0.15, () => stage.sfx('rumble', 0.9)],
    [EMERGES_AT, erupt],
    [EMERGES_AT + 0.7, () => stage.sfx('roar', 1)],
    [9, () => { stage.witness('dragon', 0, 0, 40); }],
    [BREATH.draws, () => stage.sfx('roar', 0.8)],
    [BREATH.starts, () => {
      stage.sfx('breath', 1);
      realm.shake(0.35);
    }],
    [PASSES_AT, () => {
      realm.shake(0.42);
      realm.bolt();
      ripenFields();
    }],
    [20.4, () => stage.sfx('roar', 0.45)],
    [21.5, () => {
      if (!winter) realm.setWeather('rain', 12);
      realm.after(winter ? 2 : 14, () => realm.rainbow(50));
    }],
  ];
  let upcoming = 0;

  const churn = (dt: number) => {
    const boil = t < EMERGES_AT ? ramp(t, 0.1, EMERGES_AT) : 1 - ramp(t, 3.6, 5.4);
    if (boil <= 0) return;
    bubble += dt * boil * 26;
    for (; bubble >= 1; bubble--) {
      const a = realm.rr(0, Math.PI * 2), r = realm.rr(0.2, 1.7), x = pond.x + Math.sin(a) * r, z = pond.z + Math.cos(a) * r;
      if (realm.chance(0.3)) realm.ripple(x, z, realm.rr(0.7, 2.1), realm.rr(0.6, 1.2));
      if (realm.chance(sparse)) realm.emit(x, 0.05, z, { n: 2, color: wet, v: 0.7, vy: [1, 2 + 4 * boil], size: 0.13, life: [0.4, 0.9], grav: 8, glow: true });
    }
  };
  const glitter = (dt: number) => {
    if (t < EMERGES_AT + 0.2) return;
    sparkle += dt * 46 * sparse;
    for (; sparkle >= 1; sparkle--) {
      const k = realm.ri(2, dragon.segments - 1) * 3;
      if (dragon.spine[k + 1] < 0.4) continue;
      const soaked = t < 5.5 && realm.chance(0.6);
      if (soaked) realm.emit(dragon.spine[k], dragon.spine[k + 1], dragon.spine[k + 2], { n: 2, color: wet, v: 0.5, vy: [-1, 0.5], size: 0.11, life: [0.6, 1.1], grav: 8, spread: 0.4, glow: true });
      else realm.emit(dragon.spine[k], dragon.spine[k + 1], dragon.spine[k + 2], { n: 1, color: GLITTER, v: 0.35, vy: [-0.5, 0.2], size: 0.1, life: [1, 2], grav: 0.25, glow: true, spread: 0.5, spin: 3, fall: true });
    }
  };
  const flyWings = (dt: number) => {
    const climbing = Math.max(1 - ramp(t, 4, 6), ramp(t, 18.4, 20)), diving = ramp(t, 14, 15.4) * (1 - ramp(t, 17.6, 18.6));
    pose.furl = 1 - ramp(t, 2.7, 3.7);
    pose.power = mix(mix(0.78, 1.05, climbing), 0.24, diving);
    pose.raise = mix(0.14, 0.3, diving);
    pose.beat += dt * mix(mix(0.78, 1.15, climbing), 0.55, diving);
    if (Math.floor(pose.beat) <= stroke) return;
    stroke = Math.floor(pose.beat);
    if (pose.furl < 0.5 && diving < 0.5 && t < 23) stage.sfx('wing', mix(0.5, 0.9, climbing));
  };
  const breathe = (dt: number) => {
    const drawing = ramp(t, BREATH.draws, BREATH.starts), pouring = t > BREATH.starts && t < BREATH.ends;
    pose.charge = pouring ? 1 : drawing;
    pose.brightness = 0.55 + drawing * (1 - ramp(t, BREATH.ends, BREATH.ends + 1)) * 0.8;
    const bellow = ramp(t, 2.5, 2.9) * (1 - ramp(t, 4, 4.5));
    pose.gape = Math.max(bellow, ramp(t, BREATH.starts - 0.35, BREATH.starts) * (1 - ramp(t, BREATH.ends, BREATH.ends + 0.4)), ramp(t, 20.3, 20.6) * (1 - ramp(t, 21.4, 21.8)));
    pose.nod = -0.32 * ramp(t, BREATH.draws, BREATH.starts - 0.5) * (1 - ramp(t, BREATH.starts - 0.45, BREATH.starts)) + 0.55 * ramp(t, BREATH.starts - 0.45, BREATH.starts) * (1 - ramp(t, BREATH.ends, BREATH.ends + 0.7));
    dragon.pose(pose);
    dragon.mouth.getWorldPosition(mouth);
    if (!pouring) return;
    plan.track.headingAt(pose.head, ahead);
    const flat = Math.hypot(ahead.x, ahead.z) || 1, throwAhead = mouth.y * 1.05;
    target.x = mouth.x + ahead.x / flat * throwAhead;
    target.z = mouth.z + ahead.z / flat * throwAhead;
    stormfire.pour(mouth, target, dt);
    realm.flash(target.x, 2.2, target.z, '#c8f0ff', 1.1);
    if (!realm.reduced && realm.chance(dt * 24)) realm.emit(target.x, 0.1, target.z, { n: 3, color: ['#ffe066', '#ffffff', '#8ff0ff'], spread: 2, v: 2, vy: [2, 5], size: 0.09, life: [0.5, 1.1], grav: 6, glow: true });
    scorch -= dt;
    if (scorch > 0) return;
    scorch = 0.22;
    realm.ripple(target.x, target.z, 4.6, 0.6);
    stage.smite(target.x, target.z, BREATH_RADIUS, 'dragon');
  };

  const dispose = () => {
    if (ended) return;
    ended = true;
    realm.setOmen(0);
    kit.clear();
  };

  realm.cine(24, 15, 0, 0);
  dragon.pose(pose);
  spout(-1);

  return {
    update(dt, raw) {
      if (ended) return true;
      const step = Math.min(dt, raw * 1.25);
      if (step <= 0) return false;
      t += step;
      while (upcoming < moments.length && moments[upcoming][0] <= t) moments[upcoming++][1]();
      pose.t = t;
      pose.head = plan.distance(t);
      realm.setOmen(omenAt(t));
      flyWings(step);
      breathe(step);
      stormfire.update(step);
      spout(t - EMERGES_AT);
      churn(step);
      glitter(step);
      if (t > EMERGES_AT && t < 23) realm.flash(mouth.x, mouth.y, mouth.z, '#d8f0ff', 0.6);
      if (t < FLIGHT_SECONDS) return false;
      dispose();
      return true;
    },
    dispose,
  };
}
