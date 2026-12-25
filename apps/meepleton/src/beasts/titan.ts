import type { Actor, Stage } from '../contracts.ts';
import type { Meeple, Point, Realm, Routine } from '../realm.ts';
import { type Foot, footfallsWithin, footOnTrail, type Gait, sway, tread } from './gait.ts';
import { openKit } from './kit.ts';
import { carveTitan, heapEarth, type Joint, JOINTS, sowGarden, type Stance } from './titanModel.ts';
import { clamp01, layTrack, mix, ramp, type Track } from './track.ts';

type Chapter = 'rising' | 'waking' | 'walking' | 'sitting' | 'resting' | 'standing' | 'waving' | 'leaving' | 'settling';
type Tile = [number, number];
type Place = { x: number; z: number; hug: boolean };
type Visit = { seat: Tile; look: Point; over: boolean; arrived: Set<Meeple>; rider: Meeple | null };
type Guest = { m: Meeple; routine: Routine; place: Place };
type Trek = { track: Track; from: Tile };

const LENGTHS: Record<Chapter, number> = { rising: 4.4, waking: 1.9, walking: 0, sitting: 1.9, resting: 14, standing: 1.7, waving: 2.8, leaving: 0, settling: 4.6 };
const NEXT: Record<Chapter, Chapter | null> = { rising: 'waking', waking: 'walking', walking: 'sitting', sitting: 'resting', resting: 'standing', standing: 'waving', waving: 'leaving', leaving: 'settling', settling: null };
const GAIT: Gait = { stride: 1.5, planted: 0.62 };
const PACE = 1.02;
const BURIED = -3.3;
const STANCE_WIDTH = 0.29;
const STOMP_RADIUS = 2.2;
const PATIENCE = 45;
const DUST = ['#b9a58a', '#8f8a84', '#d6cbb4'];
const PLACES: Place[] = [
  { x: -0.98, z: 0.72, hug: true },
  { x: 0.95, z: 0.72, hug: true },
  { x: -0.3, z: 1.32, hug: false },
  { x: 0.36, z: 1.3, hug: false },
  { x: 1.15, z: 0.12, hug: true },
  { x: 0.95, z: 1.25, hug: false },
];
const LIFT = { reach: 1.3, board: 1.9, raise: 3.7, gaze: 7.2, lower: 8.9, alight: 9.5 };
const FEET = new Set<Joint>(['leftFootX', 'leftFootY', 'leftFootZ', 'rightFootX', 'rightFootY', 'rightFootZ']);
const NEUTRAL: Stance = {
  hipX: 0, hipY: 0.82, hipZ: 0, hipPitch: 0, hipRoll: 0, hipYaw: 0, chestPitch: 0.1, chestRoll: 0, chestYaw: 0, headPitch: 0, headYaw: 0, headRoll: 0,
  leftHandX: 1, leftHandY: 0.72, leftHandZ: 0.16, leftPalm: 0, rightHandX: -1, rightHandY: 0.72, rightHandZ: 0.16, rightPalm: 0,
  leftFootX: STANCE_WIDTH, leftFootY: 0, leftFootZ: 0, rightFootX: -STANCE_WIDTH, rightFootY: 0, rightFootZ: 0,
};

function roominess(realm: Realm, i: number, j: number): number {
  let open = 0;
  for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (realm.passable(i + a, j + c)) open++;
  return open;
}

function pickSeat(realm: Realm): Tile | null {
  const { hearth } = realm, view = realm.az + 0.7;
  let best: Tile | null = null, bestScore = 0;
  for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) {
    const i = hearth.i + a, j = hearth.j + c, far = Math.hypot(a, c);
    if (far < 1.9 || far > 3.2 || !realm.passable(i, j) || !realm.reached(i, j)) continue;
    const facing = -(Math.sin(view) * a + Math.cos(view) * c) / far, score = 10 + roominess(realm, i, j) * 0.7 + facing * 4 - Math.abs(far - 2.4);
    if (score <= bestScore) continue;
    best = [i, j];
    bestScore = score;
  }
  return best;
}

function trailOf(realm: Realm, from: Tile, path: Tile[]): Track {
  const tiles = [from, ...path], last = tiles.length - 1, axis = (k: number, a: 0 | 1) => tiles[Math.max(0, Math.min(last, k))][a];
  const soften = (k: number, a: 0 | 1) => k === 0 || k === last ? axis(k, a) : (axis(k - 1, a) + 2 * axis(k, a) + axis(k + 1, a)) / 4;
  return layTrack(tiles.map((_, k) => ({ x: realm.wx(0) + soften(k, 0), y: 0, z: realm.wz(0) + soften(k, 1) })));
}

function findTrek(realm: Realm, seat: Tile, nearest: number): Trek | null {
  const rim: { tile: Tile; score: number }[] = [];
  for (let k = 0; k < 90; k++) {
    const angle = realm.rr(0, Math.PI * 2), r = realm.rr(nearest, 16.5), i = realm.tI(Math.sin(angle) * r), j = realm.tJ(Math.cos(angle) * r);
    const tile: Tile | null = realm.passable(i, j) && realm.reached(i, j) ? [i, j] : k % 6 ? null : realm.nearestReached(i, j);
    if (!tile || realm.isWater(realm.wx(tile[0]), realm.wz(tile[1]))) continue;
    rim.push({ tile, score: roominess(realm, ...tile) + (realm.openGrass(...tile) ? 3 : 0) + realm.rnd() });
  }
  rim.sort((a, b) => b.score - a.score);
  let spare: Trek | null = null;
  for (const { tile } of rim.slice(0, 8)) {
    const path = realm.astar(tile[0], tile[1], seat[0], seat[1]);
    if (!path || path.length < 4) continue;
    const trek = { track: trailOf(realm, tile, path), from: tile };
    if (trek.track.length < 21) return trek;
    if (!spare || trek.track.length < spare.track.length) spare = trek;
  }
  return spare;
}

function* visitTitan(realm: Realm, m: Meeple, place: Place, spot: Point, visit: Visit): Routine {
  m.doing = 'Greeting the stone titan';
  try {
    realm.setTool(m, null);
    realm.setCarry(m, null);
    yield* realm.goOut(m);
    const i = realm.tI(spot.x), j = realm.tJ(spot.z);
    if (realm.passable(i, j) ? !(yield* realm.walkTo(m, i, j)) : !(yield* realm.walkNear(m, visit.seat[0], visit.seat[1]))) return;
    if (visit.over) return;
    yield* realm.moveTo(m, spot.x, spot.z, 0.8);
    visit.arrived.add(m);
    realm.emote(m, place.hug ? 'heart' : 'exclaim', 1.6);
    let waited = 0, beat = 2 + realm.rr(0, 2);
    while (!visit.over && waited < PATIENCE) {
      const dt = yield;
      waited += dt;
      m.actT += dt;
      if (visit.rider === m) {
        m.act = 'tell';
        continue;
      }
      realm.faceTo(m, visit.look.x, visit.look.z);
      m.act = place.hug ? 'hug' : waited % 5 < 1.2 ? 'jump' : 'tell';
      beat -= dt;
      if (beat > 0) continue;
      beat = realm.rr(2.6, 4.6);
      realm.emote(m, place.hug ? 'heart' : realm.pick(['heart', 'star', 'smile']), 1.4);
    }
    if (!visit.over) return;
    realm.faceTo(m, visit.look.x, visit.look.z);
    realm.emote(m, 'wave', 2);
    yield* realm.doAct(m, 'jump', 1.8);
  } finally {
    m.act = null;
    visit.arrived.delete(m);
    if (visit.rider === m) visit.rider = null;
  }
}

export function wakeTitan(realm: Realm, stage: Stage): Actor | null {
  const seat = pickSeat(realm), arrival = seat && findTrek(realm, seat, 11.5);
  if (!seat || !arrival) return null;
  const kit = openKit(realm), titan = carveTitan(realm, kit), garden = sowGarden(realm, kit), heap = heapEarth(realm, kit), { root } = titan;
  const stance: Stance = { ...NEUTRAL }, aim: Stance = { ...NEUTRAL }, tracked: Point = { x: 0, z: 0 };
  const visit: Visit = { seat, look: root.position, over: false, arrived: new Set(), rider: null }, guests: Guest[] = [];
  const spot = { x: 0, y: 0, z: 0 }, ahead = { x: 0, y: 0, z: 0 }, feet: [Foot, Foot] = [{ along: 0, lift: 0 }, { along: 0, lift: 0 }], palm = new realm.THREE.Vector3();
  const boarding: Point = { x: 0, z: 0 }, facing = Math.atan2(realm.hearth.x - realm.wx(seat[0]), realm.hearth.z - realm.wz(seat[1]));
  let trek = arrival, chapter: Chapter = 'rising', since = 0, walked = 0, heading = 0, age = 0, calm = 0, ended = false, invited = false, quake = 0, liftAt = -1, flutter = 0;

  const stand = (track: Track, distance: number) => {
    track.at(distance, spot);
    root.position.x = tracked.x = spot.x;
    root.position.z = tracked.z = spot.z;
    track.headingAt(distance, ahead);
  };
  const turnTo = (goal: number, rate: number) => {
    const gap = Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading));
    heading += gap * Math.min(1, rate);
    root.rotation.y = heading;
  };
  const dust = (x: number, z: number, n: number, force: number) => realm.emit(x, 0.06, z, { n: realm.reduced ? Math.ceil(n / 3) : n, color: DUST, spread: 0.25, v: force, vy: [0.3, 1.1], size: 0.13, life: [0.5, 1.1], grav: 1, grow: 1.4, drag: 2 });

  const stomp = (side: number, along: number) => {
    trek.track.at(along, spot);
    trek.track.headingAt(along, ahead);
    const x = spot.x + ahead.z * side * STANCE_WIDTH, z = spot.z - ahead.x * side * STANCE_WIDTH;
    dust(x, z, 12, 1.5);
    realm.shake(0.07);
    stage.sfx('step', 0.8);
    stage.smite(x, z, STOMP_RADIUS, 'titan');
    garden.sprout(x, z, realm.reduced ? 2 : 5, 0.42);
  };
  const stride = (dt: number): boolean => {
    const { track } = trek, left = track.length - walked, pace = PACE * tread(GAIT, walked) * (0.35 + 0.65 * Math.min(ramp(walked, -0.2, 0.9), ramp(left, -0.1, 0.8)));
    const next = Math.min(track.length, walked + pace * dt);
    for (const [k, side] of [1, -1].entries()) if (footfallsWithin(GAIT, k * 0.5, walked, next)) stomp(side, footOnTrail(GAIT, k * 0.5, next, feet[k]).along);
    walked = next;
    stand(track, walked);
    turnTo(Math.atan2(ahead.x, ahead.z), dt * 5);
    const lean = sway(GAIT, walked), swing = -Math.sin(walked / GAIT.stride * Math.PI * 2), dip = Math.cos((walked / GAIT.stride + 0.25) * Math.PI * 4), sin = Math.sin(heading), cos = Math.cos(heading);
    Object.assign(aim, NEUTRAL);
    for (const [k, side] of [1, -1].entries()) {
      const foot = footOnTrail(GAIT, k * 0.5, walked, feet[k]);
      track.at(foot.along, spot);
      track.headingAt(foot.along, ahead);
      const dx = spot.x + ahead.z * side * STANCE_WIDTH - root.position.x, dz = spot.z - ahead.x * side * STANCE_WIDTH - root.position.z, x = dx * cos - dz * sin, z = dx * sin + dz * cos;
      if (k) {
        aim.rightFootX = x;
        aim.rightFootY = foot.lift * 0.24;
        aim.rightFootZ = z;
      } else {
        aim.leftFootX = x;
        aim.leftFootY = foot.lift * 0.24;
        aim.leftFootZ = z;
      }
    }
    aim.hipX = lean * 0.12;
    aim.hipY = 0.8 - dip * 0.055;
    aim.hipRoll = -lean * 0.075;
    aim.hipYaw = -swing * 0.13;
    aim.hipPitch = 0.05 + dip * 0.03;
    aim.chestPitch = 0.13 + dip * 0.05;
    aim.chestYaw = swing * 0.3;
    aim.chestRoll = lean * 0.02;
    aim.headYaw = -swing * 0.15;
    aim.headPitch = -0.08 - dip * 0.05;
    aim.leftHandZ = 0.12 - swing * 0.55;
    aim.leftHandY = 0.66 + Math.abs(swing) * 0.13;
    aim.rightHandZ = 0.12 + swing * 0.55;
    aim.rightHandY = 0.66 + Math.abs(swing) * 0.13;
    aim.leftHandX = 0.98 + lean * 0.08;
    aim.rightHandX = -0.98 + lean * 0.08;
    return walked >= track.length;
  };

  const seated = () => {
    Object.assign(aim, NEUTRAL);
    aim.hipY = 0.34;
    aim.hipZ = -0.12;
    aim.hipPitch = -0.08;
    aim.chestPitch = 0.06 + Math.sin(age * 1.5) * 0.025;
    aim.leftFootX = 0.44;
    aim.rightFootX = -0.44;
    aim.leftFootZ = aim.rightFootZ = 0.52;
    aim.leftHandX = 0.62;
    aim.rightHandX = -0.62;
    aim.leftHandY = aim.rightHandY = 0.78;
    aim.leftHandZ = aim.rightHandZ = 0.62;
    aim.headPitch = 0.12 + Math.sin(age * 0.8) * 0.05;
    aim.headYaw = Math.sin(age * 0.55) * 0.42;
    aim.headRoll = Math.sin(age * 0.43) * 0.1;
  };
  const invite = () => {
    invited = true;
    const near = realm.meeples.filter(m => (m.busy === 'idle' || m.busy === 'work') && !m.inside && !m.riding && Math.hypot(m.x - realm.hearth.x, m.z - realm.hearth.z) < 14);
    near.sort((a, b) => Math.hypot(a.x - realm.hearth.x, a.z - realm.hearth.z) - Math.hypot(b.x - realm.hearth.x, b.z - realm.hearth.z));
    const sin = Math.sin(facing), cos = Math.cos(facing), sx = realm.wx(seat[0]), sz = realm.wz(seat[1]);
    near.slice(0, PLACES.length).forEach((m, k) => {
      const place = PLACES[k], routine = visitTitan(realm, m, place, { x: sx + place.x * cos + place.z * sin, z: sz - place.x * sin + place.z * cos }, visit);
      realm.claim(m, routine);
      guests.push({ m, routine, place });
    });
  };
  const offerPalm = () => {
    if (liftAt < 0) {
      if (since < 1.5 || since > LENGTHS.resting - LIFT.alight - 0.3) return;
      const guest = guests.find(g => g.place === PLACES[0] && visit.arrived.has(g.m));
      if (!guest) return;
      liftAt = since;
      visit.rider = guest.m;
      boarding.x = guest.m.x;
      boarding.z = guest.m.z;
    }
    const t = since - liftAt;
    if (t > LIFT.alight) return;
    const low = ramp(t, 0, LIFT.reach) * (1 - ramp(t, LIFT.alight - 0.2, LIFT.alight)), high = ramp(t, LIFT.board, LIFT.raise) * (1 - ramp(t, LIFT.gaze, LIFT.lower));
    aim.rightHandX = mix(mix(-0.62, -0.92, low), -0.78, high);
    aim.rightHandY = mix(mix(0.78, 0.16, low), 1.28, high);
    aim.rightHandZ = mix(mix(0.62, 0.74, low), 0.92, high);
    aim.rightPalm = low;
    aim.chestPitch += low * 0.42 * (1 - high) - high * 0.06;
    aim.chestRoll += low * 0.14 * (1 - high);
    aim.headYaw = mix(aim.headYaw, -0.42, low);
    aim.headRoll = mix(aim.headRoll, 0.16, high);
    aim.headPitch = mix(aim.headPitch, 0.3, low);
    flutter -= 1;
    if (high > 0.95 && flutter <= 0) {
      flutter = 55;
      realm.worldEmote(palm.x, palm.y + 1, palm.z, 'heart', 1.4, 0.3);
    }
  };
  const carryRider = () => {
    const { rider } = visit;
    if (!rider || liftAt < 0) return;
    const t = since - liftAt, aboard = ramp(t, LIFT.reach, LIFT.board) * (1 - ramp(t, LIFT.lower, LIFT.alight));
    if (chapter !== 'resting' || t >= LIFT.alight) {
      rider.x = boarding.x;
      rider.z = boarding.z;
      visit.rider = null;
      return;
    }
    titan.rightHand.getWorldPosition(palm);
    palm.x += Math.sin(heading) * 0.1;
    palm.z += Math.cos(heading) * 0.1;
    rider.x = mix(boarding.x, palm.x, aboard);
    rider.z = mix(boarding.z, palm.z, aboard);
    realm.faceTo(rider, root.position.x, root.position.z);
    rider.g.position.set(rider.x, (palm.y + 0.2) * aboard + Math.sin(clamp01(aboard) * Math.PI) * 0.16, rider.z);
  };
  const rumble = (dt: number, force: number) => {
    quake -= dt;
    if (quake > 0) return;
    quake = 0.16;
    const a = realm.rr(0, Math.PI * 2);
    dust(root.position.x + Math.sin(a), root.position.z + Math.cos(a), 5, 0.9);
    realm.shake(0.05 * force);
  };
  const clamber = (t: number) => {
    const first = ramp(t, 0.5, 1.2), second = ramp(t, 1.5, 2.4), third = ramp(t, 2.9, 4.2), brace = ramp(t, 1.3, 1.7) * (1 - ramp(t, 3.4, 4.3));
    root.position.y = mix(mix(mix(BURIED, -1.75, first), -0.95, second), 0, third);
    const ground = -root.position.y, burst = 1 - ramp(t, 1.2, 1.7);
    Object.assign(aim, NEUTRAL);
    const reach = Math.max(brace, burst);
    aim.leftHandX = mix(1, mix(1.12, 0.6, burst), reach);
    aim.rightHandX = -aim.leftHandX;
    aim.leftHandY = aim.rightHandY = mix(0.72, ground + mix(0.12, 0.75, burst), reach);
    aim.leftHandZ = mix(0.16, 0.45, reach);
    aim.rightHandZ = mix(0.16, 0.3, reach);
    aim.chestPitch = 0.1 + brace * 0.32;
    aim.chestRoll = Math.sin(t * 5) * 0.07 * brace;
    aim.headPitch = brace * 0.2 - burst * 0.3;
  };

  const chapters: Record<Chapter, (dt: number) => boolean> = {
    rising(dt) {
      clamber(since);
      if (since < 4.1) rumble(dt, since < 1.4 ? 3 : 2);
      return since > LENGTHS.rising;
    },
    waking() {
      Object.assign(aim, NEUTRAL);
      const spread = Math.sin(clamp01(since / LENGTHS.waking) * Math.PI);
      aim.leftHandX = 1 + spread * 0.75;
      aim.rightHandX = -1 - spread * 0.75;
      aim.leftHandY = aim.rightHandY = 0.72 + spread * 1.15;
      aim.chestPitch = 0.1 - spread * 0.34;
      aim.headPitch = -spread * 0.5;
      return since > LENGTHS.waking;
    },
    walking(dt) {
      if (!invited && trek.track.length - walked < 4) invite();
      return stride(dt);
    },
    sitting(dt) {
      seated();
      turnTo(facing, dt * 3.5);
      const shuffle = Math.sin(clamp01(since / 1) * Math.PI * 2) * 0.12;
      aim.leftFootY = Math.max(0, shuffle);
      aim.rightFootY = Math.max(0, -shuffle);
      if (since < 1) aim.hipY = 0.7;
      return since > LENGTHS.sitting;
    },
    resting(dt) {
      seated();
      turnTo(facing, dt * 4);
      offerPalm();
      return since > LENGTHS.resting;
    },
    standing() {
      Object.assign(aim, NEUTRAL);
      const push = 1 - ramp(since, 0.5, 1.3);
      aim.chestPitch = 0.1 + push * 0.45;
      aim.leftHandY = aim.rightHandY = mix(0.72, 0.5, push);
      aim.leftHandZ = aim.rightHandZ = mix(0.16, 0.5, push);
      return since > LENGTHS.standing;
    },
    waving() {
      Object.assign(aim, NEUTRAL);
      const raised = ramp(since, 0, 0.5) * (1 - ramp(since, 2.3, 2.8));
      aim.leftHandX = mix(1, 1.05 + Math.sin(since * 8.5) * 0.3, raised);
      aim.leftHandY = mix(0.72, 2.55, raised);
      aim.leftHandZ = mix(0.16, 0.34, raised);
      aim.chestRoll = raised * (0.1 + Math.sin(since * 8.5) * 0.03);
      aim.headRoll = raised * 0.14;
      aim.headPitch = 0.12;
      return since > LENGTHS.waving;
    },
    leaving: stride,
    settling(dt) {
      Object.assign(aim, NEUTRAL);
      const down = ramp(since, 0.2, 1);
      aim.hipY = mix(0.82, 0.4, down);
      aim.leftFootZ = aim.rightFootZ = 0.3 * down;
      aim.chestPitch = 0.1 + down * 0.3;
      aim.headPitch = down * 0.4;
      aim.leftHandX = mix(1, 0.4, down);
      aim.rightHandX = -aim.leftHandX;
      aim.leftHandZ = aim.rightHandZ = mix(0.16, 0.72, down);
      root.position.y = BURIED * ramp(since, 0.9, 4.1) ** 1.2;
      if (since > 0.8 && since < 4) rumble(dt, 1.6);
      return since > LENGTHS.settling;
    },
  };
  const openings: Partial<Record<Chapter, () => void>> = {
    waking: () => {
      stage.sfx('roar', 0.5);
      realm.shake(0.2);
      realm.emit(root.position.x, 1.8, root.position.z, { n: realm.reduced ? 6 : 26, color: ['#5c9a48', '#6b5a48', '#8a8e9c'], spread: 0.8, v: 1.4, vy: [0.4, 2], size: 0.09, life: [0.6, 1.2], grav: 7, spin: 4 });
      garden.sprout(root.position.x, root.position.z, 12, 1.5);
    },
    sitting: () => {
      stage.witness('titan', root.position.x, root.position.z, 9);
    },
    resting: () => {
      stage.sfx('step', 1);
      realm.shake(0.16);
      dust(root.position.x, root.position.z, 22, 1.8);
    },
    waving: () => {
      visit.over = true;
      realm.worldEmote(root.position.x, 3.1, root.position.z, 'wave', 2.4, 0.3);
    },
    leaving: () => {
      const away = findTrek(realm, seat, 9.5) ?? arrival, tiles = away.track, back: { x: number; y: number; z: number }[] = [];
      for (let s = tiles.length; s > 0; s -= 1) {
        const at = { x: 0, y: 0, z: 0 };
        tiles.at(s, at);
        back.push(at);
      }
      const end = { x: realm.wx(away.from[0]), y: 0, z: realm.wz(away.from[1]) }, last = back[back.length - 1];
      if (back.length > 2 && Math.hypot(last.x - end.x, last.z - end.z) < 0.5) back.pop();
      trek = { track: layTrack([...back, end]), from: away.from };
      walked = 0;
    },
    settling: () => {
      stage.sfx('rumble', 0.7);
      heap.position.set(root.position.x, 0, root.position.z);
    },
  };
  const takeRoot = () => {
    const { from: [i, j] } = trek;
    if (realm.openGrass(i, j)) realm.plant(i, j, 0.12);
    realm.emit(realm.wx(i), 0.2, realm.wz(j), { n: 14, color: ['#8fe36a', '#ffe066', '#ffffff'], spread: 0.6, v: 0.4, vy: [0.6, 1.5], size: 0.06, life: [0.7, 1.4], grav: 0.4, glow: true });
  };
  const settle = (dt: number) => {
    const walking = chapter === 'walking' || chapter === 'leaving', body = 1 - Math.exp(-dt * (walking ? 11 : 6)), footing = 1 - Math.exp(-dt * (walking ? mix(8, 60, ramp(walked, 0, 0.8)) : 9));
    for (const joint of JOINTS) stance[joint] += (aim[joint] - stance[joint]) * (FEET.has(joint) ? footing : body);
    titan.shape(stance);
    const awake = chapter === 'rising' ? ramp(since, 2.6, 4) : chapter === 'settling' ? 1 - ramp(since, 1, 3) : 1;
    titan.kindle(awake * (0.82 + 0.18 * Math.sin(age * 2.4)));
    calm += (((chapter === 'rising' && since < 4) || chapter === 'waking' || chapter === 'settling' ? 0 : 1) - calm) * Math.min(1, dt * 2.2);
    titan.perch(age, calm > 0.985 ? 1 : calm);
    const mound = chapter === 'rising' ? ramp(since, 0.1, 0.9) : chapter === 'waking' ? 1 : chapter === 'walking' ? 1 - ramp(since, 2, 6) : chapter === 'settling' ? ramp(since, 0.8, 1.7) * (1 - ramp(since, 3.6, 4.5)) : 0;
    heap.visible = mound > 0.01;
    heap.scale.set(0.6 + mound * 0.4, Math.max(0.001, mound), 0.6 + mound * 0.4);
  };
  const dispose = () => {
    if (ended) return;
    ended = true;
    visit.over = true;
    if (visit.rider) {
      visit.rider.x = boarding.x;
      visit.rider.z = boarding.z;
    }
    for (const { m, routine } of guests) {
      if (m.co !== routine) continue;
      routine.return(undefined);
      m.co = null;
      m.busy = 'idle';
    }
    kit.clear();
  };

  stand(arrival.track, 0);
  heading = Math.atan2(ahead.x, ahead.z);
  root.rotation.y = heading;
  root.position.y = BURIED;
  heap.position.set(root.position.x, 0, root.position.z);
  realm.cine(38, 6, 0, 0, tracked);
  stage.sfx('rumble', 1);
  settle(0);

  const advance = (dt: number) => {
    since += dt;
    age += dt;
    if (chapters[chapter](dt)) {
      const next = NEXT[chapter];
      if (!next) {
        takeRoot();
        dispose();
        return;
      }
      chapter = next;
      since = 0;
      openings[next]?.();
    }
    settle(dt);
    carryRider();
    garden.update(dt);
  };
  return {
    update(dt) {
      for (let left = dt; left > 0 && !ended; left -= 0.05) advance(Math.min(left, 0.05));
      if (!ended && dt <= 0) carryRider();
      return ended;
    },
    dispose,
  };
}
