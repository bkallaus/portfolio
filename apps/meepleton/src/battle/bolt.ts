import type * as Three from 'three';
import type { Actor, Stage } from '../contracts.ts';
import type { Realm } from '../realm.ts';
import { glowMaterial, scorchMaterial } from './halo.ts';
import { jaggedBolt, type Jag, type JagNode } from './jag.ts';

const HEIGHT = 17, FLICKER = 0.45, SCORCH_LIFE = 2.6, RIM = 0.07;
const CORNERS: readonly [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

function thickLimb(out: number[], limb: readonly JagNode[], swell: number): void {
  const corner = (node: JagNode, k: number) => {
    const [cx, cz] = CORNERS[k % 4], reach = node.width + swell;
    out.push(node.x + cx * reach, node.y, node.z + cz * reach);
  };
  for (let k = 1; k < limb.length; k++) {
    const upper = limb[k - 1], lower = limb[k];
    for (let side = 0; side < 4; side++) {
      corner(upper, side);
      corner(upper, side + 1);
      corner(lower, side + 1);
      corner(upper, side);
      corner(lower, side + 1);
      corner(lower, side);
    }
  }
}

function boltGeometry(realm: Realm, jag: Jag, swell: number): Three.BufferGeometry {
  const { THREE } = realm, corners: number[] = [];
  thickLimb(corners, jag.trunk, swell);
  for (const branch of jag.branches) thickLimb(corners, branch, swell);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  return geometry;
}

function brightness(age: number, steady: boolean): number {
  if (age >= FLICKER) return 0;
  const fade = Math.min(1, (FLICKER - age) / 0.14);
  if (steady) return fade;
  return (age > 0.1 && age < 0.14) || (age > 0.25 && age < 0.29) ? 0.2 : fade;
}

export function strikeBolt(realm: Realm, stage: Stage, x: number, z: number, color = '#8fd4ff'): Actor {
  const { THREE } = realm, steady = realm.reduced;
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.rotation.y = realm.rr(0, Math.PI * 2);

  const core = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide });
  const rim = new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.BackSide });
  const edge = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(0.38), transparent: true, side: THREE.BackSide });
  const haze = new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const glare = glowMaterial(realm, color, 1), scorch = scorchMaterial(realm);
  const materials: Three.Material[] = [core, rim, edge, haze, glare, scorch], geometries: Three.BufferGeometry[] = [];

  const shapes = (steady ? [0] : [0, 1]).map(() => {
    const jag = jaggedBolt(realm.rnd, HEIGHT), shape = new THREE.Group();
    for (const [swell, paint] of [[0, core], [RIM, rim], [RIM * 1.65, edge], [RIM * 4, haze]] as const) {
      const geometry = boltGeometry(realm, jag, swell), mesh = new THREE.Mesh(geometry, paint);
      mesh.frustumCulled = false;
      geometries.push(geometry);
      shape.add(mesh);
    }
    root.add(shape);
    return shape;
  });

  const burst = new THREE.Sprite(glare);
  burst.position.y = 0.35;
  burst.scale.set(4.2, 4.2, 1);
  root.add(burst);

  const patch = new THREE.PlaneGeometry(1.9, 1.9);
  patch.rotateX(-Math.PI / 2);
  geometries.push(patch);
  const burn = new THREE.Mesh(patch, scorch);
  burn.position.y = 0.021;
  root.add(burn);
  realm.scene.add(root);

  stage.sfx('thunder');
  realm.shake(0.2);
  realm.flash(x, 1.1, z, color, 1.3 + realm.nightF * 1.7);
  realm.ripple(x, z, 1.9, 0.5);
  realm.ripple(x, z, 1.1, 0.85);
  const few = steady ? 0.35 : 1;
  realm.emit(x, 0.1, z, { n: Math.ceil(22 * few), color: ['#ffffff', color, '#fff4b0'], v: 2.3, vy: [1.6, 4.2], size: 0.075, life: [0.35, 0.8], grav: 7, glow: true, spread: 0.12 });
  realm.emit(x, 0.06, z, { n: Math.ceil(12 * few), color: ['#4a4458', '#6d6880', '#2b2238'], v: 0.9, vy: [0.3, 1], size: 0.13, life: [0.7, 1.4], grav: -0.4, grow: 1.3, drag: 1.6, fall: true });

  let age = 0, disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    realm.scene.remove(root);
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
  };

  return {
    update(_dt, raw) {
      if (disposed) return true;
      age += raw;
      const light = brightness(age, steady), second = !steady && age > 0.14;
      shapes.forEach((shape, k) => {
        shape.visible = light > 0 && (k === 1) === second;
      });
      core.opacity = rim.opacity = edge.opacity = light;
      haze.opacity = light * 0.3;
      glare.opacity = light * (0.5 + realm.nightF * 0.4);
      burst.visible = light > 0;
      scorch.opacity = realm.clamp((SCORCH_LIFE - age) / 1.3, 0, 1);
      if (age >= SCORCH_LIFE) dispose();
      return disposed;
    },
    dispose,
  };
}
