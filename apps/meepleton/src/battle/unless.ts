export function* unless(over: () => boolean, inner: Generator<undefined, unknown, number>): Generator<undefined, boolean, number> {
  let finished = false;
  try {
    let step = inner.next(0);
    while (!step.done) {
      const dt = yield;
      if (over()) return false;
      step = inner.next(dt);
    }
    finished = true;
    return true;
  } finally {
    if (!finished) inner.return(undefined);
  }
}
