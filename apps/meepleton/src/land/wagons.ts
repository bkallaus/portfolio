import type * as Three from 'three';
import type { Clan, Meeple, Point, Realm } from '../realm.ts';
import { bulk, type Kind, KINDS, type Store } from './cargo.ts';

export type Cart = Point & { clan: Clan; m: Meeple | null; load: Store; face: number; idle: number; rolled: number };

const TOW = 0.66;
const LEFT_BEHIND = 50;
const WOOD = '#6b4a33';

export function openWagons(realm: Realm) {
  const { THREE, part, boxG, cylG, mason } = realm;
  const carts: Cart[] = [];
  const meshes = new Map<Cart, { body: Three.Mesh; goods: Three.Mesh; kind: Kind }>();
  const patterns = new Map<string, Three.Mesh>();

  const carve = (key: string, shape: (g: Three.Group) => void): Three.Mesh => {
    let mesh = patterns.get(key);
    if (!mesh) {
      const g = new THREE.Group();
      shape(g);
      realm.bake(g);
      mesh = g.children[0] as Three.Mesh;
      g.remove(mesh);
      patterns.set(key, mesh);
    }
    return mesh.clone();
  };

  const bodyFor = (clan: Clan) =>
    carve(`cart ${clan.id}`, (g) => {
      part(g, boxG(0.42, 0.04, 0.56), WOOD, 0, 0.16, 0);
      for (const side of [-1, 1]) {
        part(g, boxG(0.03, 0.13, 0.56), clan.livery.primary, side * 0.21, 0.19, 0);
        part(g, boxG(0.025, 0.03, 0.42), WOOD, side * 0.12, 0.2, 0.46).rotation.x = -0.16;
        const wheel = cylG(0.15, 0.15, 0.035, 12).clone();
        wheel.rotateZ(Math.PI / 2);
        part(g, wheel, '#4c372a', side * 0.27 + 0.02, 0.15, -0.06);
        const hub = cylG(0.045, 0.045, 0.05, 8).clone();
        hub.rotateZ(Math.PI / 2);
        part(g, hub, clan.livery.metal, side * 0.27 + 0.02, 0.15, -0.06);
      }
      part(g, boxG(0.42, 0.12, 0.03), clan.livery.secondary, 0, 0.19, -0.28);
    });

  const goodsFor = (kind: Kind) =>
    carve(`load ${kind}`, (g) => {
      if (kind === 'food') {
        for (const [x, z] of [[-0.09, -0.14], [0.1, -0.12], [-0.08, 0.08], [0.1, 0.1]]) mason.sack(g, x, z);
        part(g, boxG(0.2, 0.09, 0.15), '#d3b264', 0, 0.1, 0);
      } else if (kind === 'wood')
        for (const [x, y] of [[-0.11, 0], [0.01, 0], [0.12, 0], [-0.05, 0.1], [0.07, 0.1]]) {
          const log = cylG(0.06, 0.06, 0.6, 7).clone();
          log.rotateX(Math.PI / 2);
          part(g, log, y ? '#7a5a40' : '#6f4f38', x, 0.06 + y, -0.3);
        }
      else {
        const paints = kind === 'ore' ? ['#8d6a4c', '#5f5350', '#b07a48'] : ['#a29c90', '#8f8a80', '#b0a99b'];
        for (let k = 0; k < 9; k++) {
          const lump = part(g, new THREE.DodecahedronGeometry(0.085, 0), paints[k % 3], ((k % 3) - 1) * 0.11, 0.06 + (k === 4 ? 0.09 : (k % 2) * 0.03), (Math.floor(k / 3) - 1) * 0.15);
          lump.rotation.set(k, k * 2, k * 3);
        }
      }
    });

  const strip = (cart: Cart) => {
    const mesh = meshes.get(cart);
    if (mesh) realm.scene.remove(mesh.body);
    meshes.delete(cart);
  };

  const mainly = (load: Store): Kind => KINDS.reduce((most, kind) => (load[kind] > load[most] ? kind : most), KINDS[0]);

  return {
    carts: carts as readonly Cart[],
    hitch(m: Meeple, load: Store): Cart {
      const cart: Cart = { clan: m.clan, m, load, x: m.x, z: m.z, face: m.face, idle: 0, rolled: -1 };
      carts.push(cart);
      return cart;
    },
    unhitch(cart: Cart): void {
      const at = carts.indexOf(cart);
      if (at >= 0) carts.splice(at, 1);
      strip(cart);
    },
    sim(dt: number, rolling: (cart: Cart, i: number, j: number) => void): void {
      for (let k = carts.length - 1; k >= 0; k--) {
        const cart = carts[k];
        const { m } = cart;
        if (m && !m.dead) {
          cart.face = m.face;
          cart.x = m.x - Math.sin(m.face) * TOW;
          cart.z = m.z - Math.cos(m.face) * TOW;
          const [i, j] = [realm.tI(m.x), realm.tJ(m.z)];
          if (cart.rolled !== j * realm.N + i) {
            cart.rolled = j * realm.N + i;
            rolling(cart, i, j);
          }
          continue;
        }
        cart.m = null;
        cart.idle += dt;
        if (cart.idle <= LEFT_BEHIND && bulk(cart.load) > 0) continue;
        carts.splice(k, 1);
        strip(cart);
      }
    },
    update(now: number): void {
      for (const cart of carts) {
        const kind = mainly(cart.load);
        let mesh = meshes.get(cart);
        if (mesh && mesh.kind !== kind) {
          strip(cart);
          mesh = undefined;
        }
        if (!mesh) {
          mesh = { body: bodyFor(cart.clan), goods: goodsFor(kind), kind };
          mesh.goods.position.y = 0.19;
          mesh.body.add(mesh.goods);
          realm.scene.add(mesh.body);
          meshes.set(cart, mesh);
        }
        const { body } = mesh;
        const turn = Math.atan2(Math.sin(cart.face - body.rotation.y), Math.cos(cart.face - body.rotation.y));
        body.rotation.y += turn * 0.2;
        body.rotation.x = cart.m ? Math.sin(now / 170) * 0.02 : 0.16;
        body.position.set(cart.x, cart.m?.moving && !realm.reduced ? Math.abs(Math.sin(now / 110)) * 0.012 : 0, cart.z);
      }
    },
  };
}

export type Wagons = ReturnType<typeof openWagons>;
