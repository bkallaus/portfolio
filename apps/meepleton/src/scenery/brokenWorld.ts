import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { looseEdges, ontoCrack, plateUnder, scatter, seedPlates } from './fracture.ts';
import type { Skylight } from './skylight.ts';

const PLATES = 110;
const RING_INNER = 1.46;
const RING_OUTER = 2.42;
const RING_ROCKS = 620;
const TILT = { x: 0.42, y: 0, z: -0.36 };

const NOISE = `
  float grain(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float cloudy(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(grain(i), grain(i + vec3(1, 0, 0)), f.x), mix(grain(i + vec3(0, 1, 0)), grain(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(grain(i + vec3(0, 0, 1)), grain(i + vec3(1, 0, 1)), f.x), mix(grain(i + vec3(0, 1, 1)), grain(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  float layered(vec3 p) { return cloudy(p) * 0.52 + cloudy(p * 2.1 + 3.7) * 0.27 + cloudy(p * 4.3 + 9.1) * 0.14 + cloudy(p * 8.7 + 1.3) * 0.07; }`;

const LIGHT = `
  uniform vec3 uSun;
  uniform vec3 uEye;
  uniform float uGold;
  uniform float uNight;
  uniform float uHaze;
  uniform float uTurn;
  vec3 warmth() { return mix(mix(vec3(1.06, 1.0, 0.93), vec3(1.3, 0.86, 0.56), uGold), vec3(0.8, 0.86, 1.16), uNight); }
  vec3 gloom() { return mix(mix(vec3(0.4, 0.43, 0.62), vec3(0.42, 0.27, 0.46), uGold), vec3(0.13, 0.11, 0.27), uNight); }`;

const LAND_VERTEX = `
  attribute vec3 home;
  attribute vec4 lore;
  attribute vec3 drift;
  uniform float uTurn;
  varying vec3 vHome;
  varying vec3 vFacing;
  varying vec3 vAt;
  varying vec4 vLore;
  void main() {
    vec3 at = position + drift * sin(uTurn * 7.0 + lore.w);
    vec3 facing = normal;
    float a = uTurn * lore.z, c = cos(a), s = sin(a);
    at.xz = mat2(c, s, -s, c) * at.xz;
    facing.xz = mat2(c, s, -s, c) * facing.xz;
    vHome = home; vFacing = facing; vAt = at; vLore = lore;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
  }`;

const LAND_FRAGMENT = `
  ${LIGHT}
  ${NOISE}
  varying vec3 vHome;
  varying vec3 vFacing;
  varying vec3 vAt;
  varying vec4 vLore;
  void main() {
    vec3 n = normalize(vFacing);
    float bare = clamp(vLore.x, 0.0, 1.0), roaming = step(0.001, abs(vLore.z));
    vec3 q = vHome * 2.0, warp = vec3(layered(q), layered(q + 5.2), layered(q + 9.7)) - 0.5;
    float land = layered(q * 1.15 + warp * 1.9), belt = layered(vec3(vHome.x * 1.1, vHome.y * 5.5, vHome.z * 1.1) + warp * 2.2);
    float stroke = cloudy(vec3(vHome.x * 26.0, vHome.y * 60.0, vHome.z * 26.0) + warp * 9.0), dab = cloudy(vHome * 17.0 + warp * 5.0);
    vec3 crust = mix(vec3(0.33, 0.3, 0.5), vec3(0.62, 0.44, 0.58), smoothstep(0.36, 0.5, land));
    crust = mix(crust, vec3(0.86, 0.66, 0.62), smoothstep(0.48, 0.6, land));
    crust = mix(crust, vec3(0.97, 0.88, 0.75), smoothstep(0.52, 0.7, belt * 0.65 + land * 0.4));
    crust = mix(crust, vec3(0.37, 0.52, 0.62), smoothstep(0.44, 0.36, land) * smoothstep(0.42, 0.55, belt) * 0.8);
    crust *= 0.84 + 0.2 * stroke + 0.14 * dab;
    float depth = length(vAt);
    vec3 rock = mix(vec3(0.3, 0.2, 0.36), vec3(0.72, 0.47, 0.44), smoothstep(0.55, 0.98, depth + (dab - 0.5) * 0.16));
    rock = mix(rock, vec3(0.9, 0.72, 0.58), smoothstep(0.9, 0.99, depth) * (1.0 - roaming)) * (0.82 + 0.34 * stroke);
    vec3 stone = mix(vec3(0.62, 0.52, 0.62), vec3(0.95, 0.85, 0.76), vHome.x) * (0.9 + 0.2 * dab);
    vec3 paint = mix(mix(crust, rock, bare), stone, roaming);
    float facing = dot(n, uSun) + (stroke - 0.5) * 0.12 + (dab - 0.5) * 0.12;
    float along = dot(vAt, uSun), away = length(vAt - uSun * along);
    float shaded = roaming * step(along, 0.0) * smoothstep(1.04, 0.94, away);
    float reachUp = -vAt.y / (abs(uSun.y) < 0.05 ? 0.05 : uSun.y); vec3 hit = vAt + uSun * reachUp; float across = length(hit.xz);
    shaded = max(shaded, (1.0 - roaming) * step(0.0, reachUp) * smoothstep(1.5, 1.6, across) * smoothstep(2.4, 2.2, across) * (0.45 + 0.4 * cloudy(vec3(across * 16.0, 1.0, 2.0))));
    float lit = smoothstep(-0.14, 0.42, facing) * (1.0 - shaded * 0.85), high = smoothstep(0.45, 0.95, facing) * (1.0 - shaded);
    vec3 colour = paint * mix(gloom(), warmth(), lit) + paint * high * 0.16;
    float dusk = smoothstep(-0.2, 0.08, facing) * (1.0 - smoothstep(0.1, 0.42, facing));
    colour += paint * dusk * mix(vec3(0.2, 0.06, 0.1), vec3(0.62, 0.2, 0.06), uGold) * (1.0 - uNight * 0.7);
    float edge = pow(1.0 - clamp(dot(n, uEye), 0.0, 1.0), 2.6) * (1.0 - bare) * (1.0 - roaming);
    colour += edge * (0.18 + lit * 0.7) * mix(mix(vec3(0.5, 0.62, 0.85), vec3(1.0, 0.62, 0.42), uGold), vec3(0.42, 0.44, 0.95), uNight);
    float pulse = 0.88 + 0.12 * sin(uTurn * 30.0 + vHome.x * 6.0), vein = (1.0 - smoothstep(0.004, 0.024, vLore.y)) * (1.0 - bare) * (1.0 - roaming);
    float heat = bare * (1.0 - roaming) * smoothstep(0.86, 0.5, depth + (dab - 0.5) * 0.2);
    vec3 aether = mix(vec3(0.62, 0.34, 1.0), vec3(0.45, 0.95, 1.0), smoothstep(0.2, 0.85, heat));
    float glowing = max(heat, vein * 0.8) * pulse;
    colour = mix(colour, aether, clamp(glowing * mix(0.62, 1.0, uNight), 0.0, 1.0)) + aether * glowing * glowing * (0.12 + 0.45 * uNight);
    float solid = mix(1.0, 0.3 + 0.62 * lit, uHaze);
    gl_FragColor = vec4(colour, clamp(max(solid, glowing * 0.9), 0.0, 1.0));
  }`;

const DUST_VERTEX = `
  varying vec3 vAt;
  void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const DUST_FRAGMENT = `
  ${LIGHT}
  ${NOISE}
  varying vec3 vAt;
  void main() {
    float r = length(vAt.xz), u = (r - ${RING_INNER.toFixed(2)}) / ${(RING_OUTER - RING_INNER).toFixed(2)};
    float a = uTurn * 0.6, c = cos(a), s = sin(a); vec3 spun = vec3(mat2(c, s, -s, c) * vAt.xz, 0.0) / r;
    float band = 0.3 + 0.7 * smoothstep(0.25, 0.75, layered(vec3(r * 11.0, 4.0, 2.0))), gap = 1.0 - smoothstep(0.03, 0.05, abs(u - 0.63)) ;
    float clump = layered(vec3(spun.xy * 5.0, r * 5.0)), torn = smoothstep(0.38, 0.56, layered(vec3(spun.xy * 1.6, 7.0)) + 0.06);
    float body = band * (1.0 - gap * 0.9) * smoothstep(0.0, 0.07, u) * smoothstep(1.0, 0.8, u) * (0.45 + 0.8 * clump) * (0.16 + 0.84 * torn);
    float along = dot(vAt, uSun), away = length(vAt - uSun * along), shaded = step(along, 0.0) * smoothstep(1.06, 0.92, away);
    vec3 paint = mix(vec3(0.72, 0.56, 0.68), vec3(1.0, 0.9, 0.76), band);
    vec3 colour = paint * mix(warmth(), gloom(), shaded * 0.92) * 1.02;
    gl_FragColor = vec4(colour, body * mix(0.78, 0.5, uHaze) * (1.0 - shaded * 0.5));
  }`;

const HALO_FRAGMENT = `
  ${LIGHT}
  varying vec3 vAt;
  void main() {
    float r = length(vAt.xy), air = smoothstep(1.32, 0.98, r) * 0.42, far = smoothstep(2.6, 0.7, r); far *= far * 0.34;
    float side = 0.4 + 0.6 * smoothstep(-0.7, 0.9, dot(normalize(vAt.xy + 0.0001), uEye.xy));
    vec3 colour = mix(mix(vec3(0.86, 0.9, 1.0), vec3(1.0, 0.68, 0.46), uGold), vec3(0.46, 0.4, 0.96), uNight);
    gl_FragColor = vec4(colour, (air + far * (0.35 + 0.5 * uGold + 0.4 * uNight)) * side * mix(1.0, 0.7, uHaze));
  }`;

type Clay = { position: number[]; normal: number[]; home: number[]; lore: number[]; drift: number[] };

function sculptWorld(T: typeof Three, detail: number, wound: Three.Vector3) {
  const clay: Clay = { position: [], normal: [], home: [], lore: [], drift: [] };
  const plates = seedPlates(PLATES, wound, 0.62);
  const ball = new T.IcosahedronGeometry(1, detail).attributes.position;
  const at = new T.Vector3();
  const normal = new T.Vector3();
  const [e1, e2] = [new T.Vector3(), new T.Vector3()];
  const still = new T.Vector3();
  const put = (p: Three.Vector3, n: Three.Vector3, home: Three.Vector3, lore: readonly number[], drift: Three.Vector3) => {
    clay.position.push(p.x, p.y, p.z);
    clay.normal.push(n.x, n.y, n.z);
    clay.home.push(home.x, home.y, home.z);
    clay.lore.push(...lore);
    clay.drift.push(drift.x, drift.y, drift.z);
  };
  const flat = (a: Three.Vector3, b: Three.Vector3, c: Three.Vector3) => normal.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
  const pieces = new Map<number, Three.Vector3[]>();

  const nameOf = (h: Three.Vector3) => `${h.x.toFixed(4)},${h.y.toFixed(4)},${h.z.toFixed(4)}`;
  const corner = Array.from({ length: ball.count }, (_, v) => new T.Vector3().fromBufferAttribute(ball, v).normalize());
  const owners = new Map<string, Set<number>>();
  const ownerOf: number[] = [];
  for (let v = 0; v < corner.length; v += 3) {
    const owner = plateUnder(plates, at.copy(corner[v]).add(corner[v + 1]).add(corner[v + 2]).normalize()).plate;
    ownerOf.push(owner);
    for (let k = v; k < v + 3; k++) owners.set(nameOf(corner[k]), (owners.get(nameOf(corner[k])) ?? new Set()).add(owner));
  }
  for (let v = 0; v < corner.length; v++) {
    const owner = ownerOf[Math.floor(v / 3)];
    const shared = owners.get(nameOf(corner[v]));
    if (shared && shared.size > 1) {
      const { x, y, z } = ontoCrack(plates, corner[v]);
      corner[v].set(x, y, z);
    }
    pieces.set(owner, pieces.get(owner) ?? []);
    pieces.get(owner)?.push(corner[v]);
  }

  for (const [owner, homes] of pieces) {
    const plate = plates[owner];
    const facing = plate.x * wound.x + plate.y * wound.y + plate.z * wound.z;
    const rest = (h: Three.Vector3, r: number) => h.clone().multiplyScalar(r);
    const level = plate.broken ? plate.floor : 1;
    const seams = homes.map((h) => plateUnder(plates, h).seam + (1 - Math.min(1, Math.max(0, h.dot(wound) - 0.12) * 2.6)) * 0.05);
    for (let t = 0; t < homes.length; t += 3) {
      const tops = [0, 1, 2].map((k) => rest(homes[t + k], level));
      const face = flat(tops[0], tops[1], tops[2]).clone();
      for (const k of [0, 1, 2]) put(tops[k], plate.broken ? face : homes[t + k], homes[t + k], [plate.broken ? 1 : 0, seams[t + k], 0, 0], still);
    }
    if (facing < 0.2) continue;
    for (const [a, b] of looseEdges(homes.map(nameOf))) {
      const [upA, upB, downA, downB] = [rest(homes[a], level), rest(homes[b], level), rest(homes[a], 0.42), rest(homes[b], 0.42)];
      const wall = flat(upA, downA, downB).clone();
      for (const [p, h] of [[upA, homes[a]], [downA, homes[a]], [downB, homes[b]], [upA, homes[a]], [downB, homes[b]], [upB, homes[b]]]) put(p, wall, h, [1, 1, 0, 0], still);
    }
  }

  for (const [owner, homes] of pieces) {
    const plate = plates[owner];
    if (!plate.broken) continue;
    const heart = new T.Vector3(plate.x, plate.y, plate.z);
    const spin = new T.Quaternion().setFromAxisAngle(new T.Vector3(scatter(owner, 6) - 0.5, scatter(owner, 7) - 0.5, scatter(owner, 8) - 0.5).normalize(), plate.flung * 1.5);
    const shrink = 0.92 - plate.flung * 0.16;
    const thick = 0.74 + scatter(owner, 9) * 0.1;
    const away = heart.clone().addScaledVector(wound, 0.7).normalize().multiplyScalar(0.06 + plate.flung * 0.95);
    const drift = heart.clone().multiplyScalar(0.012 + plate.flung * 0.03);
    const throw_ = (h: Three.Vector3, r: number) => h.clone().multiplyScalar(r).sub(heart).multiplyScalar(shrink).applyQuaternion(spin).add(heart).add(away);
    const outer = homes.map((h) => throw_(h, 1));
    const inner = homes.map((h) => throw_(h, thick));
    const beat = scatter(owner, 10) * 6.28;
    for (let t = 0; t < homes.length; t += 3) {
      const top = flat(outer[t], outer[t + 1], outer[t + 2]).clone();
      for (const k of [t, t + 1, t + 2]) put(outer[k], top.clone().lerp(homes[k].clone().applyQuaternion(spin), 0.7), homes[k], [0, 1, 0, beat], drift);
      const floor = flat(inner[t], inner[t + 2], inner[t + 1]).clone();
      for (const k of [t, t + 2, t + 1]) put(inner[k], floor, homes[k], [0.85, 1, 0, beat], drift);
    }
    for (const [a, b] of looseEdges(homes.map(nameOf))) {
      const wall = flat(outer[a], inner[a], inner[b]).clone();
      for (const [p, h] of [[outer[a], homes[a]], [inner[a], homes[a]], [inner[b], homes[b]], [outer[a], homes[a]], [inner[b], homes[b]], [outer[b], homes[b]]]) put(p, wall, h, [0.95, 1, 0, beat], drift);
    }
  }

  const gem = new T.OctahedronGeometry(1, 0).attributes.position;
  const corners = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  for (let n = 0; n < RING_ROCKS; n++) {
    const a = scatter(n, 11) * Math.PI * 2;
    const u = scatter(n, 12) ** 0.8;
    const r = RING_INNER + u * (RING_OUTER - RING_INNER) * 1.06;
    const size = 0.006 + scatter(n, 13) ** 6 * 0.055;
    const seat = new T.Vector3(Math.cos(a) * r, (scatter(n, 14) - 0.5) * 0.05 + (scatter(n, 15) > 0.93 ? (scatter(n, 16) - 0.5) * 0.4 : 0), Math.sin(a) * r);
    const tone = new T.Vector3(scatter(n, 17), scatter(n, 18), scatter(n, 19));
    const turn = new T.Quaternion().setFromEuler(new T.Euler(scatter(n, 20) * 6, scatter(n, 21) * 6, 0));
    for (let v = 0; v < gem.count; v += 3) {
      for (const [k, c] of corners.entries()) c.fromBufferAttribute(gem, v + k).multiplyScalar(size).applyQuaternion(turn).add(seat);
      const face = flat(corners[0], corners[1], corners[2]).clone();
      for (const c of corners) put(c, face, tone, [0, 1, 0.55 + 0.35 * (1 - u), 0], still);
    }
  }

  const geometry = new T.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['home', 3], ['lore', 4], ['drift', 3]] as const) geometry.setAttribute(name, new T.Float32BufferAttribute(clay[name], size));
  return geometry;
}

export function sculptBrokenWorld(realm: Realm, light: Skylight) {
  const T = realm.THREE;
  const modest = Math.min(screen.width, screen.height) < 700;
  const tilt = new T.Quaternion().setFromEuler(new T.Euler(TILT.x, TILT.y, TILT.z));
  const back = tilt.clone().invert();
  const wound = new T.Vector3(0.66, 0.46, 0.6).normalize().applyQuaternion(back);
  const shared = { uSun: { value: new T.Vector3(0, 0, 1) }, uEye: { value: new T.Vector3(0, 0, 1).applyQuaternion(back) }, uGold: { value: 0 }, uNight: { value: 0 }, uHaze: { value: 1 }, uTurn: { value: 0 } };
  const screenSun = { ...shared, uEye: { value: new T.Vector3() } };
  const paint = (vertexShader: string, fragmentShader: string, uniforms: typeof shared, depthWrite: boolean, side = T.FrontSide) => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite, side });

  const hung = new T.Group();
  const tilted = new T.Group();
  tilted.quaternion.copy(tilt);
  hung.add(tilted);
  const world = new T.Mesh(sculptWorld(T, modest ? 15 : 25, wound), paint(LAND_VERTEX, LAND_FRAGMENT, shared, true));
  const ringShape = new T.RingGeometry(RING_INNER, RING_OUTER, 96, 1);
  ringShape.rotateX(-Math.PI / 2);
  const dust = new T.Mesh(ringShape, paint(DUST_VERTEX, DUST_FRAGMENT, shared, false, T.DoubleSide));
  const halo = new T.Mesh(new T.PlaneGeometry(5.4, 5.4), paint(DUST_VERTEX, HALO_FRAGMENT, screenSun, false));
  halo.position.z = -2.6;
  hung.add(halo);
  tilted.add(world, dust);
  [halo, world, dust].forEach((mesh, k) => {
    mesh.frustumCulled = false;
    mesh.renderOrder = -12 + k;
  });

  return {
    hung,
    shine(raw: number) {
      shared.uSun.value.set(...light.sun).applyQuaternion(back);
      screenSun.uEye.value.set(...light.sun);
      shared.uGold.value = light.gold;
      shared.uNight.value = light.night;
      shared.uHaze.value = light.haze;
      if (!realm.reduced) shared.uTurn.value += raw * 0.02;
    },
  };
}
