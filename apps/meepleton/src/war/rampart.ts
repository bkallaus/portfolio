export type Post = { i: number; j: number; gate: boolean };
export type Land = { size: number; passable(i: number, j: number): boolean; paved(i: number, j: number): boolean };
export type Spot = { i: number; j: number };

const NEXT: readonly (readonly [number, number])[] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const LEAST = 6;
const MOST = 13;
const FACING = 16;

export const bearing = (centre: Spot, spot: Spot) => Math.atan2(spot.i - centre.i, spot.j - centre.j);

export const astray = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export const urgency = (post: Spot, centre: Spot, toward: number | null, walk: number) => walk + (toward === null ? 0 : astray(bearing(centre, post), toward) * FACING);

export const within = (centre: Spot, radius: number, i: number, j: number) => Math.hypot(i - centre.i, j - centre.j) <= radius + 0.35;

export function outline(size: number, centre: Spot, radius: number): Spot[] {
  const ring: Spot[] = [];
  for (let j = Math.max(1, centre.j - radius - 2); j <= Math.min(size - 2, centre.j + radius + 2); j++)
    for (let i = Math.max(1, centre.i - radius - 2); i <= Math.min(size - 2, centre.i + radius + 2); i++) {
      if (within(centre, radius, i, j)) continue;
      if (NEXT.some(([di, dj]) => within(centre, radius, i + di, j + dj))) ring.push({ i, j });
    }
  return ring.sort((a, b) => bearing(centre, a) - bearing(centre, b));
}

export function chooseRadius(size: number, centre: Spot, homes: readonly Spot[]): number {
  let best = LEAST;
  let least = Infinity;
  for (let radius = LEAST; radius <= MOST; radius++) {
    let cost = radius * 0.7;
    for (const home of homes) {
      const away = Math.hypot(home.i - centre.i, home.j - centre.j);
      if (away > radius) cost += 2.2;
      if (Math.abs(away - radius - 0.8) < 1) cost += 1.4;
    }
    if (centre.i - radius < 1 || centre.j - radius < 1 || centre.i + radius > size - 2 || centre.j + radius > size - 2) cost += 3;
    if (cost < least) {
      least = cost;
      best = radius;
    }
  }
  return best;
}

export function planRing(land: Land, centre: Spot, radius: number): Post[] {
  const posts: Post[] = outline(land.size, centre, radius)
    .filter(({ i, j }) => land.passable(i, j))
    .map(({ i, j }) => ({ i, j, gate: false }));
  const key = (i: number, j: number) => j * land.size + i;
  const held = new Map(posts.map((post) => [key(post.i, post.j), post]));
  const gateNear = (post: Post, reach: number) => posts.some((other) => other.gate && other !== post && Math.max(Math.abs(other.i - post.i), Math.abs(other.j - post.j)) <= reach);
  for (const post of posts) {
    const axis = post.i === centre.i || post.j === centre.j;
    if ((axis || land.paved(post.i, post.j)) && !gateNear(post, 2)) post.gate = true;
  }

  const start = NEXT.map(([di, dj]) => ({ i: centre.i + di, j: centre.j + dj })).find(({ i, j }) => land.passable(i, j));
  if (!start) return [];
  const flood = (shut: boolean) => {
    const wet = new Uint8Array(land.size * land.size);
    const queue = [key(start.i, start.j)];
    wet[queue[0]] = 1;
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head] % land.size;
      const j = Math.floor(queue[head] / land.size);
      for (const [di, dj] of NEXT) {
        const next = key(i + di, j + dj);
        if (i + di < 0 || j + dj < 0 || i + di >= land.size || j + dj >= land.size || wet[next] || !land.passable(i + di, j + dj)) continue;
        const post = held.get(next);
        if (shut && post && !post.gate) continue;
        wet[next] = 1;
        queue.push(next);
      }
    }
    return wet;
  };
  const before = flood(false);
  for (let tries = 0; tries < posts.length; tries++) {
    const after = flood(true);
    const stranded = (i: number, j: number) => {
      const at = key(i, j);
      return i >= 0 && j >= 0 && i < land.size && j < land.size && before[at] && !after[at] && !held.has(at);
    };
    const opening = posts.find((post) => !post.gate && NEXT.some(([di, dj]) => after[key(post.i + di, post.j + dj)]) && NEXT.some(([di, dj]) => stranded(post.i + di, post.j + dj)))
      ?? posts.find((post) => !post.gate && NEXT.some(([di, dj]) => stranded(post.i + di, post.j + dj)));
    if (!opening) break;
    opening.gate = true;
  }
  return posts;
}

export function watchposts(posts: readonly Post[], centre: Spot, wanted: number, toward: number | null = null): number[] {
  const first = toward ?? Math.PI / wanted - Math.PI;
  const solid = posts.map((post, k) => ({ post, k })).filter(({ post }) => !post.gate);
  const picked: number[] = [];
  for (let n = 0; n < wanted; n++) {
    const turn = first + (n / wanted) * Math.PI * 2;
    let best = -1;
    let least = 0.5;
    for (const { post, k } of solid) {
      const away = astray(bearing(centre, post), turn);
      if (away < least && !picked.includes(k)) {
        least = away;
        best = k;
      }
    }
    if (best >= 0) picked.push(best);
  }
  return picked;
}
