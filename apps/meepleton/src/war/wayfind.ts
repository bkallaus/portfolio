export type Tile = [number, number];
export type Toll = (i: number, j: number) => number;

const STEPS: readonly (readonly [number, number])[] = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const CHEAPEST = 0.7;
const SQUEEZE = 3.5;

export type Wayfinder = (si: number, sj: number, ti: number, tj: number, toll: Toll) => Tile[] | null;

export function createWayfinder(size: number): Wayfinder {
  const spent = new Float32Array(size * size);
  const seen = new Uint32Array(size * size);
  const shut = new Uint32Array(size * size);
  const from = new Int32Array(size * size);
  const heap: number[] = [];
  const keys: number[] = [];
  let stamp = 0;

  const swap = (a: number, b: number) => {
    const tile = heap[a];
    const key = keys[a];
    heap[a] = heap[b];
    keys[a] = keys[b];
    heap[b] = tile;
    keys[b] = key;
  };
  const push = (tile: number, key: number) => {
    let at = heap.push(tile) - 1;
    keys.push(key);
    while (at > 0) {
      const up = (at - 1) >> 1;
      if (keys[up] <= keys[at]) break;
      swap(up, at);
      at = up;
    }
  };
  const pop = () => {
    const last = heap.length - 1;
    swap(0, last);
    const tile = heap.pop();
    keys.pop();
    for (let at = 0; ; ) {
      const left = at * 2 + 1;
      let least = at;
      if (left < last && keys[left] < keys[least]) least = left;
      if (left + 1 < last && keys[left + 1] < keys[least]) least = left + 1;
      if (least === at) return tile;
      swap(at, least);
      at = least;
    }
  };

  return (si, sj, ti, tj, toll) => {
    const inside = (i: number, j: number) => i >= 0 && j >= 0 && i < size && j < size;
    if (!inside(si, sj) || !inside(ti, tj) || toll(ti, tj) === Infinity) return null;
    stamp++;
    heap.length = keys.length = 0;
    const guess = (i: number, j: number) => {
      const dx = Math.abs(i - ti);
      const dz = Math.abs(j - tj);
      return CHEAPEST * (dx + dz - 0.586 * Math.min(dx, dz));
    };
    const start = sj * size + si;
    const goal = tj * size + ti;
    spent[start] = 0;
    seen[start] = stamp;
    from[start] = -1;
    push(start, guess(si, sj));
    while (heap.length) {
      const here = pop();
      if (shut[here] === stamp) continue;
      shut[here] = stamp;
      if (here === goal) {
        const path: Tile[] = [];
        for (let at = here; at !== -1; at = from[at]) path.push([at % size, Math.floor(at / size)]);
        return path.reverse();
      }
      const i = here % size;
      const j = Math.floor(here / size);
      for (let k = 0; k < 8; k++) {
        const [di, dj] = STEPS[k];
        const ni = i + di;
        const nj = j + dj;
        if (!inside(ni, nj)) continue;
        const next = nj * size + ni;
        if (shut[next] === stamp) continue;
        const cost = toll(ni, nj);
        if (cost === Infinity) continue;
        if (k > 3 && (cost > SQUEEZE || toll(i + di, j) > SQUEEZE || toll(i, j + dj) > SQUEEZE)) continue;
        const total = spent[here] + cost * (k > 3 ? Math.SQRT2 : 1);
        if (seen[next] === stamp && total >= spent[next]) continue;
        seen[next] = stamp;
        spent[next] = total;
        from[next] = here;
        push(next, total + guess(ni, nj));
      }
    }
    return null;
  };
}
