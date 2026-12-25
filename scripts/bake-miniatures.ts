import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import * as THREE from 'three';
import { openClay } from '../apps/meepleton/src/avatars/clay.ts';
import { packed, type Solid } from '../apps/meepleton/src/figures/pack.ts';
import { SLOTS, type Warband } from '../apps/meepleton/src/figures/roster.ts';
import type { Clan, Realm } from '../apps/meepleton/src/realm.ts';

const app = path.join(import.meta.dirname, '..', 'apps', 'meepleton');
const out = path.join(import.meta.dirname, '..', 'public', 'meepleton', 'figures');
const SHARPNESS = 900;
const CLOSE = 8000;
const NEAR = 3200;
const FAR = 1100;
const LIVERIES: Record<string, Clan['livery']> = {
  Drakmar: { primary: '#9b3038', secondary: '#e2c99a', metal: '#3f3a44', emblem: 'flame' },
  Skarn: { primary: '#5c6b34', secondary: '#c9bb8e', metal: '#8a7a55', emblem: 'moon' },
  Hollowmere: { primary: '#2f6f78', secondary: '#dcd6c0', metal: '#9a9488', emblem: 'tower' },
  Aurelin: { primary: '#3d57a3', secondary: '#f0e6cc', metal: '#c79a45', emblem: 'star' },
};

const eyes = Array.from({ length: 46 }, (_, k) => {
  const height = 1 - (k / 45) * 1.25;
  const turn = k * 2.399963;
  const flat = Math.sqrt(1 - height * height);
  return new THREE.Vector3(Math.cos(turn) * flat, height, Math.sin(turn) * flat);
});

function seen(spots: Float32Array, faces: ArrayLike<number>, reach: number): Uint32Array {
  const count = faces.length / 3;
  const visible = new Uint8Array(count);
  const depth = new Float32Array(SHARPNESS * SHARPNESS);
  const owner = new Int32Array(SHARPNESS * SHARPNESS);
  const flat = new Float32Array(spots.length);
  const half = SHARPNESS / 2;
  for (const eye of eyes) {
    const across = new THREE.Vector3(0, 1, 0).cross(eye);
    if (across.lengthSq() < 1e-4) across.set(1, 0, 0);
    across.normalize();
    const up = eye.clone().cross(across);
    for (let v = 0; v < spots.length; v += 3) {
      const [x, y, z] = [spots[v], spots[v + 1] - reach * 0.45, spots[v + 2]];
      flat[v] = half + ((x * across.x + y * across.y + z * across.z) / reach) * half;
      flat[v + 1] = half + ((x * up.x + y * up.y + z * up.z) / reach) * half;
      flat[v + 2] = x * eye.x + y * eye.y + z * eye.z;
    }
    depth.fill(Number.NEGATIVE_INFINITY);
    owner.fill(-1);
    for (let f = 0; f < count; f++) {
      const [a, b, c] = [faces[f * 3] * 3, faces[f * 3 + 1] * 3, faces[f * 3 + 2] * 3];
      const [ax, ay, bx, by, cx, cy] = [flat[a], flat[a + 1], flat[b], flat[b + 1], flat[c], flat[c + 1]];
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-9) continue;
      const [left, right] = [Math.max(0, Math.floor(Math.min(ax, bx, cx))), Math.min(SHARPNESS - 1, Math.ceil(Math.max(ax, bx, cx)))];
      const [low, high] = [Math.max(0, Math.floor(Math.min(ay, by, cy))), Math.min(SHARPNESS - 1, Math.ceil(Math.max(ay, by, cy)))];
      const slack = 0.6 / Math.max(1, Math.sqrt(Math.abs(area)));
      for (let y = low; y <= high; y++)
        for (let x = left; x <= right; x++) {
          const u = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / area;
          const v = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / area;
          const w = 1 - u - v;
          if (u < -slack || v < -slack || w < -slack) continue;
          const near = flat[a + 2] * u + flat[b + 2] * v + flat[c + 2] * w;
          const at = y * SHARPNESS + x;
          if (near <= depth[at]) continue;
          depth[at] = near;
          owner[at] = f;
        }
    }
    for (const f of owner) if (f >= 0) visible[f] = 1;
  }
  const kept: number[] = [];
  for (let f = 0; f < count; f++) if (visible[f]) kept.push(faces[f * 3], faces[f * 3 + 1], faces[f * 3 + 2]);
  return Uint32Array.from(kept);
}

type Model = { spots: Float32Array; traits: Float32Array; faces: Uint32Array };

function whittle({ spots, traits, faces }: Model, triangles: number): Uint32Array {
  const target = triangles * 3;
  if (faces.length <= target) return faces;
  const [kept] = MeshoptSimplifier.simplifyWithAttributes(faces, spots, 3, traits, 7, [0.25, 0.25, 0.25, 0.9, 0.9, 0.9, 0.5], null, target, 1, ['Prune', 'Permissive']);
  if (kept.length <= target * 1.25) return kept;
  const [rough] = MeshoptSimplifier.simplifySloppy(kept, spots, 3, null, target, 1);
  return rough;
}

function solid({ spots, traits }: Model, faces: Uint32Array): Solid {
  const order = new Map<number, number>();
  const index = Uint16Array.from(faces, (v) => {
    const known = order.get(v);
    if (known !== undefined) return known;
    order.set(v, order.size);
    return order.size - 1;
  });
  const kept = [...order.keys()];
  return {
    spots: Float32Array.from(kept.flatMap((v) => [spots[v * 3], spots[v * 3 + 1], spots[v * 3 + 2]])),
    normals: Int8Array.from(kept.flatMap((v) => [0, 1, 2].map((c) => Math.round(traits[v * 7 + c] * 127)))),
    paint: Uint8Array.from(kept.flatMap((v) => [0, 1, 2, 3].map((c) => Math.round(traits[v * 7 + 3 + c] * 255)))),
    faces: index,
  };
}

async function bake(name: string, warband: Warband): Promise<void> {
  const realm = { THREE } as unknown as Realm;
  const clay = openClay(realm);
  const folder = path.join(out, name.toLowerCase());
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  const distant: Solid[] = [];
  for (const slot of SLOTS)
    for (const [k, { title, sculpt }] of (warband[slot] ?? []).entries()) {
      const geo = clay.mould(sculpt(LIVERIES[name]), 'mini', 'miniature');
      const spots = geo.attributes.position.array as Float32Array;
      const { normal, color, gloss } = geo.attributes;
      const traits = new Float32Array((spots.length / 3) * 7);
      for (let v = 0; v < spots.length / 3; v++)
        traits.set([normal.array[v * 3] / 127, normal.array[v * 3 + 1] / 127, normal.array[v * 3 + 2] / 127, color.array[v * 3] / 255, color.array[v * 3 + 1] / 255, color.array[v * 3 + 2] / 255, gloss.array[v] / 255], v * 7);
      const reach = spots.reduce((most, value) => Math.max(most, Math.abs(value)), 0) * 1.25;
      const model: Model = { spots, traits, faces: seen(spots, geo.index.array, reach) };
      const versions = [CLOSE, NEAR, FAR].map((triangles) => solid(model, whittle(model, triangles)));
      writeFileSync(path.join(folder, `${slot}-${k}.bin`), packed(versions.slice(0, 2)));
      distant.push(versions[2]);
      console.log(`${name} ${slot} ${k} ${title}: ${geo.index.count / 3} sculpted, ${model.faces.length / 3} visible, ${versions.map((v) => v.faces.length / 3).join(' / ')}`);
    }
  writeFileSync(path.join(folder, 'far.bin'), packed(distant));
  const list = path.join(out, 'roster.json');
  const roster = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
  roster[name] = Object.fromEntries(SLOTS.map((slot) => [slot, (warband[slot] ?? []).map(({ title }) => title)]));
  writeFileSync(list, `${JSON.stringify(roster, null, 2)}\n`);
}

await MeshoptSimplifier.ready;
const wanted = process.argv.slice(2);
for (const name of Object.keys(LIVERIES)) {
  const source = path.join(app, 'src', 'figures', name.toLowerCase(), 'index.ts');
  if ((wanted.length && !wanted.includes(name)) || !existsSync(source)) continue;
  const warbands: Record<string, Warband> = await import(source);
  await bake(name, warbands[name.toUpperCase()]);
}
