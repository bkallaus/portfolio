export type Site = { i: number; j: number };

export type Land = {
  size: number;
  buildable(i: number, j: number): boolean;
  connected(a: Site, b: Site): boolean;
};

const CLEARING = 5;
const MARGIN = 9;

function openness(land: Land, i: number, j: number): number {
  let open = 0;
  let all = 0;
  for (let b = -CLEARING; b <= CLEARING; b++)
    for (let a = -CLEARING; a <= CLEARING; a++) {
      if (Math.hypot(a, b) > CLEARING) continue;
      all++;
      if (land.buildable(i + a, j + b)) open++;
    }
  return open / all;
}

export function chooseHomelands(land: Land, clans: number, rnd: () => number): Site[] {
  const candidates: (Site & { open: number })[] = [];
  for (let j = MARGIN; j < land.size - MARGIN; j += 2)
    for (let i = MARGIN; i < land.size - MARGIN; i += 2) {
      const open = openness(land, i, j);
      if (open > 0.7) candidates.push({ i, j, open });
    }
  if (!candidates.length) return [];

  const apart = (a: Site, b: Site) => Math.hypot(a.i - b.i, a.j - b.j);
  let best: Site[] = [];
  let bestScore = -1;
  for (let attempt = 0; attempt < 24; attempt++) {
    const picked = [candidates[Math.floor(rnd() * candidates.length)]];
    while (picked.length < clans) {
      let next: (Site & { open: number }) | null = null;
      let score = 0;
      for (const candidate of candidates) {
        if (picked.includes(candidate) || !land.connected(picked[0], candidate)) continue;
        const value = Math.min(...picked.map((site) => apart(site, candidate))) * (0.6 + candidate.open * 0.4);
        if (value > score) {
          score = value;
          next = candidate;
        }
      }
      if (!next) break;
      picked.push(next);
    }
    const closest = Math.min(...picked.flatMap((a, k) => picked.slice(k + 1).map((b) => apart(a, b))), land.size);
    const score = picked.length * land.size * 2 + closest;
    if (score > bestScore) {
      bestScore = score;
      best = picked.map(({ i, j }) => ({ i, j }));
    }
  }
  return best;
}
