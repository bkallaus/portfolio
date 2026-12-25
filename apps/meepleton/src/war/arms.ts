import type * as Three from 'three';
import type { Clan, Meeple, Realm } from '../realm.ts';
import type { Fighter } from './fighter.ts';
import type { Rank } from './ranks.ts';

type Item = 'sword' | 'axe' | 'spear' | 'bow' | 'shield' | 'buckler' | 'helm' | 'crest' | 'quiver' | 'pole' | 'cloth' | 'torch' | 'ram';
type Kit = { held: Item; grip: string; off: Item | null; head: Item; back: Item | null };
type Gear = { rank: Rank; held: Three.Mesh; worn: Three.Mesh[]; cloth: Three.Mesh | null; torch: Three.Mesh };

export type Armoury = {
  arm(f: Fighter): void;
  disarm(f: Fighter): void;
  show(f: Fighter, now: number): void;
  forge(item: Item, clan: Clan): Three.Mesh;
};

const KITS: Record<Rank, Kit> = {
  captain: { held: 'sword', grip: 'axe', off: 'buckler', head: 'crest', back: 'pole' },
  shield: { held: 'sword', grip: 'axe', off: 'shield', head: 'helm', back: null },
  axe: { held: 'axe', grip: 'axe', off: null, head: 'helm', back: null },
  spear: { held: 'spear', grip: 'pole', off: 'buckler', head: 'helm', back: null },
  bow: { held: 'bow', grip: 'rod', off: null, head: 'helm', back: 'quiver' },
  folk: { held: 'axe', grip: 'axe', off: null, head: 'helm', back: null },
};
const STEEL = '#c3c8cb';
const IRON = '#70757b';
const WOOD = '#6f4e36';

export function createArmoury(realm: Realm): Armoury {
  const { THREE, part, boxG, cylG } = realm;
  const forged = new Map<string, Three.Mesh>();
  const worn = new WeakMap<Meeple, Gear>();

  const disc = (radius: number, depth: number, sides = 14) => {
    const geometry = new THREE.CylinderGeometry(radius, radius, depth, sides);
    geometry.rotateX(Math.PI / 2);
    return geometry;
  };
  const cone = (radius: number, height: number, sides = 5) => {
    const geometry = new THREE.ConeGeometry(radius, height, sides);
    geometry.translate(0, height / 2, 0);
    return geometry;
  };
  const cap = (radius: number) => new THREE.SphereGeometry(radius, 11, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  const cut = (points: readonly [number, number][], depth: number) => {
    const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  };

  const patterns: Record<Item, (g: Three.Group, clan: Clan) => void> = {
    sword(g, { livery }) {
      part(g, cut([[-0.03, 0.05], [0.03, 0.05], [0.026, 0.4], [0, 0.48], [-0.026, 0.4]], 0.016), STEEL).rotation.y = Math.PI / 2;
      part(g, boxG(0.03, 0.026, 0.14), livery.metal, 0, 0.035, 0);
      part(g, cylG(0.014, 0.014, 0.1, 5), WOOD, 0, -0.065, 0);
      part(g, new THREE.IcosahedronGeometry(0.024, 0), livery.metal, 0, -0.075, 0);
    },
    axe(g) {
      part(g, cylG(0.017, 0.019, 0.62, 6), WOOD, 0, -0.16, 0);
      part(g, cut([[0, -0.05], [0.09, -0.085], [0.15, -0.03], [0.155, 0.05], [0.1, 0.105], [0, 0.05]], 0.026), STEEL, 0, 0.37, 0).rotation.y = -Math.PI / 2;
      part(g, boxG(0.04, 0.09, 0.07), IRON, 0, 0.325, -0.01);
    },
    spear(g, { livery }) {
      part(g, cylG(0.013, 0.015, 1.18, 6), WOOD, 0, -0.42, 0);
      part(g, cut([[-0.036, 0], [0.036, 0], [0.03, 0.06], [0, 0.18], [-0.03, 0.06]], 0.02), STEEL, 0, 0.75, 0);
      part(g, cylG(0.02, 0.02, 0.05, 6), IRON, 0, 0.72, 0);
      part(g, cut([[0, 0], [0.13, 0.02], [0.13, -0.09], [0, -0.07]], 0.008), livery.primary, 0.01, 0.68, 0);
    },
    bow(g) {
      const arc = new THREE.TorusGeometry(0.3, 0.015, 5, 14, Math.PI * 0.86);
      arc.rotateZ(-Math.PI * 0.43);
      arc.rotateY(-Math.PI / 2);
      arc.translate(0, 0, -0.2);
      part(g, arc, WOOD);
      part(g, boxG(0.006, 0.58, 0.006), '#e8dcc0', 0, -0.29, -0.135);
      part(g, boxG(0.032, 0.09, 0.034), '#8c4038', 0, -0.045, 0.1);
    },
    shield(g, { livery }) {
      const kite: [number, number][] = [[-0.17, 0.17], [0, 0.21], [0.17, 0.17], [0.165, -0.02], [0.09, -0.19], [0, -0.27], [-0.09, -0.19], [-0.165, -0.02]];
      part(g, cut(kite.map(([x, y]) => [x * 1.13, y * 1.1]), 0.022), livery.metal);
      part(g, cut(kite, 0.036), livery.primary, 0, 0, 0.006);
      part(g, boxG(0.045, 0.38, 0.016), livery.secondary, 0, -0.21, 0.026);
      part(g, boxG(0.29, 0.045, 0.016), livery.secondary, 0, 0.03, 0.026);
      part(g, cap(0.05), livery.metal, 0, 0.05, 0.026).rotation.x = Math.PI / 2;
    },
    buckler(g, { livery }) {
      part(g, disc(0.145, 0.02), livery.metal);
      part(g, disc(0.125, 0.034), livery.primary);
      part(g, disc(0.065, 0.044), livery.secondary);
      part(g, cap(0.036), livery.metal, 0, 0, 0.02).rotation.x = Math.PI / 2;
    },
    helm(g, { livery }) {
      part(g, cap(0.132), livery.primary, 0, 0.02, 0).scale.set(1, 0.92, 1.02);
      part(g, cylG(0.137, 0.141, 0.032, 11), livery.metal, 0, 0, 0);
      part(g, boxG(0.026, 0.085, 0.016), livery.metal, 0, -0.06, 0.136);
      part(g, boxG(0.03, 0.03, 0.23), livery.secondary, 0, 0.125, 0);
    },
    crest(g, { livery }) {
      part(g, cap(0.137), livery.metal, 0, 0.02, 0).scale.set(1, 1, 1.02);
      part(g, cylG(0.141, 0.146, 0.04, 11), realm.gold, 0, 0, 0);
      part(g, boxG(0.03, 0.095, 0.018), realm.gold, 0, -0.065, 0.14);
      for (let k = 0; k < 5; k++) part(g, cone(0.048, 0.2, 5), k % 2 ? livery.secondary : livery.primary, 0, 0.13 - Math.abs(k - 1.6) * 0.026, 0.09 - k * 0.055).rotation.x = -0.5 - k * 0.24;
    },
    quiver(g) {
      const root = new THREE.Group();
      root.rotation.z = 0.5;
      g.add(root);
      part(root, cylG(0.05, 0.042, 0.24, 7), '#6a4630', 0, -0.12, 0);
      for (const [x, z] of [[-0.02, 0], [0.018, 0.016], [0.012, -0.02]]) {
        part(root, cylG(0.005, 0.005, 0.1, 4), '#d8c39a', x, 0.11, z);
        part(root, boxG(0.022, 0.045, 0.008), '#efe7d4', x, 0.18, z);
      }
    },
    pole(g, { livery }) {
      part(g, cylG(0.014, 0.018, 1.28, 6), WOOD, 0, 0, 0);
      part(g, boxG(0.44, 0.024, 0.024), WOOD, 0, 1.17, 0);
      part(g, cone(0.036, 0.13, 4), livery.metal, 0, 1.27, 0);
    },
    cloth(g, { livery }) {
      part(g, cut([[-0.2, 0], [0.2, 0], [0.2, -0.42], [0.1, -0.35], [0, -0.5], [-0.1, -0.35], [-0.2, -0.42]], 0.012), livery.primary);
      part(g, cut([[-0.2, -0.015], [0.2, -0.015], [0.2, -0.06], [-0.2, -0.06]], 0.018), livery.secondary);
      part(g, cut([[0, -0.11], [0.09, -0.21], [0, -0.32], [-0.09, -0.21]], 0.02), livery.secondary);
      part(g, cut([[0, -0.16], [0.045, -0.21], [0, -0.265], [-0.045, -0.21]], 0.026), livery.metal);
    },
    torch(g) {
      part(g, cylG(0.016, 0.013, 0.3, 5), WOOD, 0, 0, 0);
      part(g, cylG(0.034, 0.024, 0.07, 6), '#3a2a22', 0, 0.28, 0);
    },
    ram(g, { livery }) {
      const beam = new THREE.CylinderGeometry(0.095, 0.095, 1.55, 8);
      beam.rotateX(Math.PI / 2);
      part(g, beam, '#6a4a34', 0, 0.36, 0.1);
      const beak = new THREE.ConeGeometry(0.13, 0.3, 6);
      beak.rotateX(Math.PI / 2);
      part(g, beak, IRON, 0, 0.36, 1.0);
      const collar = new THREE.CylinderGeometry(0.112, 0.112, 0.1, 8);
      collar.rotateX(Math.PI / 2);
      for (const z of [0.78, 0.2, -0.45]) part(g, collar, livery.metal, 0, 0.36, z);
      const roof = new THREE.BoxGeometry(0.42, 0.035, 1.2);
      for (const side of [-1, 1]) {
        part(g, roof, side > 0 ? livery.primary : livery.secondary, side * 0.17, 0.86, -0.02).rotation.z = -side * 0.62;
        for (const z of [-0.5, 0.46]) part(g, boxG(0.045, 0.72, 0.045), WOOD, side * 0.3, 0.08, z);
        for (const z of [-0.45, 0.42]) {
          const wheel = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 10);
          wheel.rotateZ(Math.PI / 2);
          part(g, wheel, '#4c372a', side * 0.36, 0.13, z);
        }
      }
      part(g, boxG(0.6, 0.05, 0.05), WOOD, 0, 0.2, -0.5);
      part(g, boxG(0.6, 0.05, 0.05), WOOD, 0, 0.2, 0.46);
    },
  };

  function forge(item: Item, clan: Clan): Three.Mesh {
    const key = `${item} ${clan.id}`;
    let mesh = forged.get(key);
    if (!mesh) {
      const group = new THREE.Group();
      patterns[item](group, clan);
      realm.bake(group);
      mesh = group.children[0] as Three.Mesh;
      group.remove(mesh);
      forged.set(key, mesh);
    }
    return mesh.clone();
  }

  function outfit(f: Fighter): Gear {
    const { m } = f;
    const kit = KITS[f.rank];
    const held = forge(kit.held, f.clan);
    m.toolPiv.add(held);
    const pieces: Three.Mesh[] = [];
    const wear = (item: Item, x: number, y: number, z: number) => {
      const mesh = forge(item, f.clan);
      mesh.position.set(x, y, z);
      m.b.add(mesh);
      pieces.push(mesh);
      return mesh;
    };
    wear(kit.head, 0, 0.685, 0);
    if (kit.off) wear(kit.off, 0.17, 0.32, 0.19).rotation.y = 0.32;
    if (kit.back === 'quiver') wear('quiver', 0.03, 0.4, -0.15);
    let cloth: Three.Mesh | null = null;
    if (kit.back === 'pole') {
      wear('pole', 0, 0.12, -0.16);
      cloth = wear('cloth', 0, 1.275, -0.135);
    }
    const torch = wear('torch', 0.24, 0.26, 0.12);
    torch.visible = false;
    return { rank: f.rank, held, worn: pieces, cloth, torch };
  }

  function drop(m: Meeple, gear: Gear): void {
    m.toolPiv.remove(gear.held);
    for (const mesh of gear.worn) m.b.remove(mesh);
    worn.delete(m);
  }

  return {
    forge,
    arm(f) {
      const { m } = f;
      const had = worn.get(m);
      if (had) drop(m, had);
      worn.set(m, outfit(f));
      realm.setTool(m, KITS[f.rank].grip);
    },
    disarm(f) {
      const { m } = f;
      const gear = worn.get(m);
      if (gear) drop(m, gear);
    },
    show(f, now) {
      const { m } = f;
      const gear = worn.get(m);
      if (!gear) return;
      for (const child of m.toolPiv.children) if (child !== gear.held) child.visible = false;
      gear.torch.visible = f.torch;
      if (f.rank === 'spear') m.toolPiv.rotation.x += f.swing > 0 || f.foe ? 1.35 : 0;
      if (gear.cloth) {
        const wind = realm.reduced ? 0 : Math.sin(now / 260 + m.id) * 0.12;
        gear.cloth.rotation.set(wind * 0.8 - (m.moving ? 0.28 : 0.05), wind, 0);
      }
    },
  };
}
