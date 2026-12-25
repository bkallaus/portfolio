import { describe, expect, it } from 'vitest';
import { unless } from './unless.ts';

function* counting(seen: number[], log: string[]): Generator<undefined, void, number> {
  try {
    for (let k = 0; k < 3; k++) seen.push(yield);
  } finally {
    log.push('tidied');
  }
}

describe('unless', () => {
  it('hands every step through and reports completion', () => {
    const seen: number[] = [], log: string[] = [];
    const routine = unless(() => false, counting(seen, log));
    routine.next(0);
    routine.next(1);
    routine.next(2);
    expect(routine.next(3)).toEqual({ done: true, value: true });
    expect(seen).toEqual([1, 2, 3]);
    expect(log).toEqual(['tidied']);
  });

  it('stops early, letting the inner routine tidy up', () => {
    const seen: number[] = [], log: string[] = [];
    let over = false;
    const routine = unless(() => over, counting(seen, log));
    routine.next(0);
    routine.next(1);
    over = true;
    expect(routine.next(2)).toEqual({ done: true, value: false });
    expect(log).toEqual(['tidied']);
  });

  it('tidies the inner routine when it is itself cut short', () => {
    const log: string[] = [];
    const routine = unless(() => false, counting([], log));
    routine.next(0);
    routine.return(false);
    expect(log).toEqual(['tidied']);
  });
});
