import type * as Three from 'three';
import { BASE } from '../figures/index.ts';
import { onEdge } from '../figures/stance.ts';
import type { Clan, Meeple, Point, Routine } from '../realm.ts';
import { type Plot, plotAt } from './churchyard.ts';
import { type Field, gap, spareHands } from './field.ts';

export type Graves = {
  lay(m: Meeple): Point;
  readonly count: number;
  sim(dt: number): void;
  update(dt: number): void;
};

type Body = { m: Meeple; plot: Plot; clan: Clan; x: number; z: number; face: number; age: number; bearer: Meeple | null; lying: boolean; shown: boolean };
type Yard = { corner: Point; away: number; dug: number };

const MOST = 320;
const FLAT = 1.7;
const REST = 12;
const UNCLAIMED = 75;
const FAR = 17;
const KIN = 3;
const MARKERS = ['#8d8780', '#a39c92', '#7d5d42', '#6f6a66'];

export function createGraves(field: Field): Graves {
  const { realm } = field;
  const { THREE, scene, part, boxG } = realm;
  const bodies: Body[] = [];
  const yards = new Map<Clan, Yard>();
  let dug = 0;
  let duty = 0;

  const tone = new THREE.Color();
  const crowd = (carve: (g: Three.Group) => void) => {
    const g = new THREE.Group();
    carve(g);
    realm.bake(g);
    const carved = g.children[0] as Three.Mesh;
    const mesh = new THREE.InstancedMesh(carved.geometry, (carved.material as Three.Material).clone(), MOST);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.visible = false;
    for (let k = 0; k < MOST; k++) mesh.setColorAt(k, tone.set('#ffffff'));
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  };
  const mounds = crowd((g) => {
    const heap = new THREE.SphereGeometry(1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    part(g, heap, '#6b5440', 0, 0, 0.12).scale.set(0.15, 0.085, 0.25);
    for (const [x, z] of [[-0.1, 0.32], [0.12, 0.2], [0.08, 0.36]]) part(g, new THREE.IcosahedronGeometry(0.025, 0), '#8d8780', x, 0.03, z);
  });
  const markers = crowd((g) => {
    const stone = new THREE.Shape([[-0.085, 0], [0.085, 0], [0.085, 0.2], [0.05, 0.265], [0, 0.285], [-0.05, 0.265], [-0.085, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)));
    const slab = new THREE.ExtrudeGeometry(stone, { depth: 0.05, bevelEnabled: false });
    part(g, slab, '#ffffff', 0, 0, -0.16);
    part(g, boxG(0.1, 0.018, 0.012), '#8a857d', 0, 0.19, -0.107);
    part(g, boxG(0.018, 0.09, 0.012), '#8a857d', 0, 0.145, -0.107);
  });
  const matrix = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const lean = new THREE.Euler();
  const turn = new THREE.Quaternion();
  const girth = new THREE.Vector3();

  function mark(at: Plot, clan: Clan): void {
    const slot = dug % MOST;
    const tilt = realm.rr(-0.09, 0.09);
    turn.setFromEuler(lean.set(tilt, at.turn, tilt));
    matrix.compose(spot.set(at.x, 0, at.z), turn, girth.setScalar(realm.rr(0.9, 1.12)));
    for (const mesh of [mounds, markers]) {
      mesh.setMatrixAt(slot, matrix);
      mesh.setColorAt(slot, mesh === mounds ? tone.set('#ffffff') : tone.set(realm.pick(MARKERS)).lerp(new THREE.Color(clan.livery.primary), 0.18));
      mesh.count = Math.min(MOST, dug + 1);
      mesh.visible = true;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }
    dug++;
    realm.emit(at.x, 0.1, at.z, { n: 6, color: ['#6b5440', '#8a6a4a'], v: 0.5, vy: [0.4, 1], size: 0.05, life: [0.3, 0.6] });
  }

  function yardOf(clan: Clan): Yard | null {
    const known = yards.get(clan);
    if (known) return known;
    const hearth = field.hearth(clan);
    const start = realm.rnd() * 6.28;
    for (let out = 7.5; out < 14; out += 1.5)
      for (let k = 0; k < 16; k++) {
        const away = start + (k * Math.PI) / 8;
        const corner = { x: hearth.x + Math.sin(away) * out, z: hearth.z + Math.cos(away) * out };
        let clear = true;
        for (let n = 0; n < 15 && clear; n++) {
          const plot = plotAt(n, corner, away, () => 0.5);
          clear = realm.openGrass(realm.tI(plot.x), realm.tJ(plot.z)) && realm.turfAt(realm.tI(plot.x), realm.tJ(plot.z)) === clan.id;
        }
        if (!clear) continue;
        const yard = { corner, away, dug: 0 };
        yards.set(clan, yard);
        return yard;
      }
    return null;
  }

  function remove(body: Body): void {
    const at = bodies.indexOf(body);
    if (at < 0) return;
    bodies.splice(at, 1);
    scene.remove(body.m.g);
  }

  function reserve(m: Meeple): Plot {
    const here = { x: m.x, z: m.z, turn: m.g.rotation.y };
    if (m.clan.fallen || gap(m, field.hearth(m.clan)) >= FAR) return here;
    const yard = realm.within(m.clan, () => yardOf(m.clan));
    for (let tries = 0; yard && tries < 12; tries++) {
      const plot = plotAt(yard.dug++, yard.corner, yard.away, (k) => realm.hash(k, m.clan.id, 733));
      if (realm.passable(realm.tI(plot.x), realm.tJ(plot.z))) return plot;
    }
    return here;
  }

  function* bury(m: Meeple, body: Body): Routine {
    body.bearer = m;
    try {
      m.busy = 'mourn';
      m.doing = `Carrying the fallen, ${body.m.name}`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkTo(m, realm.tI(body.x), realm.tJ(body.z)))) return;
      yield* realm.doAct(m, 'crouch', 1.2);
      const { plot } = body;
      if (gap(body, plot) > 0.5) {
        body.lying = false;
        if (!(yield* realm.walkTo(m, realm.tI(plot.x), realm.tJ(plot.z)))) return;
        yield* realm.moveTo(m, plot.x, plot.z + 0.3, 0.7);
        body.lying = true;
        body.x = plot.x;
        body.z = plot.z;
      }
      m.doing = `Burying ${body.m.name}`;
      realm.setTool(m, 'hoe');
      yield* realm.doAct(m, 'hoe', 3.4, () => realm.emit(plot.x, 0.05, plot.z, { n: 4, color: ['#6b5440', '#4d3a2e'], v: 0.6, vy: [0.6, 1.3], size: 0.05, life: [0.3, 0.6] }));
      realm.setTool(m, null);
      if (!bodies.includes(body)) return;
      remove(body);
      mark(plot, m.clan);
      callKin(body.m, plot);
      m.doing = `Mourning ${body.m.name}`;
      yield* realm.wait(3);
    } finally {
      body.bearer = null;
      body.lying = true;
      m.act = null;
      realm.setTool(m, null);
    }
  }

  function callKin(lost: Meeple, plot: Plot): void {
    let called = 0;
    for (const m of realm.meeples) {
      if (called >= KIN || m.clan !== lost.clan || m.inside || m.riding || !['', 'idle', 'work', 'play'].includes(m.busy)) continue;
      const kin = m.partner === lost || lost.partner === m || m.parents?.includes(lost) || lost.parents?.includes(m) || (lost.bonds.get(m) ?? 0) >= 4;
      if (!kin) continue;
      called++;
      const side = called;
      realm.within(m.clan, () => {
        realm.claim(m, mourn(m, lost, plot, side));
        m.co.next(0);
      });
    }
  }

  function* mourn(m: Meeple, lost: Meeple, plot: Plot, side: number): Routine {
    try {
      m.busy = 'mourn';
      m.doing = `Mourning ${lost.name}`;
      yield* realm.goOut(m);
      if (!(yield* realm.walkTo(m, realm.tI(plot.x), realm.tJ(plot.z)))) return;
      const a = plot.turn + (side - 2) * 0.8;
      yield* realm.moveTo(m, plot.x + Math.sin(a) * 0.62, plot.z + Math.cos(a) * 0.62, 0.6);
      realm.faceTo(m, plot.x, plot.z);
      realm.emote(m, realm.pick(['drop', 'heart']), 2);
      yield* realm.wait(realm.rr(7, 12));
    } finally {
      m.act = null;
    }
  }

  return {
    get count() {
      return dug;
    },
    lay(m) {
      m.g.userData.meeple = null;
      const plot = reserve(m);
      if (!m.g.visible) {
        mark(plot, m.clan);
        return plot;
      }
      bodies.push({ m, plot, clan: m.clan, x: m.x, z: m.z, face: m.g.rotation.y, age: 0, bearer: null, lying: true, shown: false });
      return plot;
    },
    sim(dt) {
      for (const body of bodies) body.age += dt;
      duty -= dt;
      if (duty > 0) return;
      duty = 1.7;
      for (let k = bodies.length - 1; k >= 0; k--) {
        const body = bodies[k];
        if (body.bearer || body.age < REST) continue;
        if (body.age > UNCLAIMED || body.clan.fallen) {
          remove(body);
          mark(body.plot, body.clan);
          continue;
        }
        if (field.threatened(body, body.clan, 7)) continue;
        const [m] = spareHands(field, body.clan, body, 1);
        if (!m || gap(m, body) > 26) continue;
        realm.within(m.clan, () => {
          realm.claim(m, bury(m, body));
          m.co.next(0);
        });
      }
    },
    update(dt) {
      for (const body of bodies) {
        const { g, b } = body.m;
        if (!body.shown) {
          body.shown = true;
          scene.add(g);
          g.visible = true;
        }
        const fallen = Math.min(1, body.age * 2.6);
        const { bearer } = body;
        if (bearer && !body.lying) {
          body.x = bearer.x;
          body.z = bearer.z;
          g.position.set(bearer.x, 0.62, bearer.z);
          g.rotation.y = bearer.g.rotation.y + Math.PI / 2;
          b.rotation.set(-1.5, 0, 0);
        } else {
          g.position.set(body.x, 0, body.z);
          g.rotation.y += (body.face - g.rotation.y) * Math.min(1, dt * 6);
          b.rotation.set(-FLAT * fallen * fallen, 0, 0);
        }
        const rest = onEdge({ lean: b.rotation.x, tilt: 0 }, BASE);
        b.position.set(rest.x, rest.y, rest.z);
      }
    },
  };
}
