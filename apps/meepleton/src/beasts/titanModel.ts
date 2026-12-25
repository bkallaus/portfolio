import type * as Three from 'three';
import type { Paint, Realm } from '../realm.ts';
import { bendLimb } from './gait.ts';
import { boulder, crowd, type Kit, loft } from './kit.ts';
import type { Spot } from './track.ts';

export const JOINTS = [
  'hipX', 'hipY', 'hipZ', 'hipPitch', 'hipRoll', 'hipYaw', 'chestPitch', 'chestRoll', 'chestYaw', 'headPitch', 'headYaw', 'headRoll',
  'leftHandX', 'leftHandY', 'leftHandZ', 'leftPalm', 'rightHandX', 'rightHandY', 'rightHandZ', 'rightPalm',
  'leftFootX', 'leftFootY', 'leftFootZ', 'rightFootX', 'rightFootY', 'rightFootZ',
] as const;
export type Joint = (typeof JOINTS)[number];
export type Stance = Record<Joint, number>;

export type Titan = {
  root: Three.Group;
  leftHand: Three.Group;
  rightHand: Three.Group;
  shape(stance: Stance): void;
  kindle(power: number): void;
  perch(t: number, calm: number): void;
  birds: Three.Group[];
  lids: Three.Group;
  limbs: { feet: Three.Group[]; shins: Three.Group[]; thighs: Three.Group[]; arms: Three.Group[]; pelvis: Three.Group; torso: Three.Group; head: Three.Group };
};

export type Carving = (parent: Three.Object3D, x: number, y: number, z: number, size: number, paint: Three.Material) => void;

const THIGH = 0.42, SHIN = 0.42, UPPER_ARM = 0.56, FOREARM = 0.58, ANKLE = 0.15;
const MOSS = '#5c9a48', LUSH = '#86bf56', DEEP = '#3f7a45';

type Limb = { bone: Three.Group; from: Spot; to: Spot };

export type Cut = { stone: string; pale: string; dark: string; shade: string; bloom: readonly string[]; crest: Carving };

export function carveTitan(realm: Realm, kit: Kit, cut?: Cut): Titan {
  const { stone: STONE = '#a7abb8', pale: PALE = '#c2c5cc', dark: DARK = '#83879a', crest } = cut ?? {};
  const { THREE, part } = realm;
  const root = kit.show(new THREE.Group()), pelvis = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group();
  root.add(pelvis);
  pelvis.add(torso);
  torso.add(head);
  torso.position.y = 0.1;
  head.position.set(0, 1.08, 0.36);
  head.scale.setScalar(1.22);
  const runes = kit.own(realm.glow('#9ff5ff', '#2fc8ff', 0.9)), eyes = kit.own(new THREE.MeshBasicMaterial({ color: '#c8fbff' }));
  let seed = 1;
  const rock = (parent: Three.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, paint: Paint = STONE, ink: number | false = 0.028) => part(parent, boulder(realm, w, h, d, seed++), paint, x, y, z, ink);
  const flower = (parent: Three.Object3D, x: number, y: number, z: number, color: string, size = 1) => {
    part(parent, realm.boxG(0.02 * size, 0.09 * size, 0.02 * size), DEEP, x, y, z);
    part(parent, new THREE.OctahedronGeometry(0.05 * size, 0), cut?.bloom[seed % cut.bloom.length] ?? color, x, y + 0.11 * size, z);
    part(parent, realm.boxG(0.03 * size, 0.02 * size, 0.03 * size), '#ffe066', x, y + 0.14 * size, z);
  };
  const crystal = (parent: Three.Object3D, x: number, y: number, z: number, size: number, kind: number, tiltX: number, tiltZ: number) => {
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.set(tiltX, 0, tiltZ);
    parent.add(holder);
    realm.crystals(holder, 0, 0, size, realm.stars[kind], 4);
  };
  const vine = (parent: Three.Object3D, x: number, y: number, z: number, long: number) => {
    for (let k = 0; k < long; k++) part(parent, realm.boxG(0.045, 0.1, 0.03), k % 2 ? MOSS : LUSH, x + (k % 2) * 0.025, y - (k + 1) * 0.09, z);
  };

  rock(pelvis, 0.42, 0.24, 0.32, 0, 0, 0, DARK);
  rock(pelvis, 0.2, 0.18, 0.12, 0, -0.08, 0.28, STONE);
  for (const s of [-1, 1]) vine(pelvis, s * 0.2, 0, 0.34, 3);

  rock(torso, 0.46, 0.3, 0.36, 0, 0.18, 0.02, DARK);
  rock(torso, 0.62, 0.42, 0.44, 0, 0.62, 0, STONE, 0.032);
  rock(torso, 0.26, 0.2, 0.14, 0.27, 0.72, 0.36, PALE, 0.018);
  rock(torso, 0.26, 0.2, 0.14, -0.27, 0.72, 0.36, PALE, 0.018);
  rock(torso, 0.5, 0.36, 0.32, 0, 0.82, -0.32, DARK);
  for (const s of [-1, 1]) {
    rock(torso, 0.34, 0.31, 0.34, s * 0.7, 0.9, -0.03, s > 0 ? STONE : PALE, 0.032);
    rock(torso, 0.3, 0.12, 0.31, s * 0.71, 1.14, -0.05, MOSS, 0.02);
    rock(torso, 0.17, 0.07, 0.17, s * 0.62, 1.24, -0.02, LUSH, false);
    vine(torso, s * 0.86, 1.02, 0.28, 4);
  }
  rock(torso, 0.5, 0.12, 0.34, 0, 1.13, -0.36, MOSS, 0.022);
  rock(torso, 0.32, 0.08, 0.2, 0.08, 1.22, -0.38, LUSH, false);

  const glyph = (x: number, y: number, w: number, h: number, turn = 0) => {
    const mark = part(torso, new THREE.BoxGeometry(w, h, 0.05), runes, x, y, 0.45);
    mark.rotation.z = turn;
    mark.castShadow = false;
  };
  const eighth = Math.PI / 4;
  if (crest) crest(torso, 0, 0.62, 0.4, 0.44, runes);
  else {
    for (let k = 0; k < 8; k++) glyph(Math.cos(k * eighth) * 0.155, 0.55 + Math.sin(k * eighth) * 0.155, 0.045, 0.13, k * eighth);
    glyph(0, 0.55, 0.075, 0.075, eighth);
  }
  for (const s of [-1, 1]) {
    glyph(s * 0.29, 0.55, 0.12, 0.04);
    glyph(s * 0.35, 0.61, 0.04, 0.12);
  }
  glyph(0, 0.29, 0.045, 0.16);
  for (const s of [-1, 1]) glyph(s * 0.07, 0.23, 0.04, 0.12, s * 0.7);

  crystal(torso, 0.86, 1.05, -0.16, 0.62, 0, -0.3, -0.55);
  crystal(torso, -0.4, 1.02, -0.52, 0.72, 1, -0.75, 0.35);
  crystal(torso, -0.9, 0.95, -0.1, 0.36, 0, -0.1, 0.9);
  part(torso, loft(realm, [{ z: 0, w: 0.09, h: 0.09 }, { z: 0.35, w: 0.06, h: 0.06, x: 0.04 }, { z: 0.62, w: 0.04, h: 0.04 }], { sides: 6 }).rotateX(-Math.PI / 2), '#6b4428', 0.14, 1.16, -0.4, 0.016);
  rock(torso, 0.34, 0.26, 0.32, 0.14, 1.9, -0.42, '#4f9d4a', 0.026);
  rock(torso, 0.23, 0.2, 0.23, 0.36, 2.06, -0.36, '#69b355', 0.02);
  rock(torso, 0.2, 0.17, 0.2, -0.1, 2.08, -0.5, '#7cc460', 0.02);
  for (const [k, color] of ['#ff9ec8', '#fff0f6', '#ff9ec8', '#ffd84a'].entries()) part(torso, new THREE.OctahedronGeometry(0.055, 0), color, 0.14 + Math.cos(k * 1.7) * 0.3, 1.95 + (k % 3) * 0.09, -0.42 + Math.sin(k * 1.7) * 0.3);
  flower(torso, -0.55, 1.24, 0.08, '#ff7fb0', 1.4);
  flower(torso, -0.32, 1.22, -0.24, '#ffd84a', 1.3);
  flower(torso, 0.6, 1.25, 0.14, '#b98cff', 1.4);
  flower(torso, 0.4, 1.2, -0.22, '#ffffff', 1.2);

  rock(head, 0.29, 0.27, 0.27, 0, 0.18, 0, STONE, 0.028);
  rock(head, 0.31, 0.055, 0.09, 0, 0.36, 0.16, PALE, 0.018).rotation.x = -0.5;
  rock(head, 0.06, 0.12, 0.08, 0, 0.12, 0.27, PALE, 0.012);
  rock(head, 0.26, 0.12, 0.18, 0, -0.04, 0.1, DARK, 0.02);
  for (const s of [-1, 1]) {
    part(head, new THREE.BoxGeometry(0.19, 0.15, 0.05), '#1b1426', s * 0.13, 0.2, 0.235);
    const eye = part(head, new THREE.OctahedronGeometry(0.08, 0), eyes, s * 0.125, 0.2, 0.26);
    eye.castShadow = false;
    rock(head, 0.09, 0.13, 0.12, s * 0.28, 0.12, -0.02, DARK, 0.014);
    vine(head, s * 0.15, -0.02, 0.2, 3);
  }
  for (let k = -2; k <= 2; k++) vine(head, k * 0.065, -0.06, 0.25, k ? (k % 2 ? 2 : 1) : 3);
  rock(head, 0.26, 0.1, 0.22, 0, 0.42, -0.08, MOSS, 0.02);
  rock(head, 0.15, 0.06, 0.14, 0.06, 0.49, -0.04, LUSH, false);
  flower(head, -0.13, 0.48, 0.05, '#fff0f6', 1.2);

  const limbs: Record<'leftThigh' | 'leftShin' | 'rightThigh' | 'rightShin' | 'leftArm' | 'leftFore' | 'rightArm' | 'rightFore', Limb> = Object.create(null);
  const spot = (): Spot => ({ x: 0, y: 0, z: 0 });
  const limb = (from: Spot, to: Spot, build: (bone: Three.Group) => void): Limb => {
    const bone = new THREE.Group();
    build(bone);
    realm.bake(bone);
    root.add(bone);
    return { bone, from, to };
  };
  const joints = { leftKnee: spot(), rightKnee: spot(), leftElbow: spot(), rightElbow: spot(), leftHip: spot(), rightHip: spot(), leftShoulder: spot(), rightShoulder: spot(), leftAnkle: spot(), rightAnkle: spot(), leftWrist: spot(), rightWrist: spot() };
  const leg = (s: number, hip: Spot, knee: Spot, ankle: Spot): [Limb, Limb] => [
    limb(hip, knee, bone => {
      rock(bone, 0.21, 0.27, 0.22, 0, -0.16, 0, s > 0 ? STONE : DARK);
      rock(bone, 0.13, 0.1, 0.08, 0, -0.4, 0.13, PALE, 0.014);
    }),
    limb(knee, ankle, bone => {
      rock(bone, 0.19, 0.22, 0.2, 0, -0.18, 0, s > 0 ? DARK : STONE);
      rock(bone, 0.19, 0.06, 0.19, 0, -0.04, 0.01, MOSS, 0.014);
    }),
  ];
  const arm = (s: number, shoulder: Spot, elbow: Spot, wrist: Spot): [Limb, Limb] => [
    limb(shoulder, elbow, bone => {
      rock(bone, 0.19, 0.3, 0.19, 0, -0.26, 0, DARK);
      vine(bone, s * 0.15, -0.14, 0.12, 3);
    }),
    limb(elbow, wrist, bone => {
      rock(bone, 0.24, 0.3, 0.24, 0, -0.3, 0, s > 0 ? PALE : STONE, 0.03);
      rock(bone, 0.21, 0.08, 0.21, 0, -0.03, -0.02, MOSS, 0.014);
      crystal(bone, s * 0.18, -0.22, -0.05, 0.34, s > 0 ? 1 : 2, -0.4, -s * 1.1);
      for (let k = 0; k < 3; k++) part(bone, realm.boxG(0.05, 0.05, 0.04), runes, -0.08 + k * 0.08, -0.3 - (k % 2) * 0.07, 0.225).castShadow = false;
    }),
  ];
  [limbs.leftThigh, limbs.leftShin] = leg(1, joints.leftHip, joints.leftKnee, joints.leftAnkle);
  [limbs.rightThigh, limbs.rightShin] = leg(-1, joints.rightHip, joints.rightKnee, joints.rightAnkle);
  [limbs.leftArm, limbs.leftFore] = arm(1, joints.leftShoulder, joints.leftElbow, joints.leftWrist);
  [limbs.rightArm, limbs.rightFore] = arm(-1, joints.rightShoulder, joints.rightElbow, joints.rightWrist);

  const foot = () => {
    const sole = new THREE.Group();
    rock(sole, 0.24, 0.12, 0.27, 0, 0.12, 0.05, DARK);
    for (const x of [-0.13, 0, 0.13]) rock(sole, 0.065, 0.065, 0.08, x, 0.07, 0.31, PALE, 0.012);
    realm.bake(sole);
    root.add(sole);
    return sole;
  };
  const hand = (s: number) => {
    const palm = new THREE.Group();
    rock(palm, 0.24, 0.17, 0.2, 0, -0.08, 0, s > 0 ? STONE : PALE, 0.026);
    for (const x of [-0.15, 0, 0.15]) rock(palm, 0.075, 0.13, 0.09, x, -0.27, 0.03, DARK, 0.016);
    rock(palm, 0.07, 0.11, 0.08, -s * 0.24, -0.12, 0.1, DARK, 0.014);
    realm.bake(palm);
    root.add(palm);
    return palm;
  };
  const feet = [foot(), foot()], leftHand = hand(1), rightHand = hand(-1);
  const lids = new THREE.Group();
  for (const s of [-1, 1]) rock(lids, 0.105, 0.085, 0.06, s * 0.125, 0.205, 0.262, DARK);
  realm.bake(lids);
  realm.bake(head);
  lids.visible = false;
  head.add(lids);
  realm.bake(torso, [head]);
  realm.bake(pelvis, [torso]);

  const hide = kit.own(realm.glow('#ffffff', cut?.shade ?? '#343a5c', cut ? 0.35 : 0.6));
  hide.vertexColors = true;
  root.traverse(o => {
    const mesh = o as Three.Mesh;
    if (mesh.isMesh && (mesh.material as Three.Material).vertexColors) mesh.material = hide;
  });

  const birds = ['#3f8fe0', '#e8694a'].map((plume, k) => {
    const bird = new THREE.Group(), wings: Three.Mesh[] = [];
    part(bird, realm.boxG(0.09, 0.08, 0.14), plume, 0, 0.02, 0, 0.01);
    part(bird, realm.boxG(0.08, 0.075, 0.08), plume, 0, 0.09, 0.07, 0.01);
    part(bird, realm.boxG(0.05, 0.03, 0.02), '#fff4dc', 0, 0.03, 0.075);
    part(bird, realm.boxG(0.025, 0.02, 0.05), '#f2a23a', 0, 0.11, 0.12);
    part(bird, realm.boxG(0.05, 0.02, 0.1), plume, 0, 0.06, -0.1);
    realm.bake(bird);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(kit.own(new THREE.BoxGeometry(0.15, 0.014, 0.1).translate(s * 0.075, 0, 0)), realm.mat(k ? '#a83a2c' : '#245a9a'));
      wing.position.set(s * 0.04, 0.08, 0);
      bird.add(wing);
      wings.push(wing);
    }
    kit.show(bird);
    return { bird, wings, host: k ? head : torso, seat: k ? new THREE.Vector3(0.04, 0.55, 0.02) : new THREE.Vector3(-0.78, 1.27, 0.06) };
  });

  const down = new THREE.Vector3(), front = new THREE.Vector3(), side = new THREE.Vector3(), basis = new THREE.Matrix4(), frame = new THREE.Matrix4(), point = new THREE.Vector3(), goal = spot();
  const kneePole = { x: 0, y: 0, z: 1 }, elbowPole = { x: 0, y: -0.3, z: -1 };
  const align = ({ bone, from, to }: Limb) => {
    down.set(from.x - to.x, from.y - to.y, from.z - to.z).normalize();
    side.set(0, 0, 1).cross(down);
    if (side.lengthSq() < 0.02) side.set(1, 0, 0);
    side.normalize();
    front.copy(side).cross(down);
    basis.makeBasis(side, down, front);
    bone.quaternion.setFromRotationMatrix(basis);
    bone.position.set(from.x, from.y, from.z);
  };
  const anchor = (out: Spot, x: number, y: number, z: number) => {
    point.set(x, y, z).applyMatrix4(frame);
    out.x = point.x;
    out.y = point.y;
    out.z = point.z;
  };
  const all = Object.values(limbs);

  return {
    root,
    leftHand,
    rightHand,
    birds: birds.map(({ bird }) => bird),
    lids,
    limbs: { feet, shins: [limbs.leftShin.bone, limbs.rightShin.bone], thighs: [limbs.leftThigh.bone, limbs.rightThigh.bone], arms: [limbs.leftArm.bone, limbs.leftFore.bone, limbs.rightArm.bone, limbs.rightFore.bone, leftHand, rightHand], pelvis, torso, head },
    shape(p) {
      pelvis.position.set(p.hipX, p.hipY, p.hipZ);
      pelvis.rotation.set(p.hipPitch, p.hipYaw, p.hipRoll);
      torso.rotation.set(p.chestPitch, p.chestYaw, p.chestRoll);
      head.rotation.set(p.headPitch - 0.5, p.headYaw, p.headRoll);
      pelvis.updateMatrix();
      torso.updateMatrix();
      frame.copy(pelvis.matrix);
      anchor(joints.leftHip, 0.26, -0.06, 0);
      anchor(joints.rightHip, -0.26, -0.06, 0);
      frame.multiply(torso.matrix);
      anchor(joints.leftShoulder, 0.78, 0.84, 0);
      anchor(joints.rightShoulder, -0.78, 0.84, 0);
      goal.x = p.leftFootX;
      goal.y = p.leftFootY + ANKLE;
      goal.z = p.leftFootZ;
      kneePole.x = 0.25;
      bendLimb(joints.leftHip, goal, THIGH, SHIN, kneePole, joints.leftKnee, joints.leftAnkle);
      goal.x = p.rightFootX;
      goal.y = p.rightFootY + ANKLE;
      goal.z = p.rightFootZ;
      kneePole.x = -0.25;
      bendLimb(joints.rightHip, goal, THIGH, SHIN, kneePole, joints.rightKnee, joints.rightAnkle);
      goal.x = p.leftHandX;
      goal.y = p.leftHandY;
      goal.z = p.leftHandZ;
      elbowPole.x = 0.7;
      bendLimb(joints.leftShoulder, goal, UPPER_ARM, FOREARM, elbowPole, joints.leftElbow, joints.leftWrist);
      goal.x = p.rightHandX;
      goal.y = p.rightHandY;
      goal.z = p.rightHandZ;
      elbowPole.x = -0.7;
      bendLimb(joints.rightShoulder, goal, UPPER_ARM, FOREARM, elbowPole, joints.rightElbow, joints.rightWrist);
      for (const l of all) align(l);
      feet[0].position.set(joints.leftAnkle.x, joints.leftAnkle.y - ANKLE, joints.leftAnkle.z);
      feet[1].position.set(joints.rightAnkle.x, joints.rightAnkle.y - ANKLE, joints.rightAnkle.z);
      feet[0].rotation.set(Math.min(0.5, p.leftFootY * 1.1), 0.12, 0);
      feet[1].rotation.set(Math.min(0.5, p.rightFootY * 1.1), -0.12, 0);
      leftHand.position.set(joints.leftWrist.x, joints.leftWrist.y, joints.leftWrist.z);
      rightHand.position.set(joints.rightWrist.x, joints.rightWrist.y, joints.rightWrist.z);
      leftHand.rotation.set(-p.leftPalm * Math.PI / 2, 0, 0);
      rightHand.rotation.set(-p.rightPalm * Math.PI / 2, 0, 0);
      root.updateMatrixWorld(true);
    },
    kindle(power) {
      runes.emissiveIntensity = 0.15 + power * 1.1;
      eyes.color.setRGB(0.12 + 0.72 * power, 0.14 + 0.86 * power, 0.2 + 0.8 * power);
    },
    perch(t, calm) {
      birds.forEach(({ bird, wings, host, seat }, k) => {
        point.copy(seat).applyMatrix4(host.matrixWorld);
        const lap = t * 2.1 + k * 2.4, fly = 1 - calm, hop = calm > 0.98 ? Math.max(0, Math.sin(t * 1.3 + k * 2)) ** 14 * 0.12 : 0, startled = Math.max(0, root.position.y + 2.2);
        bird.position.set(
          point.x * calm + (root.position.x + Math.sin(lap) * 1.7) * fly,
          (point.y + hop) * calm + (0.9 + startled + Math.sin(t * 3 + k) * 0.25) * fly,
          point.z * calm + (root.position.z + Math.cos(lap) * 1.7) * fly,
        );
        bird.rotation.y = fly > 0.4 ? lap + Math.PI / 2 : root.rotation.y + Math.sin(Math.floor(t * 0.7 + k * 0.5) * 2.3) * 1.2;
        const beat = fly > 0.02 || hop > 0.01 ? Math.sin(t * 26 + k) * 0.9 : 1.35;
        wings[0].rotation.z = -beat;
        wings[1].rotation.z = beat;
        bird.visible = point.y > 0.2 || fly > 0.4;
      });
    },
  };
}

export type Garden = {
  sprout(x: number, z: number, n: number, spread: number): void;
  update(dt: number): void;
};

const BLOOMS = 84, BLOOM_LIFE = 11;

export function sowGarden(realm: Realm, kit: Kit): Garden {
  const { THREE, rr } = realm;
  const stem = realm.boxG(0.022, 0.13, 0.022).clone(), leaf = new THREE.BoxGeometry(0.1, 0.02, 0.04).translate(0.03, 0.05, 0), petals = new THREE.OctahedronGeometry(0.06, 0).translate(0, 0.17, 0);
  const stalks = kit.show(crowd(kit, realm, realm.fuse([stem, leaf]), kit.own(realm.glow('#4f9d45', '#1f6a2a', 0.3)), BLOOMS)), heads = kit.show(crowd(kit, realm, petals, kit.own(realm.glow('#ffffff', '#6a4a6a', 0.3)), BLOOMS));
  const tones = ['#ff8fbd', '#ffd84a', '#ffffff', '#b98cff', '#8fe3f2'].map(c => new THREE.Color(c)), beds = new Float32Array(BLOOMS * 5), at = new THREE.Matrix4(), place = new THREE.Vector3(), turn = new THREE.Quaternion(), upright = new THREE.Vector3(0, 1, 0), size = new THREE.Vector3();
  for (let k = 0; k < BLOOMS; k++) {
    heads.setColorAt(k, tones[k % tones.length]);
    beds[k * 5 + 2] = BLOOM_LIFE;
  }
  let next = 0, asleep = true;
  return {
    sprout(x, z, n, spread) {
      asleep = false;
      for (let k = 0; k < n; k++) {
        const a = rr(0, Math.PI * 2), r = spread * Math.sqrt(rr(0.05, 1));
        beds.set([x + Math.sin(a) * r, z + Math.cos(a) * r, -rr(0, 0.5), rr(0.8, 1.35), a], next * 5);
        next = (next + 1) % BLOOMS;
      }
    },
    update(dt) {
      if (asleep) return;
      let alive = false;
      for (let k = 0; k < BLOOMS; k++) {
        const b = k * 5, age = Math.min(BLOOM_LIFE, beds[b + 2] + dt), pop = Math.max(0, age);
        beds[b + 2] = age;
        const grown = pop < 0.5 ? Math.sin(pop / 0.5 * Math.PI * 0.62) * 1.08 : pop < BLOOM_LIFE - 1.5 ? 1 : (BLOOM_LIFE - pop) / 1.5;
        if (age < BLOOM_LIFE) alive = true;
        at.compose(place.set(beds[b], 0, beds[b + 1]), turn.setFromAxisAngle(upright, beds[b + 4]), size.setScalar(grown * beds[b + 3]));
        stalks.setMatrixAt(k, at);
        heads.setMatrixAt(k, at);
      }
      asleep = !alive;
      stalks.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
    },
  };
}

export function heapEarth(realm: Realm, kit: Kit): Three.Group {
  const { THREE, part, hash } = realm, heap = kit.show(new THREE.Group());
  part(heap, new THREE.CylinderGeometry(1.15, 1.3, 0.04, 11).translate(0, 0.02, 0), '#3a2a22').castShadow = false;
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2 + hash(k, 1, 44) * 0.3, r = 1.08 + hash(k, 2, 45) * 0.35, big = 0.16 + hash(k, 3, 46) * 0.18;
    part(heap, boulder(realm, big, big * 0.8, big, 60 + k), ['#5a4030', '#6f7280', '#4a3428', '#4f8a42'][k % 4], Math.sin(a) * r, big * 0.35, Math.cos(a) * r, 0.02);
  }
  realm.bake(heap);
  heap.scale.setScalar(0.001);
  heap.visible = false;
  return heap;
}
