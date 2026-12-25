import type * as Three from 'three';
import { boulder, type Kit, loft, type Ring } from '../beasts/kit.ts';
import type { Livery, Paint, Realm } from '../realm.ts';

export type Vec = readonly [number, number, number];
export type Fire = { root: Three.Group; burn(now: number, strength: number): void };
export type Workshop = ReturnType<typeof openWorkshop>;

export const TIMBER = ['#6b4a33', '#7d5a3e', '#5a3f2d'];
export const STONE = ['#8f8a80', '#a29c90', '#7b766d', '#b0a99b'];
export const EARTH = ['#5a4433', '#6b523c', '#4a3829'];
const ROPE = '#b09a72';

const mixIn = (middle: number, edge: number, keep: number): number => middle + (edge - middle) * keep;

const discs = new WeakMap<Realm, Three.Texture>();

function softDisc(realm: Realm): Three.Texture {
  let disc = discs.get(realm);
  if (disc) return disc;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext('2d'), fade = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, strength] of [[0, 1], [0.18, 0.62], [0.45, 0.2], [0.75, 0.05], [1, 0]]) fade.addColorStop(at, `rgba(255,255,255,${strength})`);
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 64, 64);
  disc = new realm.THREE.CanvasTexture(canvas);
  discs.set(realm, disc);
  return disc;
}

function emblemOutline(realm: Realm, emblem: Livery['emblem']): Three.Shape[] {
  const { THREE } = realm, trace = (points: readonly (readonly [number, number])[]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  if (emblem === 'star') return [trace(Array.from({ length: 16 }, (_, k) => {
    const a = (k * Math.PI) / 8, r = k % 2 ? 0.17 : k % 4 ? 0.34 : 0.56;
    return [Math.sin(a) * r, Math.cos(a) * r] as const;
  }))];
  if (emblem === 'flame') {
    const blaze = new THREE.Shape();
    blaze.moveTo(0, -0.5);
    blaze.bezierCurveTo(0.46, -0.46, 0.44, 0.02, 0.24, 0.2);
    blaze.bezierCurveTo(0.24, 0.06, 0.18, 0, 0.12, -0.04);
    blaze.bezierCurveTo(0.2, 0.24, 0.06, 0.42, -0.06, 0.56);
    blaze.bezierCurveTo(-0.04, 0.3, -0.42, 0.16, -0.38, -0.16);
    blaze.bezierCurveTo(-0.36, -0.36, -0.2, -0.48, 0, -0.5);
    return [blaze];
  }
  if (emblem === 'moon') {
    const horns = new THREE.Shape();
    horns.absarc(0, 0, 0.5, -Math.PI * 0.66, Math.PI * 0.66, false);
    horns.absarc(-0.16, 0, 0.39, Math.PI * 0.62, -Math.PI * 0.62, true);
    return [horns];
  }
  if (emblem === 'tower') return [trace([[-0.36, -0.5], [-0.12, -0.5], [-0.12, -0.24], [0.12, -0.24], [0.12, -0.5], [0.36, -0.5], [0.28, 0.12], [0.42, 0.16], [0.42, 0.5], [0.24, 0.5], [0.24, 0.32], [0.1, 0.32], [0.1, 0.5], [-0.1, 0.5], [-0.1, 0.32], [-0.24, 0.32], [-0.24, 0.5], [-0.42, 0.5], [-0.42, 0.16], [-0.28, 0.12]])];
  if (emblem === 'crown') return [trace([[-0.44, -0.36], [0.44, -0.36], [0.52, 0.36], [0.22, 0.02], [0, 0.5], [-0.22, 0.02], [-0.52, 0.36]])];
  return [trace([[0, -0.52], [0.3, -0.12], [0.26, 0.24], [0, 0.56], [-0.26, 0.24], [-0.3, -0.12]])];
}

export function openWorkshop(realm: Realm, kit: Kit, livery: Livery) {
  const { THREE, part } = realm;
  let seed = 100;

  const rock = (parent: Three.Object3D, [w, h, d]: Vec, [x, y, z]: Vec, paint: Paint = STONE[seed % STONE.length]) => part(parent, boulder(realm, w, h, d, seed++), paint, x, y, z);
  const slab = (parent: Three.Object3D, [w, h, d]: Vec, [x, y, z]: Vec, paint: Paint, turn = 0) => {
    const block = part(parent, new THREE.BoxGeometry(w, h, d), paint, x, y, z);
    block.rotation.y = turn;
    return block;
  };
  const drum = (parent: Three.Object3D, top: number, bottom: number, h: number, [x, y, z]: Vec, paint: Paint, sides = 8) => part(parent, new THREE.CylinderGeometry(top, bottom, h, sides).translate(0, h / 2, 0), paint, x, y, z);
  const swept = (parent: Three.Object3D, rings: readonly Ring[], paint: Paint, sides = 8, boxy = 1) => part(parent, loft(realm, rings, { sides, boxy }), paint);
  const beam = (parent: Three.Object3D, from: Vec, to: Vec, thick: number, paint: Paint = TIMBER[seed++ % TIMBER.length]) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), long = a.distanceTo(b), log = part(parent, new THREE.BoxGeometry(thick, thick, long), paint);
    log.position.copy(a).add(b).multiplyScalar(0.5);
    log.lookAt(b);
    return log;
  };
  const tusk = (parent: Three.Object3D, path: readonly Vec[], thick: number, paint: Paint) => {
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), steps = path.length * 3, tube = new THREE.TubeGeometry(curve, steps, thick, 7), at = tube.attributes.position, middle = new THREE.Vector3();
    for (let k = 0; k < at.count; k++) {
      const f = Math.floor(k / 8) / steps, keep = 1 - f ** 1.4 * 0.96;
      curve.getPointAt(f, middle);
      at.setXYZ(k, mixIn(middle.x, at.getX(k), keep), mixIn(middle.y, at.getY(k), keep), mixIn(middle.z, at.getZ(k), keep));
    }
    return part(parent, tube, paint);
  };
  const rope = (parent: Three.Object3D, from: Vec, to: Vec, thick = 0.022) => beam(parent, from, to, thick, ROPE);
  const ladder = (parent: Three.Object3D, foot: Vec, top: Vec, across: Vec) => {
    const at = (end: Vec, s: number): Vec => [end[0] + across[0] * s, end[1] + across[1] * s, end[2] + across[2] * s], rungs = Math.max(3, Math.round(Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]) / 0.2));
    for (const s of [-0.12, 0.12]) beam(parent, at(foot, s), at(top, s), 0.035);
    for (let k = 1; k < rungs; k++) {
      const f = k / rungs, spot: Vec = [realm.lerp(foot[0], top[0], f), realm.lerp(foot[1], top[1], f), realm.lerp(foot[2], top[2], f)];
      beam(parent, at(spot, -0.12), at(spot, 0.12), 0.024);
    }
  };
  const crest = (parent: Three.Object3D, x: number, y: number, z: number, size: number, paint: Paint, thick = 0.05) => {
    const mark = part(parent, new THREE.ExtrudeGeometry(emblemOutline(realm, livery.emblem), { depth: thick, bevelEnabled: false, curveSegments: 7 }).scale(size, size, 1), paint, x, y, z);
    mark.castShadow = false;
    return mark;
  };
  const banner = (parent: Three.Object3D, x: number, z: number, h: number, turn = 0) => {
    const pole = new THREE.Group(), cloth = new THREE.Shape(), w = h * 0.15, long = h * 0.5;
    cloth.moveTo(-w, 0);
    cloth.lineTo(w, 0);
    cloth.lineTo(w, -long);
    cloth.lineTo(0, -long + w * 0.8);
    cloth.lineTo(-w, -long);
    pole.position.set(x, 0, z);
    pole.rotation.y = turn;
    parent.add(pole);
    drum(pole, 0.026, 0.036, h, [0, 0, 0], TIMBER[2], 6);
    beam(pole, [-w * 1.2, h * 0.94, 0], [w * 1.2, h * 0.94, 0], 0.035, TIMBER[2]);
    part(pole, new THREE.ExtrudeGeometry(cloth, { depth: 0.016, bevelEnabled: false }), livery.primary, 0, h * 0.93, 0.02);
    crest(pole, 0, h * 0.93 - long * 0.42, 0.03, w * 1.35, livery.secondary, 0.016);
    part(pole, new THREE.OctahedronGeometry(0.06, 0), livery.metal, 0, h + 0.04, 0);
  };
  const lamp = (color: string, emissive: string, power = 0.6) => kit.own(realm.glow(color, emissive, power));
  const light = (color: string) => kit.own(new THREE.MeshBasicMaterial({ color }));
  const halo = (parent: Three.Object3D, color: string, size: number, [x, y, z]: Vec) => {
    const paint = kit.own(new THREE.SpriteMaterial({ map: softDisc(realm), color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })), sprite = new THREE.Sprite(paint);
    sprite.scale.set(size, size, 1);
    sprite.position.set(x, y, z);
    parent.add(sprite);
    return sprite;
  };
  const groundGlow = (color: string, x: number, z: number, size: number) => {
    const paint = kit.own(new THREE.MeshBasicMaterial({ map: softDisc(realm), color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })), patch = new THREE.Mesh(kit.own(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2)), paint);
    patch.position.set(x, 0.028, z);
    patch.renderOrder = 1;
    kit.show(patch);
    return { patch, paint };
  };
  const tongue = kit.own(new THREE.ConeGeometry(1, 1, 6, 3).translate(0, 0.5, 0));
  const bent = tongue.attributes.position;
  for (let k = 0; k < bent.count; k++) {
    const y = bent.getY(k), belly = y < 0.05 ? 0.6 : y < 0.5 ? 1.15 : 1;
    bent.setXYZ(k, bent.getX(k) * belly + y * y * 0.18, y, bent.getZ(k) * belly);
  }
  const fire = (parent: Three.Object3D, [x, y, z]: Vec, size: number, outer: Three.Material, inner: Three.Material): Fire => {
    const root = new THREE.Group(), flames: [Three.Mesh, number, number][] = [];
    root.position.set(x, y, z);
    parent.add(root);
    for (const [paint, wide, tall, off] of [[outer, 0.3, 1, 0], [outer, 0.2, 0.7, 2.1], [outer, 0.2, 0.62, 4.2], [inner, 0.17, 0.62, 1]] as const) {
      const flame = new THREE.Mesh(tongue, paint);
      flame.position.set(off && paint === outer ? Math.sin(off) * size * 0.16 : 0, 0, off && paint === outer ? Math.cos(off) * size * 0.16 : 0);
      flame.rotation.y = off;
      root.add(flame);
      flames.push([flame, wide * size, tall * size]);
    }
    return {
      root,
      burn(now, strength) {
        root.visible = strength > 0.03;
        if (!root.visible) return;
        flames.forEach(([flame, wide, tall], k) => {
          const lick = realm.reduced ? 1 : 0.84 + 0.2 * Math.sin(now / 90 + k * 2.3 + x * 5) + 0.12 * Math.sin(now / 47 + k * 4.1 + z * 7);
          flame.scale.set(wide * (0.6 + strength * 0.4), tall * lick * strength, wide * (0.6 + strength * 0.4));
        });
      },
    };
  };
  const group = (parent: Three.Object3D, build: (g: Three.Group) => void, bake = true): Three.Group => {
    const g = new THREE.Group();
    build(g);
    if (bake) realm.bake(g);
    parent.add(g);
    return g;
  };

  return { realm, kit, livery, rock, slab, drum, swept, beam, tusk, rope, ladder, crest, banner, lamp, light, halo, groundGlow, fire, group };
}
