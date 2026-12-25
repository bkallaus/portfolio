import type * as Three from 'three';
import type { Realm } from '../realm.ts';
import { rgbOf } from './dye.ts';
import { BULGE, type Form, type Piece } from './piece.ts';

export type Detail = 'fine' | 'coarse';
export type Clay = { mould(pieces: readonly Piece[], detail?: Detail): Three.BufferGeometry };

type Lump = { spots: number[]; normals: number[]; faces: number[] };

const BEVEL = 0.14;
const DRUM_SIDES = { fine: 10, coarse: 6 };
const ORBS: Record<Detail, Record<'ball' | 'bead', readonly [number, number]>> = { fine: { ball: [10, 6], bead: [7, 4] }, coarse: { ball: [6, 4], bead: [4, 2] } };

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
  const bands = detail === 'fine' ? 4 : 2;
  const rows = Array.from({ length: bands + 1 }, (_, k): [number, number] => {
    const a = (k / bands) * (Math.PI / 2);
    return [k === bands ? 0 : (Math.cos(a) ** 0.85) / 2, Math.sin(a) ** 0.95 - 0.5];
  });
  return quilt([[0, -0.5], [0.48, -0.5], ...rows], detail === 'fine' ? 12 : 7, 0.92);
}

function barrel(taper: number, detail: Detail): Lump {
  const top = 0.5 * Math.min(1, taper);
  const base = 0.5 * Math.min(1, 1 / taper);
  const at = (y: number) => base + (top - base) * (y + 0.5);
  if (detail === 'coarse') return quilt([[0, -0.5], [base, -0.5], [top, 0.5], [0, 0.5]], DRUM_SIDES.coarse, 1);
  return quilt([[0, -0.5], [at(-0.5) * 0.86, -0.5], [at(-0.4), -0.4], [at(0.4), 0.4], [at(0.5) * 0.86, 0.5], [0, 0.5]], DRUM_SIDES.fine, 1);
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
  const flat = detail === 'fine' ? 0.5 - BEVEL : 0.5;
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
  if (detail === 'fine') for (const x of signs) for (const y of signs) for (const z of signs) polygons.push([[x / 2, y * flat, z * flat], [x * flat, y / 2, z * flat], [x * flat, y * flat, z / 2]]);
  return facets(polygons);
}

function hoop(detail: Detail): Lump {
  const around = detail === 'fine' ? 12 : 7;
  const tube = detail === 'fine' ? 4 : 3;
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

const SHAPES: Record<Exclude<Form, 'drum'>, (detail: Detail) => Lump> = { slab: chamfered, ball: (detail) => orb('ball', detail), bead: (detail) => orb('bead', detail), dome: halfOrb, ring: hoop, gem: jewel };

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
    const key = `${detail} ${p.form}${p.form === 'drum' ? taper : ''}`;
    let lump = lumps.get(key);
    if (!lump) {
      lump = smoothed(p.form === 'drum' ? barrel(taper, detail) : SHAPES[p.form](detail));
      lumps.set(key, lump);
    }
    return lump;
  };

  return {
    mould(pieces, detail = 'fine') {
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
      const faces = new Uint16Array(edges);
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
          const painted = 0.94 + facing.y * 0.1 + lump.spots[k + 1] * 0.14;
          spots.set([spot.x, spot.y, spot.z], v * 3);
          facing.y += 0.22;
          facing.normalize();
          for (let c = 0; c < 3; c++) {
            normals[v * 3 + c] = Math.round(facing.getComponent(c) * 127);
            colors[v * 3 + c] = Math.min(255, rgb[c] * painted);
          }
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(spots, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3, true));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3, true));
      geo.setIndex(new THREE.BufferAttribute(faces, 1));
      geo.computeBoundingSphere();
      return geo;
    },
  };
}
