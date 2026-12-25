import { plotAt } from './churchyard.ts';
import { dies, exchange, limp, recover } from './clash.ts';
import { arrayed, fileOf, nearestOn, pave, placeOn, rowOf } from './column.ts';
import { cornered, rallies, shaken, steadied, wavers } from './morale.ts';
import { appetite, bandSize, CONQUEST_FROM, fairHour, fervour, looming, musterers, prizeOf, restless, spent, truceDays } from './outlook.ts';
import { ablest, enrol, STATS } from './ranks.ts';
import { reconciliation, type Side, tribute, weigh, wording, yields } from './terms.ts';
import { bearersWanted, harmShown, leapChance } from './wildfire.ts';

const rolls = (...values: number[]) => {
  let k = 0;
  return () => values[k++ % values.length];
};
const spot = () => ({ x: 0, z: 0, face: 0 });

describe('ranks', () => {
  it('gives every trade its own way of fighting', () => {
    expect(enrol(['miner', 'woodcutter', 'farmer', 'builder'])).toEqual(['shield', 'axe', 'spear', 'bow']);
    expect(STATS.shield.block).toBeGreaterThan(STATS.axe.block * 2);
    expect(STATS.axe.harm).toBeGreaterThan(STATS.shield.harm);
    expect(STATS.bow.reach).toBeGreaterThan(STATS.spear.reach);
  });

  it('never fields a band of nothing but archers', () => {
    const band = enrol(Array(9).fill('builder'));
    expect(band.filter((rank) => rank === 'bow')).toHaveLength(3);
  });

  it('puts the most seasoned fighter in command', () => {
    expect(ablest([{ veteran: 0, hp: 9 }, { veteran: 3, hp: 5 }, { veteran: 1, hp: 8 }])).toBe(1);
    expect(ablest([])).toBe(-1);
  });
});

describe('a clash', () => {
  const axe = { harm: 3, shove: 0.2, might: 1 };

  it('can miss, be blocked, wound, floor and fell', () => {
    const foe = { hp: 8, block: 0.5, reeling: false };
    expect(exchange(axe, foe, rolls(0.05)).blow).toBe('missed');
    expect(exchange(axe, foe, rolls(0.5, 0.2)).blow).toBe('blocked');
    expect(exchange(axe, foe, rolls(0.5, 0.9, 0.5, 0.9))).toEqual({ blow: 'wounded', harm: 3 });
    expect(exchange(axe, foe, rolls(0.5, 0.9, 0.5, 0.1)).blow).toBe('floored');
    expect(exchange(axe, { ...foe, hp: 2 }, rolls(0.5, 0.9)).blow).toBe('felled');
  });

  it('cannot be blocked by someone lying down', () => {
    expect(exchange(axe, { hp: 8, block: 1, reeling: true }, rolls(0)).blow).not.toBe('blocked');
  });

  it('spares some of the fallen', () => {
    expect(dies(0.1)).toBe(false);
    expect(dies(0.9)).toBe(true);
  });

  it('makes the wounded limp until they mend, sooner in bed', () => {
    expect(limp(10, 10)).toBe(1);
    expect(limp(1, 10)).toBeLessThan(0.65);
    expect(recover(2, 10, 0.5, true)).toBeGreaterThan(recover(2, 10, 0.5, false));
    expect(recover(9, 10, 5, true)).toBe(10);
  });
});

describe('morale', () => {
  it('drops with every comrade lost, more for the timid', () => {
    expect(shaken(1, 'comrade', 6, 0.9)).toBeGreaterThan(shaken(1, 'comrade', 6, 0.2));
    expect(shaken(1, 'comrade', 12, 0.5)).toBeGreaterThan(shaken(1, 'comrade', 4, 0.5));
    expect(shaken(0.5, 'kill', 6, 0.5)).toBeGreaterThan(0.5);
  });

  it('breaks a leaderless band before it is wiped out', () => {
    let heart = shaken(1, 'captain', 8, 0.5);
    let lost = 1;
    while (!wavers(heart)) {
      heart = shaken(heart, 'comrade', 8, 0.5);
      lost++;
    }
    expect(lost).toBeGreaterThan(3);
    expect(lost).toBeLessThan(8);
  });

  it('steadies under a captain and frays without one', () => {
    expect(steadied(0.5, 1, true)).toBeGreaterThan(0.5);
    expect(steadied(0.5, 1, false)).toBeLessThan(0.5);
  });

  it('rallies the stubborn, but not for ever', () => {
    expect(rallies(0.95, 0, 0.7)).toBe(true);
    expect(rallies(0.95, 2, 0.7)).toBe(false);
  });

  it('knows a last stand', () => {
    expect(cornered(3, 10)).toBe(true);
    expect(cornered(6, 10)).toBe(false);
  });
});

describe('the column', () => {
  const road = pave([{ x: 0, z: 0 }, { x: 0, z: 4 }, { x: 3, z: 4 }]);

  it('follows the road round corners', () => {
    expect(road.length).toBe(7);
    expect(placeOn(road, 2, 0, spot())).toMatchObject({ x: 0, z: 2, face: 0 });
    const turned = placeOn(road, 5, 0, spot());
    expect(turned.x).toBeCloseTo(1);
    expect(turned.z).toBeCloseTo(4);
    expect(placeOn(road, 99, 0, spot()).x).toBeCloseTo(3);
  });

  it('marches two abreast behind its captain', () => {
    expect([rowOf(0), fileOf(0)]).toEqual([0, 0]);
    expect(rowOf(1)).toBe(rowOf(2));
    expect(fileOf(1)).toBe(-fileOf(2));
    expect(rowOf(3)).toBeGreaterThan(rowOf(2));
  });

  it('finds its place on the road again', () => {
    expect(nearestOn(road, { x: 0.2, z: 3.8 })).toBe(4);
  });

  it('draws up with the archers behind the line', () => {
    const post = (k: number) => arrayed(k, 10, 3, { x: 0, z: 0 }, 0, spot());
    expect(post(0).z).toBeCloseTo(0);
    expect(post(8).z).toBeLessThan(post(6).z);
    expect(new Set(Array.from({ length: 10 }, (_, k) => `${post(k).x.toFixed(2)}:${post(k).z.toFixed(2)}`)).size).toBe(10);
  });
});

describe('fire', () => {
  it('leaps to thatch sooner than to stone, and never far or in the rain', () => {
    expect(leapChance(1, 'hide', 0, 1, 1)).toBeGreaterThan(leapChance(1, 'timber', 0, 1, 1));
    expect(leapChance(1, 'timber', 0, 1, 1)).toBeGreaterThan(leapChance(1, 'stone', 0, 1, 1) * 5);
    expect(leapChance(9, 'hide', 0, 1, 1)).toBe(0);
    expect(leapChance(1, 'hide', 1, 1, 1)).toBe(0);
  });

  it('calls more bearers when the water is far', () => {
    expect(bearersWanted(0, 3)).toBe(0);
    expect(bearersWanted(8, 12)).toBeGreaterThan(bearersWanted(8, 3));
  });

  it('shows no harm on a sound house', () => {
    expect(harmShown(60, 60)).toBe(0);
    expect(harmShown(20, 60)).toBeGreaterThan(harmShown(45, 60));
    expect(harmShown(0, 60)).toBe(1);
  });
});

describe('peace', () => {
  const side = (over: Partial<Side> = {}): Side => ({ adults: 10, mercy: 1, pride: 1, purse: { wood: 10, stone: 10, food: 10 }, ...over });

  it('costs the beaten side goods', () => {
    expect(weigh(side(), side(), 1)).toEqual({ kind: 'tribute', goods: tribute(side().purse) });
    expect(weigh(side({ purse: { wood: 1, stone: 0, food: 1 } }), side(), 1)).toEqual({ kind: 'truce' });
  });

  it('is refused by the proud when they smell the end', () => {
    const beaten = side({ adults: 4 });
    expect(weigh(beaten, side({ pride: 1.5, mercy: 0.7 }), 1).kind).toBe('refused');
    expect(weigh(beaten, side({ pride: 0.7, mercy: 1.5 }), 1).kind).not.toBe('refused');
  });

  it('is off the table late in a long war', () => {
    expect(weigh(side(), side(), 3).kind).toBe('refused');
    expect(fervour(3)).toBe(1);
    expect(fervour(30)).toBeGreaterThan(1.8);
  });

  it('lets a clan with nobody left standing give in', () => {
    expect(yields(4, 9, 20)).toBe(false);
    expect(yields(0, 9, 20)).toBe(false);
    expect(yields(0, 9, 6)).toBe(true);
    expect(yields(0, 4, 20)).toBe(true);
    expect(yields(1, 2, 20)).toBe(true);
  });

  it('makes friends of tired equals, now and then, never of the lopsided or the fresh', () => {
    const tired = { day: 15, odds: 1, losses: 30, people: 30, mercy: 1.1, treaties: 3, burnt: 5 };
    expect(reconciliation(tired)).toBeGreaterThan(0.1);
    expect(reconciliation(tired)).toBeLessThan(0.5);
    expect(reconciliation({ ...tired, day: 40 })).toBeGreaterThan(reconciliation(tired));
    expect(reconciliation({ ...tired, day: 4 })).toBe(0);
    expect(reconciliation({ ...tired, odds: 3 })).toBe(0);
    expect(reconciliation({ ...tired, treaties: 0 })).toBe(0);
    expect(reconciliation({ ...tired, burnt: 0 })).toBe(0);
    expect(reconciliation({ ...tired, losses: 2 })).toBeLessThan(reconciliation(tired));
  });

  it('puts terms into words', () => {
    expect(wording({ wood: 2, stone: 0, food: 4 })).toBe('4 food and 2 timber, paid grudgingly');
    expect(wording()).toMatch(/truce/);
  });
});

describe('bringing an age to its end', () => {
  it('lets the last two clans live in peace only while the age is young', () => {
    expect(restless(2, CONQUEST_FROM - 1)).toBe(false);
    expect(restless(2, CONQUEST_FROM)).toBe(true);
    expect(restless(3, CONQUEST_FROM + 20)).toBe(false);
  });

  it('knows when a clan is too small to go on alone', () => {
    expect(spent(1, 30, CONQUEST_FROM)).toBe(true);
    expect(spent(2, 12, CONQUEST_FROM)).toBe(true);
    expect(spent(2, 5, CONQUEST_FROM)).toBe(false);
    expect(spent(4, 38, CONQUEST_FROM)).toBe(false);
    expect(spent(1, 30, 6)).toBe(false);
  });
});

describe('marching orders', () => {
  it('knows what each building is worth', () => {
    expect(['hall', 'cottage', 'statue', 'bakery'].map(prizeOf)).toEqual(['hall', 'home', 'altar', 'pantry']);
  });

  it('sends more on crusade, but never everyone', () => {
    expect(bandSize(16, 0.8, 'crusade', 1)).toBeGreaterThan(bandSize(16, 0.25, 'raid', 1));
    expect(bandSize(6, 0.9, 'crusade', 3)).toBeLessThan(6);
    expect(bandSize(2, 0.5, 'siege', 1)).toBe(0);
  });

  it('answers the horn with about as many as came, and more as time goes on', () => {
    expect(musterers(10, 'siege', 0)).toBeGreaterThan(9);
    expect(musterers(10, 'siege', 0)).toBeLessThan(13);
    expect(musterers(4, 'raid', 30)).toBeGreaterThan(musterers(4, 'raid', 0) + 2);
    expect(truceDays(2)).toBeLessThan(truceDays(1));
  });

  it('teaches a lesson early on and finishes the job later', () => {
    expect(appetite(3)).toBe(1);
    expect(appetite(20)).toBeGreaterThan(6);
  });

  it('worries about whoever towers over everyone else', () => {
    expect(looming(10, 10)).toBe(0);
    expect(looming(20, 10)).toBeGreaterThan(0.7);
    expect(looming(90, 10)).toBeLessThanOrEqual(1);
  });

  it('raids by night and crusades by day', () => {
    expect(fairHour('raid', 0.95)).toBe(true);
    expect(fairHour('raid', 0.4)).toBe(false);
    expect(fairHour('crusade', 0.4)).toBe(true);
    expect(fairHour('crusade', 0.95)).toBe(false);
  });
});

describe('the churchyard', () => {
  it('gives everyone their own plot', () => {
    const plots = Array.from({ length: 20 }, (_, k) => plotAt(k, { x: 3, z: 4 }, 1, () => 0.5));
    plots.forEach((a, k) => {
      for (const b of plots.slice(k + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.45);
    });
  });
});
