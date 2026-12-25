export type Solid = { spots: Float32Array; normals: Int8Array; paint: Uint8Array; faces: Uint16Array };

const FINE = 32767;
const even = (bytes: number) => (bytes + 3) & ~3;

const sizeOf = ({ spots, faces }: Solid): number => {
  const corners = spots.length / 3;
  return 12 + even(corners * 6) + even(corners * 3) + corners * 4 + even(faces.length * 2);
};

export function packed(solids: readonly Solid[]): Uint8Array {
  const bytes = new Uint8Array(4 + solids.reduce((sum, solid) => sum + sizeOf(solid), 0));
  const view = new DataView(bytes.buffer);
  view.setUint32(0, solids.length, true);
  let at = 4;
  for (const { spots, normals, paint, faces } of solids) {
    const corners = spots.length / 3;
    const reach = spots.reduce((most, value) => Math.max(most, Math.abs(value)), 1e-6);
    view.setUint32(at, corners, true);
    view.setUint32(at + 4, faces.length, true);
    view.setFloat32(at + 8, reach, true);
    at += 12;
    new Int16Array(bytes.buffer, at, spots.length).set(spots.map((value) => Math.round((value / reach) * FINE)));
    at += even(corners * 6);
    bytes.set(new Uint8Array(normals.buffer, normals.byteOffset, normals.byteLength), at);
    at += even(corners * 3);
    bytes.set(paint, at);
    at += corners * 4;
    new Uint16Array(bytes.buffer, at, faces.length).set(faces);
    at += even(faces.length * 2);
  }
  return bytes;
}

export function unpacked(buffer: ArrayBuffer): Solid[] {
  const view = new DataView(buffer);
  let at = 4;
  return Array.from({ length: view.getUint32(0, true) }, () => {
    const corners = view.getUint32(at, true);
    const edges = view.getUint32(at + 4, true);
    const reach = view.getFloat32(at + 8, true);
    at += 12;
    const spots = Float32Array.from(new Int16Array(buffer, at, corners * 3), (value) => (value / FINE) * reach);
    at += even(corners * 6);
    const normals = new Int8Array(buffer, at, corners * 3);
    at += even(corners * 3);
    const paint = new Uint8Array(buffer, at, corners * 4);
    at += corners * 4;
    const faces = new Uint16Array(buffer, at, edges);
    at += even(edges * 2);
    return { spots, normals, paint, faces };
  });
}
