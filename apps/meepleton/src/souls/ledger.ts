export const THOUGHT_LIMIT = 80;
export const REACTION_LIMIT = 90;
const TOWN_MEMORY = 90;

export type Tokens = Record<string, string | undefined>;

export function fillLine(line: string, tokens: Tokens, limit = THOUGHT_LIMIT): string | null {
  let missing = false;
  const filled = line.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = tokens[key];
    if (!value) missing = true;
    return value ?? '';
  });
  if (missing || filled.length > limit) return null;
  return filled[0].toUpperCase() + filled.slice(1);
}

export type Ledger = {
  fresh(pool: readonly string[], tokens: Tokens, last: string, limit?: number): string | null;
  stalest(pool: readonly string[], tokens: Tokens, last: string, limit?: number): string | null;
  record(line: string): void;
};

export function createLedger(pick: <T>(list: readonly T[]) => T): Ledger {
  const spokenAt = new Map<string, number>();
  let count = 0;
  const speakable = (pool: readonly string[], tokens: Tokens, last: string, limit: number) =>
    pool.map(line => fillLine(line, tokens, limit)).filter((line): line is string => line !== null && line !== last);
  const recent = (line: string) => count - (spokenAt.get(line) ?? -TOWN_MEMORY) < TOWN_MEMORY;
  return {
    fresh(pool, tokens, last, limit = THOUGHT_LIMIT) {
      const lines = speakable(pool, tokens, last, limit).filter(line => !recent(line));
      return lines.length ? pick(lines) : null;
    },
    stalest(pool, tokens, last, limit = THOUGHT_LIMIT) {
      const lines = speakable(pool, tokens, last, limit);
      return lines.length ? lines.reduce((a, b) => ((spokenAt.get(b) ?? -1) < (spokenAt.get(a) ?? -1) ? b : a)) : null;
    },
    record(line) {
      spokenAt.set(line, ++count);
    },
  };
}
