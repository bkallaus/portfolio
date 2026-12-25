import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { rgbOf } from './dye.ts';
import { BULGE, type Form, type Piece } from './piece.ts';

export type Detail = 'mini' | 'fine' | 'coarse';
export type Finish = 'plain' | 'miniature';
export type Clay = { mould(pieces: readonly Piece[], detail?: Detail, finish?: Finish): Three.BufferGeometry };

type Lump = { spots: number[]; normals: number[]; faces: number[]; edges?: number[] };

const BEVEL = 0.14;
const DRUM_SIDES = { mini: 18, fine: 10, coarse: 6 };
const ORBS: Record<Detail, Record<'ball' | 'bead', readonly [number, number]>> = { mini: { ball: [22, 14], bead: [12, 8] }, fine: { ball: [10, 6], bead: [7, 4] }, coarse: { ball: [6, 4], bead: [4, 2] } };

function quilt(rows: readonly (readonly [number, number])[], sides: number, soft: number): Lump {
  const spots: number[] = [];
  const faces: number[] = [];
  const bend = (v: number) => Math.sign(v) * Math.abs(v) ** soft;
  for (const [radius, y] of rows)
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      spots.push(bend(Math.sin(a)) * radius, y, bend(Math.cos(a)) * radius);
    }
  for (let r = 0; r < rows.length - 1; r++)
    for (let s = 0; s < sides; s++) {
      const next = (s + 1) % sides;
      const a = r * sides + s;
      const b = r * sides + next;
      const c = (r + 1) * sides + next;
      const d = (r + 1) * sides + s;
      if (rows[r][0] > 0) faces.push(a, b, c);
      if (rows[r + 1][0] > 0) faces.push(a, c, d);
    }
  return { spots, normals: [], faces };
}

function orb(form: 'ball' | 'bead', detail: Detail): Lump {
  const [sides, bands] = ORBS[detail][form];
  const rows = Array.from({ length: bands + 1 }, (_, k): [number, number] => {
    const a = -Math.PI / 2 + (k / bands) * Math.PI;
    return [k === 0 || k === bands ? 0 : (Math.cos(a) ** BULGE) / 2, (Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** BULGE) / 2];
  });
  return quilt(rows, sides, BULGE);
}

function halfOrb(detail: Detail): Lump {
  const bands = detail === 'coarse' ? 2 : 4;
  const rows = Array.from({ length: bands + 1 }, (_, k): [number, number] => {
    const a = (k / bands) * (Math.PI / 2);
    return [k === bands ? 0 : (Math.cos(a) ** 0.85) / 2, Math.sin(a) ** 0.95 - 0.5];
  });
  return quilt([[0, -0.5], [0.48, -0.5], ...rows], detail === 'coarse' ? 7 : 12, 0.92);
}

function barrel(taper: number, detail: Detail): Lump {
  const top = 0.5 * Math.min(1, taper);
  const base = 0.5 * Math.min(1, 1 / taper);
  const at = (y: number) => base + (top - base) * (y + 0.5);
  if (detail === 'coarse') return quilt([[0, -0.5], [base, -0.5], [top, 0.5], [0, 0.5]], DRUM_SIDES.coarse, 1);
  return quilt([[0, -0.5], [at(-0.5) * 0.86, -0.5], [at(-0.4), -0.4], [at(0.4), 0.4], [at(0.5) * 0.86, 0.5], [0, 0.5]], DRUM_SIDES[detail], 1);
}

function facets(polygons: readonly (readonly (readonly number[])[])[]): Lump {
  const lump: Lump = { spots: [], normals: [], faces: [] };
  for (const polygon of polygons) {
    const start = lump.spots.length / 3;
    const [a, b, c] = polygon;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const outward = n[0] * a[0] + n[1] * a[1] + n[2] * a[2] >= 0;
    const long = Math.hypot(n[0], n[1], n[2]) * (outward ? 1 : -1);
    n = n.map((x) => x / long);
    for (const spot of polygon) {
      lump.spots.push(spot[0], spot[1], spot[2]);
      lump.normals.push(n[0], n[1], n[2]);
    }
    for (let k = 1; k < polygon.length - 1; k++) lump.faces.push(start, start + (outward ? k : k + 1), start + (outward ? k + 1 : k));
  }
  return lump;
}

function chamfered(detail: Detail): Lump {
  const flat = detail === 'coarse' ? 0.5 : 0.5 - BEVEL;
  const signs = [-1, 1];
  const polygons: number[][][] = [];
  const spot = (axis: number, a: number, b: number, c: number) => {
    const out = [0, 0, 0];
    out[axis] = a;
    out[(axis + 1) % 3] = b;
    out[(axis + 2) % 3] = c;
    return out;
  };
  for (let axis = 0; axis < 3; axis++)
    for (const s of signs) {
      polygons.push([spot(axis, s / 2, -flat, -flat), spot(axis, s / 2, flat, -flat), spot(axis, s / 2, flat, flat), spot(axis, s / 2, -flat, flat)]);
      if (detail === 'coarse') continue;
      for (const t of signs)
        polygons.push([
          spot(axis, -flat, s / 2, t * flat),
          spot(axis, flat, s / 2, t * flat),
          spot(axis, flat, s * flat, t / 2),
          spot(axis, -flat, s * flat, t / 2),
        ]);
    }
  if (detail !== 'coarse') for (const x of signs) for (const y of signs) for (const z of signs) polygons.push([[x / 2, y * flat, z * flat], [x * flat, y / 2, z * flat], [x * flat, y * flat, z / 2]]);
  return facets(polygons);
}

function hoop(detail: Detail): Lump {
  const around = detail === 'mini' ? 28 : detail === 'fine' ? 12 : 7;
  const tube = detail === 'mini' ? 6 : detail === 'fine' ? 4 : 3;
  const lump: Lump = { spots: [], normals: [], faces: [] };
  for (let r = 0; r < around; r++)
    for (let s = 0; s < tube; s++) {
      const a = (r / around) * Math.PI * 2;
      const b = (s / tube) * Math.PI * 2;
      const reach = 0.44 + Math.cos(b) * 0.06;
      lump.spots.push(Math.cos(a) * reach, Math.sin(a) * reach, Math.sin(b) * 0.5);
      lump.normals.push(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b));
      const nr = ((r + 1) % around) * tube;
      const ns = (s + 1) % tube;
      lump.faces.push(r * tube + s, nr + s, nr + ns, r * tube + s, nr + ns, r * tube + ns);
    }
  return lump;
}

function jewel(): Lump {
  const ringed = Array.from({ length: 6 }, (_, k) => [Math.sin((k * Math.PI) / 3) / 2, 0, Math.cos((k * Math.PI) / 3) / 2]);
  return facets(ringed.flatMap((spot, k) => [
    [spot, ringed[(k + 1) % 6], [0, 0.5, 0]],
    [spot, ringed[(k + 1) % 6], [0, -0.5, 0]],
  ]));
}

function sword(shoulder: number): Lump {
  const base = -0.5;
  const y = shoulder - 0.5;
  const at = (x: number, height: number, z: number) => [x, height, z];
  const rings = [base, y].map((height) => [at(0.5, height, 0), at(0, height, 0.5), at(-0.5, height, 0), at(0, height, -0.5)]);
  const tip = at(0, 0.5, 0);
  return facets([
    ...[0, 1, 2, 3].map((k) => [rings[0][k], rings[0][(k + 1) % 4], rings[1][(k + 1) % 4], rings[1][k]]),
    ...[0, 1, 2, 3].map((k) => [rings[1][k], rings[1][(k + 1) % 4], tip]),
    [...rings[0]],
  ]);
}

function turned(rows: readonly (readonly [number, number])[], detail: Detail): Lump {
  const first = rows[0];
  const last = rows[rows.length - 1];
  return quilt([[0, first[1]], ...rows, [0, last[1]]], detail === 'mini' ? 24 : detail === 'fine' ? 12 : 7, 1);
}

function plate(outline: readonly (readonly [number, number])[], dome: number, bend: number): Lump {
  const lump: Lump = { spots: [], normals: [], faces: [], edges: [] };
  const rings = [0.02, 0.3, 0.55, 0.78, 0.9, 1];
  const count = outline.length;
  const add = (x: number, y: number, z: number, edge: number) => {
    lump.spots.push(x, y, z - bend * x * x);
    lump.edges.push(edge);
  };
  for (const t of rings) for (const [x, y] of outline) add(x * t, y * t, 0.5 + dome * (1 - t * t) - (t === 1 ? 0.45 : 0), t >= 0.9 ? 0.26 : 0);
  for (const t of [1, 0.6, 0.02]) for (const [x, y] of outline) add(x * t, y * t, -0.5 + dome * (1 - t * t) * 0.8, 0);
  let area = 0;
  outline.forEach(([x, y], k) => {
    const [nx, ny] = outline[(k + 1) % count];
    area += x * ny - nx * y;
  });
  for (let r = 0; r < rings.length + 2; r++)
    for (let k = 0; k < count; k++) {
      const next = (k + 1) % count;
      const [a, b, c, d] = [r * count + k, r * count + next, (r + 1) * count + next, (r + 1) * count + k];
      if (area > 0) lump.faces.push(a, c, b, a, d, c);
      else lump.faces.push(a, b, c, a, c, d);
    }
  return lump;
}

function quill(curve: number, detail: Detail): Lump {
  const long = detail === 'mini' ? 14 : detail === 'fine' ? 7 : 4;
  const lump: Lump = { spots: [], normals: [], faces: [], edges: [] };
  const across = [-1, -0.86, -0.14, 0, 0.14, 0.86, 1];
  for (const side of [1, -1]) {
    const start = lump.spots.length / 3;
    for (let j = 0; j <= long; j++) {
      const t = j / long;
      const half = 0.5 * Math.min(1, 0.45 + t * 2.2) * (t > 0.6 ? Math.sqrt(Math.max(0, 1 - ((t - 0.6) / 0.4) ** 2)) : 1);
      for (const u of across) {
        lump.spots.push(curve * t * t + u * half + (u > 0 ? 0 : 0.12 * t * half), t - 0.5, side * (Math.abs(u) < 0.1 ? 0.5 : Math.abs(u) < 0.2 ? 0.16 : 0.12 * (1 - Math.abs(u)) + 0.02));
        lump.edges.push(Math.abs(u) > 0.8 ? 0.2 : Math.abs(u) < 0.1 ? 0.24 : -0.12);
      }
    }
    for (let j = 0; j < long; j++)
      for (let k = 0; k < across.length - 1; k++) {
        const a = start + j * across.length + k;
        const c = a + across.length;
        if (side > 0) lump.faces.push(a, a + 1, c, a + 1, c + 1, c);
        else lump.faces.push(a, c, a + 1, a + 1, c, c + 1);
      }
  }
  return lump;
}

function cloth(flare: number, sway: number, detail: Detail, torn = 0): Lump {
  const wide = detail === 'coarse' ? 8 : 40;
  const long = detail === 'coarse' ? 3 : 14;
  const lump: Lump = { spots: [], normals: [], faces: [] };
  const ragged = (u: number) => 1 - torn * (0.5 + 0.28 * Math.sin(u * 23) + 0.22 * Math.sin(u * 61 + 1) + (Math.sin(u * 41 + 2) > 0.72 ? 0.5 : 0));
  const spot = (u: number, reach: number, inner: number) => {
    const v = reach * ragged(u);
    const side = u * 2 - 1;
    const fold = Math.sin(u * Math.PI * 7 + v * 1.6) * 0.09 * v ** 0.8 + Math.sin(u * Math.PI * 3 + 1) * 0.06 * v;
    return [side * 0.5 * (1 / flare + (1 - 1 / flare) * v) + sway * v * v, 0.5 - v + Math.sin(u * Math.PI * 7) * 0.018 * v, (side * side - 1) * 0.34 - fold - v * v * 0.3 + inner];
  };
  for (const [inner, face] of [[0, -1], [0.05, 1]]) {
    const start = lump.spots.length / 3;
    for (let j = 0; j <= long; j++)
      for (let i = 0; i <= wide; i++) {
        const [u, v] = [i / wide, j / long];
        const step = 0.01;
        const here = spot(u, v, inner);
        const across = spot(u + step, v, inner).map((value, k) => value - here[k]);
        const down = spot(u, v + step, inner).map((value, k) => value - here[k]);
        const normal = [across[1] * down[2] - across[2] * down[1], across[2] * down[0] - across[0] * down[2], across[0] * down[1] - across[1] * down[0]];
        const length = Math.hypot(normal[0], normal[1], normal[2]) * (normal[2] * face >= 0 ? 1 : -1);
        lump.spots.push(here[0], here[1], here[2]);
        lump.normals.push(normal[0] / length, normal[1] / length, normal[2] / length);
        if (i === wide || j === long) continue;
        const a = start + j * (wide + 1) + i;
        const c = a + wide + 1;
        if (face > 0) lump.faces.push(a, c, a + 1, a + 1, c, c + 1);
        else lump.faces.push(a, a + 1, c, a + 1, c + 1, c);
      }
  }
  return lump;
}

const SHAPES: Record<Exclude<Form, 'drum' | 'blade' | 'drape' | 'turned' | 'plate' | 'quill'>, (detail: Detail) => Lump> = { slab: chamfered, ball: (detail) => orb('ball', detail), bead: (detail) => orb('bead', detail), dome: halfOrb, ring: hoop, gem: jewel };

function cast(p: Piece, taper: number, detail: Detail): Lump {
  switch (p.form) {
    case 'drum':
      return barrel(taper, detail);
    case 'blade':
      return sword(p.taper ?? 0.72);
    case 'drape':
      return cloth(p.taper ?? 1.7, p.sway ?? 0, detail, p.shape?.[0][0] ?? 0);
    case 'turned':
      return turned(p.shape, detail);
    case 'plate':
      return plate(p.shape, p.taper ?? 0, p.sway ?? 0);
    case 'quill':
      return quill(p.sway ?? 0, detail);
    default:
      return SHAPES[p.form](detail);
  }
}

const CELL = 0.016;
const PROBES = [[0, 1, 0], [0.8, 0.5, 0], [-0.8, 0.5, 0], [0, 0.5, 0.8], [0, 0.5, -0.8], [0.6, -0.2, 0.6], [-0.6, -0.2, 0.6], [0.6, -0.2, -0.6], [-0.6, -0.2, -0.6], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

function shadeRecesses(spots: Float32Array, normals: Int8Array, colors: Uint8Array, faces: Uint16Array | Uint32Array, lit: Uint8Array): void {
  const filled = new Set<number>();
  const cell = (x: number, y: number, z: number) => (Math.floor(x / CELL) + 512) * 1048576 + (Math.floor(y / CELL) + 512) * 1024 + Math.floor(z / CELL) + 512;
  for (let f = 0; f < faces.length; f += 3) {
    const [a, b, c] = [faces[f] * 3, faces[f + 1] * 3, faces[f + 2] * 3];
    const reach = Math.max(Math.hypot(spots[a] - spots[b], spots[a + 1] - spots[b + 1], spots[a + 2] - spots[b + 2]), Math.hypot(spots[a] - spots[c], spots[a + 1] - spots[c + 1], spots[a + 2] - spots[c + 2]));
    const steps = Math.min(14, Math.ceil(reach / CELL));
    for (let i = 0; i <= steps; i++)
      for (let j = 0; j <= steps - i; j++) {
        const [u, v] = [i / steps, j / steps];
        const w = 1 - u - v;
        filled.add(cell(spots[a] * w + spots[b] * u + spots[c] * v, spots[a + 1] * w + spots[b + 1] * u + spots[c + 1] * v, spots[a + 2] * w + spots[b + 2] * u + spots[c + 2] * v));
      }
  }
  for (let v = 0; v < spots.length; v += 3) {
    if (lit[v / 3]) continue;
    const [nx, ny, nz] = [normals[v] / 127, normals[v + 1] / 127, normals[v + 2] / 127];
    let shut = 0;
    let all = 0;
    for (const [px, py, pz] of PROBES) {
      const facing = px * nx + py * ny + pz * nz;
      if (facing < 0.15) continue;
      for (const far of [1.9, 3.2, 5, 8]) {
        all += facing / far;
        if (filled.has(cell(spots[v] + (px * 0.75 + nx * 0.6) * far * CELL, spots[v + 1] + (py * 0.75 + ny * 0.6) * far * CELL, spots[v + 2] + (pz * 0.75 + nz * 0.6) * far * CELL))) shut += facing / far;
      }
    }
    const open = 1 - 0.78 * Math.min(1, (shut / Math.max(0.01, all)) * 1.35);
    for (let c = 0; c < 3; c++) colors[v + c] = Math.round(colors[v + c] * (c === 2 ? open ** 0.92 : open));
  }
}

export function openClay(realm: Realm): Clay {
  const { THREE } = realm;
  const lumps = new Map<string, Lump>();
  const place = new THREE.Matrix4();
  const spin = new THREE.Matrix4();
  const turn = new THREE.Euler();
  const spot = new THREE.Vector3();
  const facing = new THREE.Vector3();

  const smoothed = (lump: Lump): Lump => {
    if (lump.normals.length) return lump;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lump.spots, 3));
    geo.setIndex(lump.faces);
    geo.computeVertexNormals();
    return { ...lump, normals: Array.from(geo.attributes.normal.array) };
  };
  const lumpFor = (p: Piece, detail: Detail): Lump => {
    const taper = p.taper ?? 1;
    const key = `${detail} ${p.form}${p.taper ?? ''}/${p.sway ?? ''}/${p.shape ?? ''}`;
    let lump = lumps.get(key);
    if (!lump) {
      lump = smoothed(cast(p, taper, detail));
      lumps.set(key, lump);
    }
    return lump;
  };

  return {
    mould(pieces, detail = 'fine', finish = 'plain') {
      let corners = 0;
      let edges = 0;
      for (const p of pieces) {
        const lump = lumpFor(p, detail);
        corners += lump.spots.length / 3;
        edges += lump.faces.length;
      }
      const spots = new Float32Array(corners * 3);
      const normals = new Int8Array(corners * 3);
      const colors = new Uint8Array(corners * 3);
      const faces = corners > 65535 ? new Uint32Array(edges) : new Uint16Array(edges);
      const lit = new Uint8Array(corners);
      const gloss = new Uint8Array(corners);
      let v = 0;
      let f = 0;
      for (const p of pieces) {
        const lump = lumpFor(p, detail);
        const rgb = rgbOf(p.color);
        const [w, h, d] = p.size;
        turn.set(p.turn?.[0] ?? 0, p.turn?.[1] ?? 0, p.turn?.[2] ?? 0);
        spin.makeRotationFromEuler(turn);
        place.copy(spin).setPosition(p.at[0], p.at[1], p.at[2]);
        for (const face of lump.faces) faces[f++] = v + face;
        for (let k = 0; k < lump.spots.length; k += 3, v++) {
          spot.set(lump.spots[k] * w, lump.spots[k + 1] * h, lump.spots[k + 2] * d).applyMatrix4(place);
          facing.set(lump.normals[k] / w, lump.normals[k + 1] / h, lump.normals[k + 2] / d).normalize().applyMatrix4(spin);
          let painted = 0.94 + facing.y * 0.1 + lump.spots[k + 1] * 0.14;
          if (finish === 'miniature') {
            const crisp = p.form === 'slab' && Math.max(Math.abs(lump.normals[k]), Math.abs(lump.normals[k + 1]), Math.abs(lump.normals[k + 2])) < 0.95 ? 0.26 : (lump.edges?.[k / 3] ?? 0);
            const sky = facing.y > 0 ? facing.y ** 1.4 : 0;
            const shine = p.metal ? 0.84 + sky * 0.3 : 0.84 + facing.y * 0.18;
            painted = p.glow ? 1 : (shine + crisp + lump.spots[k + 1] * 0.16) * Math.min(1.04, 0.8 + spot.y * 0.2);
            lit[v] = p.glow ? 1 : 0;
            gloss[v] = p.glow ? 255 : p.metal ? 128 : 0;
          }
          spots.set([spot.x, spot.y, spot.z], v * 3);
          facing.y += 0.22;
          facing.normalize();
          for (let c = 0; c < 3; c++) {
            normals[v * 3 + c] = Math.round(facing.getComponent(c) * 127);
            colors[v * 3 + c] = Math.min(255, rgb[c] * painted);
          }
        }
      }
      if (finish === 'miniature') shadeRecesses(spots, normals, colors, faces, lit);
      const geo = new THREE.BufferGeometry();
      if (finish === 'miniature') geo.setAttribute('gloss', new THREE.BufferAttribute(gloss, 1, true));
      geo.setAttribute('position', new THREE.BufferAttribute(spots, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3, true));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3, true));
      geo.setIndex(new THREE.BufferAttribute(faces, 1));
      geo.computeBoundingSphere();
      return geo;
    },
  };
}
