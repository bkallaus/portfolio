import type * as Three from 'three';
import type { Kit } from '../../beasts/kit.ts';
import type { Realm } from '../../realm.ts';

export type Hollow = { root: Three.Group; floor: Three.MeshBasicMaterial; tint(light: number, glow: number): void };

const mixed = (a: number, b: number, t: number) => a + (b - a) * t;

export function openHollow(realm: Realm, kit: Kit, rim: readonly (readonly [number, number])[], depth: number): Hollow {
  const { THREE } = realm, root = new THREE.Group();
  const lid = new THREE.Shape(rim.map(([x, z]) => new THREE.Vector2(x, -z))), cover = kit.own(new THREE.ShapeGeometry(lid).rotateX(-Math.PI / 2));
  const outline = kit.own(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp }));
  const bore = kit.own(new THREE.ShaderMaterial({
    depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc,
    vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'void main() { gl_FragDepthEXT = 0.99999; gl_FragColor = vec4(0.03, 0.04, 0.03, 1.0); }',
  }));
  bore.extensions.fragDepth = true;
  [outline, bore].forEach((paint, k) => {
    const mask = new THREE.Mesh(cover, paint);
    mask.position.y = 0.03;
    mask.renderOrder = 1 + k * 0.1;
    root.add(mask);
  });

  const spots: number[] = [], shades: number[] = [], layers = [0, 0.3, 0.62, 1], dig = [new THREE.Color('#6b513a'), new THREE.Color('#4c3a2c'), new THREE.Color('#33291f'), new THREE.Color('#1d1a14')], tone = new THREE.Color();
  const corner = (k: number, layer: number): [number, number, number] => {
    const [x, z] = rim[k % rim.length], f = layers[layer], squeeze = 1 - f * 0.2 - (layer === 1 || layer === 2 ? 0.05 * realm.hash(k % rim.length, layer, 71) : 0);
    return [x * squeeze, 0.03 - depth * f, z * squeeze];
  };
  for (let layer = 0; layer < layers.length - 1; layer++) for (let k = 0; k < rim.length; k++) {
    const a = corner(k, layer), b = corner(k + 1, layer), c = corner(k + 1, layer + 1), d = corner(k, layer + 1), facing = 0.72 + 0.28 * realm.hash(k, layer, 72);
    for (const [p, l] of [[a, layer], [c, layer + 1], [b, layer], [a, layer], [d, layer + 1], [c, layer + 1]] as const) {
      spots.push(...p);
      tone.copy(dig[l]).multiplyScalar(facing);
      shades.push(tone.r, tone.g, tone.b);
    }
  }
  const wall = kit.own(new THREE.BufferGeometry());
  wall.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  wall.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  const soil = kit.own(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), floor = kit.own(new THREE.MeshBasicMaterial({ color: '#12240f' }));
  const sides = new THREE.Mesh(wall, soil), bed = new THREE.Mesh(cover, floor);
  sides.renderOrder = bed.renderOrder = 2;
  bed.position.y = 0.03 - depth;
  bed.scale.set(0.82, 1, 0.82);
  root.add(sides, bed);

  return {
    root,
    floor,
    tint(light, glow) {
      soil.color.setRGB(mixed(0.32, 1, light) + glow * 0.12, mixed(0.36, 1, light) + glow * 0.6, mixed(0.4, 1, light) + glow * 0.16);
      floor.color.setRGB(0.04 + glow * 0.3, 0.09 + glow * 0.95, 0.04 + glow * 0.32);
    },
  };
}
