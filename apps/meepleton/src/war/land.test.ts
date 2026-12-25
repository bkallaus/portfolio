import { astray, bearing, chooseRadius, planRing, type Post, urgency, watchposts } from './rampart.ts';
import { createWayfinder, type Tile } from './wayfind.ts';

describe('wayfinding', () => {
  const rows = ['.....', '.###.', '.#.#.', '.#W#.', '.....'];
  const at = (i: number, j: number) => rows[j]?.[i] ?? '#';
  const find = createWayfinder(5);
  const toll = (wall: number) => (i: number, j: number) => (at(i, j) === '.' ? 1 : at(i, j) === 'W' ? wall : Infinity);

  it('walks round what it cannot cross and keeps off corners', () => {
    const path = find(0, 0, 4, 4, toll(Infinity));
    expect(path[0]).toEqual([0, 0]);
    expect(path[path.length - 1]).toEqual([4, 4]);
    for (const [i, j] of path) expect(at(i, j)).toBe('.');
  });

  it('breaks through a wall when there is no other way', () => {
    const through = (path: Tile[]) => path.some(([i, j]) => at(i, j) === 'W');
    expect(through(find(2, 4, 2, 2, toll(9)))).toBe(true);
    expect(through(find(2, 4, 0, 0, toll(9)))).toBe(false);
  });

  it('gives up when there is no way', () => {
    expect(find(0, 0, 1, 1, toll(1))).toBeNull();
    expect(find(0, 0, 9, 9, toll(1))).toBeNull();
    expect(find(0, 0, 2, 2, toll(Infinity))).toBeNull();
  });
});

describe('ramparts', () => {
  const size = 40;
  const centre = { i: 20, j: 20 };
  const inside = (i: number, j: number) => i >= 0 && j >= 0 && i < size && j < size;
  const open = { size, passable: inside, paved: (i: number, j: number) => j === 20 || i === 20 };
  const flood = (posts: readonly Post[], gates: boolean, passable = open.passable) => {
    const shut = new Set(posts.filter((post) => !(gates && post.gate)).map((post) => `${post.i}:${post.j}`));
    const clear = (i: number, j: number) => passable(i, j) && !shut.has(`${i}:${j}`);
    const seen = new Set(['20:21']);
    const queue = [[20, 21]];
    for (const [i, j] of queue)
      for (const [di, dj] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const key = `${i + di}:${j + dj}`;
        if (seen.has(key) || !clear(i + di, j + dj) || (di && dj && (!clear(i + di, j) || !clear(i, j + dj)))) continue;
        seen.add(key);
        queue.push([i + di, j + dj]);
      }
    return seen;
  };

  it('rings the town so that only gates let anyone through', () => {
    const posts = planRing(open, centre, 8);
    const gates = posts.filter((post) => post.gate).length;
    expect(gates).toBeGreaterThanOrEqual(4);
    expect(gates).toBeLessThan(9);
    expect(flood(posts, false).has('2:2')).toBe(false);
    expect(flood(posts, true).has('2:2')).toBe(true);
  });

  it('opens another gate rather than strand a corner of the island', () => {
    const passable = (i: number, j: number) => inside(i, j) && !(i > 27 && (j === 12 || j === 27)) && !(i === 24 && j < 13);
    const posts = planRing({ size, passable, paved: () => false }, centre, 8);
    const before = flood([], true, passable);
    const after = flood(posts, true, passable);
    const held = new Set(posts.map((post) => `${post.i}:${post.j}`));
    for (const key of before) if (!held.has(key)) expect(after.has(key), key).toBe(true);
  });

  it('leaves water and buildings alone', () => {
    const land = { ...open, passable: (i: number, j: number) => inside(i, j) && i < 26 };
    expect(planRing(land, centre, 8).every((post) => post.i < 26)).toBe(true);
  });

  it('grows with the town', () => {
    const homes = (reach: number) => Array.from({ length: 12 }, (_, k) => ({ i: 20 + Math.round(Math.cos(k) * reach), j: 20 + Math.round(Math.sin(k) * reach) }));
    expect(chooseRadius(size, centre, homes(9))).toBeGreaterThan(chooseRadius(size, centre, homes(4)));
  });

  it('spreads its watchtowers around the ring, never on a gate', () => {
    const posts = planRing(open, centre, 8);
    const towers = watchposts(posts, centre, 4);
    expect(new Set(towers).size).toBe(4);
    expect(towers.every((k) => !posts[k].gate)).toBe(true);
  });

  const enemies = [{ i: 36, j: 22 }, { i: 3, j: 18 }, { i: 22, j: 37 }, { i: 5, j: 4 }];

  it('raises the side facing the enemy first, wherever the mason stands', () => {
    const posts = planRing(open, centre, 8);
    for (const enemy of enemies) {
      const toward = bearing(centre, enemy);
      for (const mason of [{ i: 13, j: 20 }, { i: 27, j: 20 }, { i: 20, j: 13 }, { i: 20, j: 27 }]) {
        const cost = (post: Post) => urgency(post, centre, toward, Math.hypot(post.i - mason.i, post.j - mason.j));
        const first = [...posts].sort((a, b) => cost(a) - cost(b)).slice(0, 8);
        for (const post of first) expect(astray(bearing(centre, post), toward)).toBeLessThan(Math.PI / 3);
      }
    }
  });

  it('raises the nearest post first when there is no enemy', () => {
    expect(urgency({ i: 12, j: 20 }, centre, null, 3)).toBe(3);
  });

  it('sets a watchtower facing the enemy', () => {
    const posts = planRing(open, centre, 8);
    for (const enemy of enemies) {
      const toward = bearing(centre, enemy);
      const [first] = watchposts(posts, centre, 4, toward);
      expect(astray(bearing(centre, posts[first]), toward)).toBeLessThan(0.35);
    }
  });
});
