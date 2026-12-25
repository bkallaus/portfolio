import type * as Three from 'three';
import { boulder, type Kit, openKit } from '../beasts/kit.ts';
import { creationFor, type Toll, type Undertaking, undertake } from '../clans/creations.ts';
import type { Herald, Stage } from '../contracts.ts';
import type { Clan, Meeple, Point, Realm } from '../realm.ts';
import { openWorkshop, STONE, type Workshop } from './craft.ts';
import type { Yard } from './crew.ts';
import { layCourses, type Masonry, } from './masonry.ts';
import type { Plot } from './siting.ts';
import { type Hill, raiseHill } from './works/hill.ts';
import { type Horn, raiseHorn } from './works/horn.ts';
import { type Oath, raiseOath } from './works/oath.ts';
import { digTrench, type Trench } from './works/trench.ts';

export type Built =
  | { kind: 'golem'; monument: Hill }
  | { kind: 'dragon'; monument: Horn }
  | { kind: 'champions'; monument: Oath }
  | { kind: 'bonehost'; monument: Trench };

export type Site = Yard & {
  work: Undertaking;
  face: number;
  kit: Kit;
  built: Built;
  away: boolean;
  weary: boolean;
  shattered: boolean;
  fallen: boolean;
  shaken: number;
  alarm: number;
  shown(): number;
  refresh(atOnce?: boolean): void;
  update(dt: number, now: number): void;
  ruin(): void;
};

export const RADIUS = 1.9;
const FRIGHT = 14;

function build(shop: Workshop, kind: Yard['kind'], at: Point, face: number): Built {
  if (kind === 'golem') return { kind, monument: raiseHill(shop, at, face) };
  if (kind === 'dragon') return { kind, monument: raiseHorn(shop, at, face) };
  if (kind === 'champions') return { kind, monument: raiseOath(shop, at, face) };
  return { kind, monument: digTrench(shop, at, face) };
}

function snuff(root: Three.Object3D): void {
  root.traverse((o) => {
    if ((o as Three.Sprite).isSprite) o.visible = false;
    const paint = (o as Three.Mesh).material as Three.MeshToonMaterial & Three.MeshBasicMaterial;
    if (!(o as Three.Mesh).isMesh || !paint) return;
    if (paint.emissive) paint.emissiveIntensity = 0;
    else if (paint.type === 'MeshBasicMaterial' && !paint.vertexColors) paint.color.setRGB(0.1, 0.09, 0.1);
    if (paint.transparent) o.visible = false;
  });
}

function openPit(realm: Realm, kit: Kit, pit: Plot, seed: number): void {
  const face = kit.show(new realm.THREE.Group()), { part } = realm;
  face.position.set(realm.wx(pit.i), 0, realm.wz(pit.j));
  for (const [x, z, w, h] of [[0, 0, 0.42, 0.5], [0.28, -0.2, 0.28, 0.34], [-0.26, 0.18, 0.3, 0.26]]) part(face, boulder(realm, w, h, w, seed + x * 10), STONE[2], x, h * 0.6, z);
  for (const [x, y, z, a] of [[-0.3, 0, -0.32, 0.3], [0.34, 0, 0.3, 1], [0.05, 0, 0.42, 0.1]]) part(face, realm.boxG(0.26, 0.19, 0.22), STONE[1], x, y, z).rotation.y = a;
  realm.bake(face);
}

export function foundSite(realm: Realm, stage: Stage, herald: Herald, clan: Clan, work: Undertaking, plot: Plot, pit: Plot | null, face: number): Site {
  const kit = openKit(realm), shop = openWorkshop(realm, kit, clan.livery), at = { x: realm.wx(plot.i), z: realm.wz(plot.j) }, { kind } = work.creation;
  const built = build(shop, kind, at, face), masonry: Masonry = layCourses(realm, kit, at, built.monument.courses);
  if (pit) openPit(realm, kit, pit, plot.i * 7 + plot.j);
  const { paint: pool } = shop.groundGlow(built.monument.pool, at.x, at.z, 12);
  const sky = shop.halo(kit.show(new realm.THREE.Group()), built.monument.pool, 1, [at.x, 5.5, at.z]);
  sky.scale.set(3.4, 21, 1);
  const crew = new Set<Meeple>(), stages = work.creation.stages.length;
  const shown = () => {
    const done = work.progress * stages;
    if (!site.weary || work.complete) return done;
    const mended = done - (stages - 1);
    return kind !== 'golem' ? done : site.shattered ? 0.95 + 2.05 * mended : 2.55 + 0.45 * mended;
  };

  const finish = () => {
    site.weary = false;
    herald({ kind: 'finished', clan, name: work.creation.name }, { ...at, half: 7 });
    realm.shake(0.45);
    realm.flash(at.x, 4, at.z, built.monument.pool, 2.4);
    for (let k = 1; k < 5; k++) realm.ripple(at.x, at.z, k * 1.9, 0.6 + k * 0.25);
    realm.emit(at.x, 1.5, at.z, { n: realm.reduced ? 14 : 60, color: [built.monument.pool, '#ffffff', clan.livery.secondary], spread: 1.6, v: 2.4, vy: [2, 6], size: 0.1, life: [1, 2.2], grav: 2.4, glow: true, sy: 2.5 });
    if (kind === 'golem') stage.sfx('roar', 0.5);
    else if (kind === 'dragon') stage.sfx('horn', 0.8);
    else if (kind === 'champions') stage.sfx('arrive', 0.9);
    else stage.sfx('bones', 1);
    stage.sfx('rumble', 0.7);
    if (kind === 'golem') stage.witness('titan', at.x, at.z, 9);
    for (const m of realm.meeples) if (m.clan === clan && !m.inside && Math.hypot(m.x - at.x, m.z - at.z) < 9) {
      m.hop = 0.3;
      realm.emote(m, realm.pick(['star', 'exclaim', 'heart']), 2);
    }
  };

  const site: Site = {
    clan, kind, plot, at, pit, crew, work, face, kit, built, shown,
    coming: { stone: 0, crystal: 0, labour: 0 },
    dragging: new Set(),
    bearing: new Set(),
    barren: new Map(),
    away: false,
    weary: false,
    shattered: false,
    fallen: false,
    shaken: 0,
    alarm: 0,
    give(gift: Partial<Toll>) {
      if (site.fallen || site.away) return { stone: 0, crystal: 0, labour: 0 };
      const { stage: before } = work, { used, raised } = work.give(gift);
      if (raised) {
        herald({ kind: 'rising', clan, stage: before + 1, sight: work.creation.stages[before].sight }, { ...at, half: 6 });
        realm.ripple(at.x, at.z, 3.6, 0.9);
        stage.sfx('rumble', 0.45);
        if (work.complete) finish();
      }
      site.refresh();
      return used;
    },
    refresh(atOnce) {
      masonry.settle(site.away && kind === 'golem' ? Number.POSITIVE_INFINITY : shown(), atOnce);
    },
    update(dt, now) {
      masonry.update(dt);
      if (site.fallen) return;
      site.shaken = Math.max(0, site.shaken - dt);
      site.alarm = Math.max(0, site.alarm - dt * 0.7);
      built.monument.update(dt, now, { progress: shown(), complete: work.complete, away: site.away, alarm: site.alarm });
      const calling = Number(work.complete) * (0.07 + realm.nightF * 0.24) * (0.85 + 0.15 * Math.sin(now / 900));
      sky.material.opacity += (calling - sky.material.opacity) * Math.min(1, dt * 0.8);
      sky.visible = sky.material.opacity > 0.004;
      pool.opacity = realm.clamp(realm.nightF * (0.1 + work.progress * 0.42) + (work.complete ? 0.1 : 0) + site.alarm * 0.3, 0, 0.8);
    },
    ruin() {
      if (site.fallen) return;
      site.fallen = true;
      pool.opacity = 0;
      sky.visible = false;
      if (built.kind === 'golem' && !site.away) {
        built.monument.titan.kindle(0);
        for (const bird of built.monument.titan.birds) bird.visible = false;
      }
      snuff(built.monument.root);
      masonry.crumble();
      stage.sfx('rumble', 0.5);
    },
  };
  site.refresh(true);
  realm.emit(at.x, 0.2, at.z, { n: 20, color: ['#5a4433', '#b7a88f'], spread: 1.5, v: 1, vy: [0.4, 1.4], size: 0.12, life: [0.6, 1.2], grav: 3 });
  stage.sfx('step', 0.6);
  return site;
}

export function harmSite(realm: Realm, stage: Stage, site: Site, share: number): void {
  if (site.fallen) return;
  site.work.damage(share);
  site.alarm = Math.min(1, site.alarm + 0.5);
  site.shaken = Math.max(site.shaken, FRIGHT);
  const { at } = site;
  realm.emit(at.x, 1, at.z, { n: realm.reduced ? 6 : 24, color: ['#8f8a80', '#7d5a3e', '#b7a88f'], spread: 1.4, v: 1.8, vy: [1, 3], size: 0.13, life: [0.6, 1.2], grav: 6, spin: 6, sy: 1.5 });
  realm.shake(0.12);
  stage.sfx('impact', 0.5);
  site.refresh();
}

export const beginWork = (clan: Clan): Undertaking => undertake(creationFor(clan.temper));
