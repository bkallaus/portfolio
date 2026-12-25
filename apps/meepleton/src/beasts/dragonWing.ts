import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { type Beat, wingbeat } from './flight.ts';
import { type Kit, type Tint, tint } from './kit.ts';
import { clamp01, mix, ramp } from './track.ts';

type Flat = { x: number; z: number };

export type Wings = {
  meshes: [Three.Mesh, Three.Mesh];
  flap(phase: number, power: number, raise: number, furl: number): void;
};

const SPAN = 6.4;
const COLUMNS = 28;
const SHOULDER: Flat = { x: 0.3, z: 0.7 }, ELBOW: Flat = { x: 1.5, z: 0.35 }, WRIST: Flat = { x: 2.8, z: 1.5 }, HIP: Flat = { x: 0.3, z: -2.5 };
const TIPS: Flat[] = [{ x: 6.4, z: 0.5 }, { x: 5.9, z: -1.7 }, { x: 4.5, z: -3.2 }, { x: 2.5, z: -3.7 }];
const STARS: [number, number, number][] = [[3.5, 0.6, 0.13], [4.4, 0.35, 0.1], [5.2, -0.1, 0.14], [4.5, -0.9, 0.12], [3.7, -0.7, 0.09], [3.6, -1.8, 0.13], [2.7, -1.5, 0.1], [1.9, -0.9, 0.14], [1.4, -1.9, 0.11], [2.4, -2.7, 0.1]];
const LINKS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 6], [6, 7], [7, 8], [6, 9], [5, 3]];

const between = (a: Flat, b: Flat, t: number): Flat => ({ x: mix(a.x, b.x, t), z: mix(a.z, b.z, t) });

export function growWings(realm: Realm, kit: Kit): Wings {
  const { THREE } = realm;
  const restX: number[] = [], restY: number[] = [], restZ: number[] = [], slack: number[] = [], colors: number[] = [], skin: number[] = [], lights: number[] = [];
  const deep = tint(realm, '#3b2f8f'), middle = tint(realm, '#4a5fc4'), rim = tint(realm, '#46c4cf'), ink = tint(realm, '#1b1426'), bone = tint(realm, '#1c5670'), gold = tint(realm, '#f2c230'), star = tint(realm, '#fff0b8'), thread = tint(realm, '#7ccfe8');
  const put = (at: Flat, y: number, give: number, shade: Tint): number => {
    restX.push(at.x);
    restY.push(y);
    restZ.push(at.z);
    slack.push(give);
    colors.push(...shade);
    return restX.length - 1;
  };
  const sheet = (rows: number, cols: number, place: (u: number, v: number) => Flat, give: (u: number, v: number) => number) => {
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const v0 = r / rows, v1 = (r + 1) / rows, u0 = c / cols, u1 = (c + 1) / cols, shade = r === rows - 1 ? ink : v1 > 0.8 ? rim : v1 > 0.5 ? middle : deep;
      const a = put(place(u0, v0), 0, give(u0, v0), shade), b = put(place(u1, v0), 0, give(u1, v0), shade), d = put(place(u1, v1), 0, give(u1, v1), shade), e = put(place(u0, v1), 0, give(u0, v1), shade);
      skin.push(a, b, d, a, d, e);
    }
  };
  const depths = [0, 0.3, 0.56, 0.82, 0.96, 1], deepen = (v: number) => depths[Math.round(v * 5)];
  const billow = (u: number, v: number) => Math.sin(u * Math.PI) * v * 0.5;
  for (let k = 0; k < TIPS.length - 1; k++) sheet(5, 6, (u, v) => {
    const edge = between(between(TIPS[k], TIPS[k + 1], u), WRIST, 0.24 * Math.sin(u * Math.PI));
    return between(WRIST, edge, deepen(v));
  }, billow);
  sheet(5, 8, (u, v) => {
    const front = u < 0.5 ? between(SHOULDER, ELBOW, u * 2) : between(ELBOW, WRIST, u * 2 - 1), back = between(between(HIP, TIPS[3], u), front, 0.2 * Math.sin(u * Math.PI));
    return between(front, back, deepen(v));
  }, billow);

  const strut = (from: Flat, to: Flat, thick: number, thin: number, shade: Tint, pieces: number) => {
    const long = Math.hypot(to.x - from.x, to.z - from.z), sideX = -(to.z - from.z) / long, sideZ = (to.x - from.x) / long;
    let last: number[] | null = null;
    for (let k = 0; k <= pieces; k++) {
      const at = between(from, to, k / pieces), size = mix(thick, thin, k / pieces);
      const ring = [[1, 0], [0, 1.25], [-1, 0], [0, -1.25]].map(([s, h]) => put({ x: at.x + sideX * s * size, z: at.z + sideZ * s * size }, h * size, 0, shade));
      if (last) for (let s = 0; s < 4; s++) skin.push(last[s], last[(s + 1) % 4], ring[(s + 1) % 4], last[s], ring[(s + 1) % 4], ring[s]);
      last = ring;
    }
  };
  strut(SHOULDER, ELBOW, 0.26, 0.19, bone, 4);
  strut(ELBOW, WRIST, 0.19, 0.15, bone, 4);
  for (const tip of TIPS) {
    strut(WRIST, tip, 0.12, 0.05, bone, 6);
    strut(tip, between(tip, WRIST, -0.075), 0.07, 0.015, gold, 1);
  }
  strut(WRIST, { x: WRIST.x + 0.25, z: WRIST.z + 0.75 }, 0.15, 0.02, gold, 2);
  strut({ x: ELBOW.x - 0.05, z: ELBOW.z - 0.1 }, { x: ELBOW.x + 0.05, z: ELBOW.z + 0.3 }, 0.12, 0.03, gold, 1);

  for (const side of [0.05, -0.05]) {
    for (const [x, z, size] of STARS) {
      const at = [[size, 0], [0, size], [-size, 0], [0, -size]].map(([dx, dz]) => put({ x: x + dx, z: z + dz }, side, 0.2, star));
      lights.push(at[0], at[1], at[2], at[0], at[2], at[3]);
    }
    for (const [a, b] of LINKS) {
      const [ax, az] = STARS[a], [bx, bz] = STARS[b], long = Math.hypot(bx - ax, bz - az), sx = -(bz - az) / long * 0.025, sz = (bx - ax) / long * 0.025;
      const at = [[ax + sx, az + sz], [bx + sx, bz + sz], [bx - sx, bz - sz], [ax - sx, az - sz]].map(([x, z]) => put({ x, z }, side * 0.8, 0.2, thread));
      lights.push(at[0], at[1], at[2], at[0], at[2], at[3]);
    }
  }

  const hide = kit.own(realm.glow('#ffffff', '#2440a8', 0.42));
  hide.vertexColors = true;
  hide.side = THREE.DoubleSide;
  Object.assign(hide, { flatShading: true });
  const shine = kit.own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const count = restX.length;
  const spread = (): Three.Mesh => {
    const geo = kit.own(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3).fill(0.577), 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex([...skin, ...lights]);
    geo.addGroup(0, skin.length, 0);
    geo.addGroup(skin.length, lights.length, 1);
    const mesh = new THREE.Mesh(geo, [hide, shine]);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  };
  const meshes: [Three.Mesh, Three.Mesh] = [spread(), spread()];

  const outX = new Float32Array(COLUMNS + 1), outY = new Float32Array(COLUMNS + 1), beat: Beat = { lift: 0, fold: 0 }, width = SPAN / COLUMNS;
  const rightAt = meshes[0].geometry.attributes.position, leftAt = meshes[1].geometry.attributes.position;
  return {
    meshes,
    flap(phase, power, raise, furl) {
      const fold = wingbeat(phase, beat).fold * power, speed = wingbeat(phase + 0.06, beat).lift - wingbeat(phase, beat).lift;
      for (let k = 0; k < COLUMNS; k++) {
        const u = (k + 0.5) / COLUMNS, lift = wingbeat(phase - u * 0.17, beat).lift;
        const angle = raise + lift * power * (0.62 + 0.3 * u) - fold * 1.15 * ramp(u, 0.34, 0.62) + furl * (0.5 - u * 1.2);
        const reach = width * (1 - fold * 0.2 * u) * (1 - 0.78 * furl);
        outX[k + 1] = outX[k] + Math.cos(angle) * reach;
        outY[k + 1] = outY[k] + Math.sin(angle) * reach;
      }
      const puff = -speed * power * 1.6 + 0.12;
      for (let k = 0; k < count; k++) {
        const place = Math.min(COLUMNS - 0.001, restX[k] / width), column = Math.floor(place), f = place - column, u = clamp01(restX[k] / SPAN);
        const x = mix(outX[column], outX[column + 1], f), y = mix(outY[column], outY[column + 1], f) + restY[k] + slack[k] * puff;
        const z = restZ[k] - fold * u * u * 1.5 - furl * u * 2.2;
        rightAt.setXYZ(k, x, y, z);
        leftAt.setXYZ(k, -x, y, z);
      }
      rightAt.needsUpdate = true;
      leftAt.needsUpdate = true;
    },
  };
}
