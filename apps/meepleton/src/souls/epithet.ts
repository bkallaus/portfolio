import type { MiracleKind } from '../contracts.ts';
import { type Deed, LADDERS, NEWCOMER_TITLES, type Tier, WONDER_TITLES, YOUNGSTER_TITLES } from './copy/epithets.ts';

export type Deeds = Record<Deed, number>;
export type Title = { rank: number; title: string; remark: string };
export type Claim = { child: boolean; deeds: Deeds; wonder: MiracleKind | null };

const choose = (titles: readonly string[], roll: number, taken: ReadonlySet<string>) => {
  const start = Math.floor(roll * titles.length) % titles.length;
  const turned = [...titles.slice(start), ...titles.slice(0, start)];
  return turned.find(title => !taken.has(title)) ?? turned[0];
};

export function climbTitle(current: Title | null, claim: Claim, roll: number, taken: ReadonlySet<string>): Title {
  if (claim.child) return current ?? { rank: -1, title: choose(YOUNGSTER_TITLES, roll, taken), remark: '' };
  const rank = current?.rank ?? -1;
  const earned = (Object.keys(LADDERS) as Deed[]).flatMap(deed => {
    const tiers = LADDERS[deed].filter(tier => claim.deeds[deed] >= tier.at && tier.rank > rank);
    return tiers.length ? [{ deed, tier: tiers[tiers.length - 1] }] : [];
  });
  if (!earned.length) return rank >= 0 && current ? current : { rank: 0, title: choose(NEWCOMER_TITLES, roll, taken), remark: '' };
  const best = Math.max(...earned.map(e => e.tier.rank));
  const top = earned.filter(e => e.tier.rank === best);
  const { deed, tier } = top[Math.floor(roll * 97) % top.length];
  return { rank: best, title: choose(titlesOf(deed, tier, claim.wonder), roll, taken), remark: tier.remark };
}

const titlesOf = (deed: Deed, tier: Tier, wonder: MiracleKind | null) => (deed === 'wonders' && tier.at === 1 && wonder ? WONDER_TITLES[wonder] : tier.titles);
