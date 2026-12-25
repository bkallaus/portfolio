import type { Actor, Audio, MiracleKind, Stage } from '../contracts.ts';
import type { Meeple, Realm } from '../realm.ts';
import { summonDragon } from '../beasts/dragon.ts';
import { wakeTitan } from '../beasts/titan.ts';
import { strikeBolt } from '../battle/bolt.ts';
import { callChampions } from '../battle/champions.ts';
import { createBattle } from '../battle/raiders.ts';
import { createSouls } from '../souls/index.ts';
import { createAltar } from './altar.ts';
import { createLedger, POWERS, powerOf, WISH_REWARD } from './faith.ts';
import { hangBrokenWorld } from './heavens.ts';
import { callMeteor, gatherStorm, wakeForest } from './miracles.ts';
import { drawWish, FIRST_RAID, raidDelay, wishWeights } from './omens.ts';
import { createTray } from './tray.ts';

type Prayer = { kind: MiracleKind; meeple: Meeple; text: string; until: number };
type Living = { kind: MiracleKind; actor: Actor };

const LONE: readonly MiracleKind[] = ['titan', 'dragon', 'champions'];
const BUSY_ELSEWHERE: Partial<Record<MiracleKind, string>> = {
  titan: 'The titan is already out for a walk.',
  dragon: 'There is only the one dragon.',
  champions: 'The champions are still on the last job.',
};

export function beginReign(realm: Realm, audio: Audio) {
  const ledger = createLedger();
  const living: Living[] = [];
  const paintHeavens = hangBrokenWorld(realm);
  const altar = createAltar(realm);
  const souls = createSouls(realm, (id, words) => audio.babble(id, words));

  let armed: MiracleKind | null = null;
  let prayer: Prayer | null = null;
  let lastWish: MiracleKind | null = null;
  let nextWish = realm.clock + 9;
  let nextRaid = realm.clock + FIRST_RAID;
  let notice = '';
  let noticeLeft = 0;
  let trayLeft = 0;
  let raided = false;

  const stage: Stage = {
    sfx: (name, power) => audio.sfx(name, power),
    witness: (kind, x, z, radius) => souls.witness(kind, x, z, radius),
    smite(x, z, radius, how) {
      const felled = battle.smite(x, z, radius, how);
      if (felled) ledger.earn(Math.ceil(felled / 2));
      return felled;
    },
  };
  const battle = createBattle(realm, stage);
  const strike = (x: number, z: number) => strikeBolt(realm, stage, x, z);

  const tell = (text: string) => {
    notice = text;
    noticeLeft = 4;
    trayLeft = 0;
    realm.announce(text);
  };

  const conjure = (kind: MiracleKind, x: number, z: number): Actor | null => {
    switch (kind) {
      case 'storm':
        return gatherStorm(realm, stage, strike, () => battle.raiders);
      case 'bloom':
        return wakeForest(realm, stage, x, z);
      case 'meteor':
        return callMeteor(realm, stage, x, z);
      case 'champions':
        return callChampions(realm, stage, battle, x, z);
      case 'titan':
        return wakeTitan(realm, stage);
      case 'dragon':
        return summonDragon(realm, stage);
    }
  };

  const grant = (kind: MiracleKind) => {
    if (!prayer || prayer.kind !== kind) return;
    const { meeple } = prayer;
    prayer = null;
    nextWish = realm.clock + realm.rr(22, 45);
    ledger.earn(WISH_REWARD);
    realm.after(3, () => {
      if (!realm.meeples.includes(meeple)) return;
      audio.sfx('granted');
      realm.emote(meeple, 'heart', 2.4);
      meeple.hop = 0.3;
      souls.speak(meeple, souls.thanks(kind, meeple), 5);
      tell(`${meeple.name}'s prayer was answered. +${WISH_REWARD} faith.`);
      realm.logEvent(`<b>${realm.esc(meeple.name)}</b> prayed, and something answered.`);
    });
  };

  const cast = (kind: MiracleKind, x = 0, z = 0): boolean => {
    const power = powerOf(kind);
    if (LONE.includes(kind) && living.some((l) => l.kind === kind)) {
      audio.sfx('denied');
      tell(BUSY_ELSEWHERE[kind] ?? '');
      return false;
    }
    if (!ledger.canAfford(kind)) {
      const short = ledger.shortfall(kind);
      audio.sfx('denied');
      tell(`${power.label} needs ${short} more faith. Answer prayers to earn it.`);
      return false;
    }
    const actor = conjure(kind, x, z);
    if (!actor) {
      audio.sfx('denied');
      tell('Nothing answers there. Try somewhere they can walk.');
      return false;
    }
    ledger.spend(kind);
    living.push({ kind, actor });
    grant(kind);
    trayLeft = 0;
    return true;
  };

  const { THREE } = realm;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 1, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.9, depthTest: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.renderOrder = 8;
  ring.visible = false;
  realm.scene.add(ring);

  const arm = (kind: MiracleKind | null) => {
    armed = kind;
    ring.visible = false;
    realm.canvas.classList.toggle('casting', !!kind);
    trayLeft = 0;
    if (kind) {
      audio.sfx('arm');
      realm.announce(`${powerOf(kind).prompt} Enter casts at the centre, Escape cancels.`);
    }
  };

  const choose = (kind: MiracleKind) => {
    if (armed === kind) return arm(null);
    const power = powerOf(kind);
    if (!power.aimed || !ledger.canAfford(kind)) {
      arm(null);
      cast(kind);
      return;
    }
    arm(kind);
  };

  const castAt = (clientX: number, clientY: number): boolean => {
    if (!armed) return false;
    const spot = realm.groundAt(clientX, clientY);
    if (!spot || Math.abs(spot.x) > realm.HALF - 0.5 || Math.abs(spot.z) > realm.HALF - 0.5) {
      audio.sfx('denied');
      tell('That is sky. Tap the island.');
      return true;
    }
    const kind = armed;
    const { x, z } = spot;
    arm(null);
    cast(kind, x, z);
    return true;
  };
  realm.onTap = castAt;

  realm.canvas.addEventListener('pointermove', (e) => {
    if (!armed || e.pointerType !== 'mouse') return;
    const spot = realm.groundAt(e.clientX, e.clientY);
    ring.visible = !!spot && Math.abs(spot.x) < realm.HALF && Math.abs(spot.z) < realm.HALF;
    if (spot) ring.position.set(spot.x, 0.05, spot.z);
  });

  const toggleSound = (force?: boolean) => {
    const on = audio.toggle(force);
    realm.savePref('sound', on ? 1 : 0);
    trayLeft = 0;
  };

  addEventListener(
    'keydown',
    (e) => {
      if (!realm.plainKey(e) || e.repeat) return;
      if (e.target instanceof Element && e.target.closest('input,textarea')) return;
      if (armed && e.key === 'Escape') {
        e.stopImmediatePropagation();
        arm(null);
        return;
      }
      if (armed && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        const box = realm.canvas.getBoundingClientRect();
        castAt(box.left + box.width / 2, box.top + box.height / 2);
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'u') toggleSound();
      const power = POWERS.find((p) => p.key === key);
      if (power) choose(power.kind);
    },
    true,
  );

  const tray = createTray(realm, {
    choose,
    toggleSound: () => toggleSound(),
    visitPrayer: () => {
      if (prayer) realm.select(prayer.meeple);
    },
  });

  function* pray(m: Meeple) {
    const place = altar.place ?? realm.hearth;
    m.busy = 'idle';
    m.doing = altar.place ? 'Praying at the altar' : 'Praying by the Hearth';
    try {
      yield* realm.goOut(m);
      if (!(yield* realm.walkNear(m, place.i, place.j))) return;
      realm.faceTo(m, place.x, place.z);
      realm.emote(m, 'star', 2);
      yield* realm.doAct(m, 'count', 4);
    } finally {
      m.act = null;
    }
  }

  const awake = () => realm.meeples.filter((m) => !m.inside && !m.riding && m.busy !== 'sleep' && m.busy !== 'wed' && m.g.visible);

  const hearPrayer = () => {
    const candidates = awake();
    if (!candidates.length) {
      nextWish = realm.clock + 8;
      return;
    }
    const meeple = realm.pick(candidates);
    const kind = drawWish(
      wishWeights({
        season: realm.seasonNow(),
        raining: realm.isRaining(),
        raid: battle.active,
        day: realm.day,
        population: realm.meeples.length,
        children: realm.meeples.filter((m) => m.age < 1).length,
        food: realm.stock.food,
        growingFields: realm.buildings.filter((b) => b.type === 'field' && b.done && (b.grow ?? 1) < 1).length,
        trees: realm.trees.filter((t) => t && t.state === 'standing').length,
      }),
      realm.rnd(),
      lastWish,
    );
    lastWish = kind;
    prayer = { kind, meeple, text: souls.wish(kind, meeple), until: realm.clock + 110 };
    souls.speak(meeple, prayer.text, 6);
    if (meeple.busy === 'idle' && !battle.active) realm.claim(meeple, pray(meeple) as Generator<undefined, unknown, number>);
  };

  const headline = () => {
    if (armed) return `${powerOf(armed).prompt} <b>Esc cancels.</b>`;
    if (noticeLeft > 0) return realm.esc(notice);
    if (battle.active) return '<b>Raiders on the island.</b> Champions, lightning or a large foot would help.';
    if (prayer) return `<b>${realm.esc(prayer.meeple.name)} prays:</b> ${realm.esc(prayer.text)}`;
    const town = realm.meeples.length;
    return souls.believers >= town ? `All ${town} believe in you.` : `${souls.believers} of ${town} believe in you.`;
  };

  realm.on('sim', (dt) => {
    ledger.accrue(dt, souls.believers, realm.meeples.length);
    battle.sim(dt);
    souls.sim(dt);
    if (raided && !battle.active) nextRaid = realm.clock + raidDelay(realm.DAY, realm.rnd());
    raided = battle.active;
    if (!battle.active && realm.clock > nextRaid) {
      if (!battle.raid()) nextRaid = realm.clock + 30;
      else if (prayer && prayer.kind !== 'champions') prayer = null;
    }
    if (prayer && (realm.clock > prayer.until || !realm.meeples.includes(prayer.meeple))) {
      prayer = null;
      nextWish = realm.clock + realm.rr(25, 50);
    }
    if (!prayer && realm.clock > nextWish) hearPrayer();
  });

  realm.on('frame', (dt, raw, now) => {
    battle.update(dt, raw, now);
    souls.update(raw, now);
    altar.update(raw, now);
    paintHeavens();
    for (let k = living.length - 1; k >= 0; k--) {
      let done = true;
      try {
        done = living[k].actor.update(dt, raw, now);
      } catch (error) {
        console.error(`Meepleton: the ${living[k].kind} faltered.`, error);
      }
      if (done) living.splice(k, 1)[0].actor.dispose();
    }
    if (ring.visible) ring.scale.setScalar(1 + Math.sin(now / 160) * 0.08);
    if (noticeLeft > 0) noticeLeft -= raw;
    trayLeft -= raw;
    if (trayLeft <= 0) {
      trayLeft = 0.35;
      altar.grow(souls.believers);
      tray.show({
        faith: ledger.faith,
        say: headline(),
        prayer: !!prayer && !armed && noticeLeft <= 0 && !battle.active,
        armed,
        wanted: battle.active ? 'champions' : (prayer?.kind ?? null),
        sound: audio.on,
      });
    }
    const { weather } = realm;
    audio.mood({
      season: realm.seasonNow(),
      night: realm.nightF,
      rain: weather.kind === 'rain' ? weather.wet : 0,
      snow: weather.kind === 'snow' ? weather.wet : 0,
      festival: realm.isFestival(),
      battle: battle.active,
      omen: living.some((l) => l.kind === 'dragon') ? 1 : 0,
      zoom: realm.camHalf,
    });
  });

  return {
    cast,
    choose,
    battle,
    souls,
    ledger,
    toggleSound,
    get armed() {
      return armed;
    },
    get prayer() {
      return prayer;
    },
    get living() {
      return living.map((l) => l.kind);
    },
    get altar() {
      return altar.place;
    },
    hearPrayer,
  };
}

export type Reign = ReturnType<typeof beginReign>;
