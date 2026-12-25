import type { Belief, MiracleKind, Souls } from '../contracts.ts';
import type { Meeple, Realm } from '../realm.ts';
import { believes, faithLine, hear, see, storyOf, unconvinced } from './belief.ts';
import { createBubbles } from './bubbles.ts';
import type { Activity } from './copy/activities.ts';
import { CHILD_BEHOLDS, CHILD_GREETINGS, CHILD_THANKS, CHILD_WISHES } from './copy/children.ts';
import { BEHOLDS, MIRACLE_ICONS, TALES, THANKS, WISHES } from './copy/miracles.ts';
import type { NatureVoice } from './copy/voice.ts';
import { climbTitle, type Deeds, type Title } from './epithet.ts';
import { createLedger, PRAYER_LIMIT, type Tokens } from './ledger.ts';
import { natureOf } from './nature.ts';
import { poolsFor } from './pools.ts';
import { activityOf, momentsFor, type Situation, urgencyOf } from './situation.ts';

const TOWN_MIN = 8;
const SPREAD_CHANCE = 0.35;
const AWE_SECONDS = 45;
const NEWS_SECONDS = 40;
const TITLE_CHECK = 2;
const TALKATIVE_ZOOM = 9;
const SWEETHEART_BOND = 7;
const FRIEND_BOND = 3;
const ELBOW_ROOM = 2.5;
const HEARTS_OWN_VOICE = 0.65;

type Soul = {
  nature: NatureVoice;
  belief: Belief;
  wonders: Set<MiracleKind>;
  title: Title | null;
  titleHeldSince: number;
  thought: string;
  thoughtUntil: number;
  urgency: string;
  musingOn: Activity | null;
  awe: MiracleKind | null;
  aweUntil: number;
  newsUntil: number;
  prayer: string;
};

type Musing = { line: string; musingOn: Activity | null };

export function createSouls(realm: Realm, voice: (id: number, words: number) => void): Souls {
  const souls = new WeakMap<Meeple, Soul>();
  const takenTitles = new Set<string>();
  const ledger = createLedger(realm.pick);
  const bubbles = createBubbles(realm);
  let wakefulTime = 0;
  let titleCheck = 0;
  let nextRemark = 3;
  let lastTitleNews = realm.clock;
  let wholeTownBelieved = false;

  const soulOf = (m: Meeple): Soul => {
    let soul = souls.get(m);
    if (!soul) {
      soul = {
        nature: natureOf(m.id, realm.hash),
        belief: unconvinced(),
        wonders: new Set(),
        title: null,
        titleHeldSince: realm.clock,
        thought: '',
        thoughtUntil: 0,
        urgency: '',
        musingOn: null,
        awe: null,
        aweUntil: 0,
        newsUntil: 0,
        prayer: '',
      };
      souls.set(m, soul);
    }
    return soul;
  };
  const asleep = (m: Meeple) => m.busy === 'sleep' && /asleep/.test(m.doing);
  const childrenOf = (m: Meeple) => realm.meeples.filter(o => o.parents?.includes(m));
  const believers = () => realm.meeples.filter(m => believes(soulOf(m).belief)).length;

  const urgencyNow = (m: Meeple) => {
    const soul = soulOf(m);
    return {
      asleep: asleep(m),
      hostile: (realm.gate?.hostile ?? 0) > 0,
      awe: soul.awe && wakefulTime < soul.aweUntil ? soul.awe : null,
      news: wakefulTime < soul.newsUntil,
    };
  };
  const companionOf = (m: Meeple) => {
    let friend: Meeple | null = null;
    let bond = FRIEND_BOND;
    for (const [other, strength] of m.bonds)
      if (other !== m.partner && other.age >= 1 && strength >= bond) {
        friend = other;
        bond = strength;
      }
    return { friend, bond };
  };
  const situationOf = (m: Meeple): { situation: Situation; tokens: Tokens } => {
    const soul = soulOf(m);
    const { friend, bond } = companionOf(m);
    const wet = realm.weather.wet > 0.5;
    const snowing = wet && realm.weather.kind === 'snow';
    const child = m.age < 1;
    const sweetheart = !child && !m.partner && friend !== null && !friend.partner && bond >= SWEETHEART_BOND;
    const story = storyOf(soul.belief);
    return {
      situation: {
        ...urgencyNow(m),
        child,
        elder: !!m.elder,
        hungry: realm.stock.food < Math.ceil(realm.meeples.length / 3),
        homeless: !m.home,
        parent: childrenOf(m).some(k => k.age < 1),
        married: !!m.partner,
        sweetheart,
        friend: friend !== null && !sweetheart,
        dog: !!m.dog,
        rain: wet && !snowing,
        storm: wet && !!realm.weather.storm,
        snow: snowing,
        night: realm.nightF > 0.6,
        festival: realm.isFestival(),
        working: m.busy === 'work',
        activity: activityOf(m.doing),
        season: realm.seasonNow(),
        role: m.role,
        faith: soul.belief.seen ? 'faith' : soul.belief.heard ? 'hearsay' : 'doubt',
      },
      tokens: {
        partner: m.partner?.name,
        friend: friend?.name,
        dog: m.dog?.name,
        parent: m.parents?.[0]?.name,
        home: m.home?.street,
        from: soul.belief.from,
        tale: story ? TALES[story] : undefined,
      },
    };
  };

  const muse = (m: Meeple): Musing => {
    const soul = soulOf(m);
    const { situation, tokens } = situationOf(m);
    const moments = momentsFor(situation, realm.chance);
    for (const moment of moments) {
      const { own, shared } = poolsFor(moment, situation, soul.nature);
      const inOwnVoice = ledger.fresh(own, tokens, soul.thought);
      const inTownVoice = ledger.fresh(shared, tokens, soul.thought);
      const line = inOwnVoice && inTownVoice ? (realm.chance(HEARTS_OWN_VOICE) ? inOwnVoice : inTownVoice) : (inOwnVoice ?? inTownVoice);
      if (line) return { line, musingOn: moment === 'activity' ? situation.activity : null };
      if (moment === 'raid' || moment === 'dream') return { line: ledger.stalest([...own, ...shared], tokens, soul.thought) ?? '', musingOn: null };
    }
    const { own, shared } = poolsFor('general', situation, soul.nature);
    return { line: ledger.stalest([...own, ...shared], tokens, soul.thought) ?? '', musingOn: null };
  };
  const hold = (m: Meeple, { line, musingOn }: Musing, seconds: number) => {
    const soul = soulOf(m);
    soul.thought = line;
    soul.musingOn = musingOn;
    soul.thoughtUntil = wakefulTime + seconds;
    soul.urgency = urgencyOf(urgencyNow(m));
    ledger.record(line);
  };
  const thought = (m: Meeple): string => {
    const soul = soulOf(m);
    const urgency = urgencyOf(urgencyNow(m));
    const startled = urgency !== '' && urgency !== soul.urgency;
    const woken = soul.urgency === 'dream' && urgency !== 'dream';
    const movedOn = soul.musingOn !== null && activityOf(m.doing) !== soul.musingOn;
    if (!soul.thought || startled || woken || movedOn || wakefulTime >= soul.thoughtUntil) hold(m, muse(m), realm.rr(8, 20));
    return soul.thought;
  };

  const readingTime = (words: number) => realm.clamp(1.8 + words * 0.24, 2.6, 5.6);
  const speak = (m: Meeple, text: string, seconds?: number) => {
    const words = text.trim().split(/\s+/).length;
    bubbles.show(m, text, seconds ?? readingTime(words));
    voice(m.id, words);
  };
  const say = (m: Meeple, text: string, musingOn: Activity | null = null) => {
    const seconds = readingTime(text.split(/\s+/).length);
    hold(m, { line: text, musingOn }, seconds + 1.5);
    speak(m, text, seconds);
  };

  const prayer = (m: Meeple, own: readonly string[], shared: readonly string[], ownShare: number): string => {
    const soul = soulOf(m);
    const pools = !shared.length || realm.chance(ownShare) ? [own, shared] : [shared, own];
    const line =
      ledger.fresh(pools[0], {}, soul.prayer, PRAYER_LIMIT) ?? ledger.fresh(pools[1], {}, soul.prayer, PRAYER_LIMIT) ?? ledger.stalest([...own, ...shared], {}, soul.prayer, PRAYER_LIMIT) ?? '';
    soul.prayer = line;
    ledger.record(line);
    return line;
  };
  const reactionTo = (kind: MiracleKind, m: Meeple) =>
    m.age < 1 ? prayer(m, CHILD_BEHOLDS[kind], [], 1) : prayer(m, soulOf(m).nature.beholds[kind], BEHOLDS[kind], 0.6);

  const witness = (kind: MiracleKind, x: number, z: number, radius: number): number => {
    const distance = (m: Meeple) => Math.hypot(m.x - x, m.z - z);
    const crowd = realm.meeples.filter(m => !m.inside && m.busy !== 'sleep' && distance(m) <= radius);
    let convinced = 0;
    for (const m of crowd) {
      const soul = soulOf(m);
      if (see(soul.belief, kind, realm.day)) convinced++;
      soul.wonders.add(kind);
      soul.awe = kind;
      soul.aweUntil = wakefulTime + AWE_SECONDS;
      m.hop = 0.3;
      realm.emote(m, realm.pick(MIRACLE_ICONS[kind]), 1.8);
    }
    const onlookers = crowd.sort((a, b) => Number(bubbles.onScreen(b, 0.9)) - Number(bubbles.onScreen(a, 0.9)) || distance(a) - distance(b));
    const [first, ...rest] = onlookers;
    const second = rest.find(m => Math.hypot(m.x - first.x, m.z - first.z) > ELBOW_ROOM) ?? rest[0];
    if (first) say(first, reactionTo(kind, first));
    if (second && realm.chance(0.7))
      realm.after(2.2, () => {
        if (!second.inside) say(second, reactionTo(kind, second));
      });
    return convinced;
  };

  const spread = (a: Meeple, b: Meeple) => {
    const [teller, listener] = believes(soulOf(a).belief) ? [a, b] : [b, a];
    const story = storyOf(soulOf(teller).belief);
    if (!story || believes(soulOf(listener).belief) || !realm.chance(SPREAD_CHANCE)) return;
    hear(soulOf(listener).belief, story, teller.name, realm.day);
    soulOf(listener).newsUntil = wakefulTime + NEWS_SECONDS;
  };

  const deedsOf = (m: Meeple): Deeds => ({
    ...m.tally,
    days: realm.day - m.since,
    wed: m.partner ? 1 : 0,
    children: childrenOf(m).length,
    dog: m.dog ? 1 : 0,
    wonders: soulOf(m).wonders.size,
  });
  const reviewTitle = (m: Meeple) => {
    const soul = soulOf(m);
    const held = soul.title;
    if (held && held.rank > 0 && realm.clock - soul.titleHeldSince < realm.DAY / 2) return;
    const next = climbTitle(held, { child: m.age < 1, deeds: deedsOf(m), wonder: soul.belief.seen }, realm.hash(m.id, held?.rank ?? 0, 7717), takenTitles);
    if (next === held) return;
    if (held) takenTitles.delete(held.title);
    takenTitles.add(next.title);
    soul.title = next;
    soul.titleHeldSince = realm.clock;
    if (held && next.rank >= 2 && realm.clock > realm.DAY && realm.clock - lastTitleNews >= realm.DAY * 1.1) {
      lastTitleNews = realm.clock;
      realm.logEvent(`${realm.esc(m.name)} is now to be known as <b>${realm.esc(next.title)}</b>. ${realm.esc(next.remark)}`);
    }
  };
  const epithet = (m: Meeple) => {
    if (!soulOf(m).title) reviewTitle(m);
    return soulOf(m).title?.title ?? '';
  };

  const checkWholeTown = () => {
    if (wholeTownBelieved || realm.meeples.length < TOWN_MIN || believers() < realm.meeples.length) return;
    wholeTownBelieved = true;
    realm.logEvent('Every last meeple now believes that somebody is up there. They have started leaving out pie.');
    realm.toast(`Day ${realm.day} · One faith`, 'All of Meepleton believes in you.');
    realm.celebrate();
  };

  const remark = () => {
    if (realm.speed === 0 || realm.camHalf >= TALKATIVE_ZOOM || document.body.classList.contains('intro') || document.body.classList.contains('bare')) return;
    const visible = realm.meeples.filter(m => m.busy !== 'sleep' && !bubbles.speaking(m) && bubbles.onScreen(m, 0.86));
    if (!visible.length) return;
    const focus = visible.find(m => m === realm.selected || m === realm.follow);
    const stirred = visible.filter(m => urgencyOf(urgencyNow(m)) !== '' && soulOf(m).urgency !== urgencyOf(urgencyNow(m)));
    const speaker = focus && realm.chance(0.6) ? focus : realm.pick(stirred.length ? stirred : visible);
    say(speaker, thought(speaker), soulOf(speaker).musingOn);
  };

  realm.greeting = m => realm.pick(m.age < 1 ? CHILD_GREETINGS : soulOf(m).nature.greetings);
  realm.cardLines.push(
    m => `<dt>Known as</dt><dd>${realm.esc(epithet(m))}</dd>`,
    m => `<dt>Nature</dt><dd>${realm.esc(soulOf(m).nature.word)}</dd>`,
    m => `<dt>Faith</dt><dd>${faithLine(soulOf(m).belief, realm.esc)}</dd>`,
  );
  realm.on('meeple', m => {
    soulOf(m);
  });
  realm.on('bond', spread);

  return {
    epithet,
    nature: m => soulOf(m).nature.word,
    thought,
    belief: m => soulOf(m).belief,
    speak,
    witness,
    wish: (kind, m) => (m.age < 1 ? prayer(m, CHILD_WISHES[kind], [], 1) : prayer(m, soulOf(m).nature.wishes[kind], WISHES[kind], 0.4)),
    thanks: (kind, m) => (m.age < 1 ? prayer(m, CHILD_THANKS, [], 1) : prayer(m, soulOf(m).nature.thanks, THANKS[kind], 0.3)),
    get believers() {
      return believers();
    },
    sim(dt) {
      wakefulTime += dt / Math.max(1, realm.speed);
      titleCheck -= dt;
      if (titleCheck > 0) return;
      titleCheck = TITLE_CHECK;
      realm.meeples.forEach(reviewTitle);
      checkWholeTown();
    },
    update(raw) {
      bubbles.update(raw);
      nextRemark -= raw;
      if (nextRemark > 0) return;
      nextRemark = realm.rr(4, 7);
      remark();
    },
  };
}
