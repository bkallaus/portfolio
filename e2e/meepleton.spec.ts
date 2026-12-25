import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, type Page } from '@playwright/test';

const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const threeSource = readFileSync(createRequire(import.meta.url).resolve('three/build/three.min.js'));

type Hooks = {
  world: {
    war: { readonly fighting: boolean; readonly campaigns: { stage: string }[] };
    works: { of: (clan: unknown) => { readonly progress: number } };
    frontier: { readonly outposts: { clan: unknown; b: { done: boolean } | null }[]; readonly carts: unknown[]; seize: (post: unknown, by: unknown) => void };
    saga: { readonly watching: string | null };
  };
  realm: { stock: { food: number; wood: number; stone: number }; scene: { children: unknown[] }; slay: (who: unknown, cause: string) => boolean; readonly selected: unknown; readonly N: number; readonly az: number; readonly camHalf: number; readonly focus: { x: number; z: number } };
  step: (sec: number) => void;
  clans: { name: string; fallen: boolean }[];
  meeples: { id: number; clan: unknown; name: string; co: Generator | null; doing: string; x: number; z: number; elder?: boolean }[];
  buildings: { done: boolean; tileRoof?: boolean; type: string; clan: unknown; outpost?: boolean }[];
  ground: Uint8Array;
  renderer: { getContext: () => WebGLRenderingContext };
  select: (o: unknown) => void;
  dayT: () => number;
  readonly day: number;
  logLines: string[];
};

declare global {
  interface Window {
    __MEEPLE_FAST?: number;
    __MEEPLE_DRAW_EVERY?: number;
    __mt: Hooks;
  }
}

async function serveThree(page: Page, body: Buffer | string = threeSource) {
  await page.route(THREE_CDN, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body,
    }),
  );
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

async function open(page: Page, query = '?seed=4242') {
  await page.addInitScript(() => {
    window.__MEEPLE_FAST = 1;
    window.__MEEPLE_DRAW_EVERY = 120;
  });
  await serveThree(page);
  await page.goto(`/meepleton/${query}`);
  await page.waitForFunction(() => !!window.__mt?.world);
}

const tempo = (page: Page) => page.getByRole('group', { name: 'Time' });
const fallback = (page: Page) => page.locator('#fallback');

test.describe('meepleton boots', () => {
  test('founds two clans of four meeples', async ({ page }) => {
    const errors = collectErrors(page);
    await open(page);

    await expect(tempo(page)).toBeVisible();
    await expect(page.locator('#clock')).toHaveText('Spring, day 1');
    expect(await page.evaluate(() => window.__mt.logLines.join(' '))).toContain('have come through the gate');
    expect(await page.evaluate(() => window.__mt.clans.map((clan) => window.__mt.meeples.filter((m) => m.clan === clan).length))).toEqual([4, 4]);
    await expect(fallback(page)).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('loads three.js with a pinned integrity hash', async ({ page }) => {
    await open(page);
    const script = page.locator(`script[src="${THREE_CDN}"]`);
    await expect(script).toHaveAttribute('integrity', /^sha512-/);
    await expect(script).toHaveAttribute('crossorigin', 'anonymous');
  });
});

test.describe('meepleton fallbacks', () => {
  test('explains itself when three.js cannot be downloaded', async ({ page }) => {
    await page.route(THREE_CDN, (route) => route.abort());
    await page.goto('/meepleton/');

    await expect(fallback(page)).toBeVisible();
    await expect(page.locator('#fallbackWhy')).toContainText('could not be downloaded');
    await expect(tempo(page)).toBeHidden();
  });

  test('refuses a tampered copy of three.js', async ({ page }) => {
    await serveThree(page, `${threeSource.toString()}\nwindow.__tampered = true;`);
    await page.goto('/meepleton/');

    await expect(fallback(page)).toBeVisible();
    expect(await page.evaluate(() => 'THREE' in window)).toBe(false);
  });

  test('explains itself when WebGL is switched off', async ({ page }) => {
    await page.addInitScript(() => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        if (kind.includes('webgl')) return null;
        return Reflect.apply(real, this, [kind, ...rest]);
      } as typeof real;
    });
    await serveThree(page);
    await page.goto('/meepleton/');

    await expect(fallback(page)).toBeVisible();
    await expect(page.locator('#fallbackWhy')).toContainText('WebGL');
    await expect(tempo(page)).toBeHidden();
  });

  test('falls back instead of throwing when the WebGL renderer cannot start', async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        if (kind.includes('webgl') && this.id === 'view') return null;
        return Reflect.apply(real, this, [kind, ...rest]);
      } as typeof real;
    });
    await serveThree(page);
    await page.goto('/meepleton/');

    await expect(fallback(page)).toBeVisible();
    await expect(page.locator('#fallbackWhy')).toContainText('could not start');
    expect(errors.filter((e) => !e.startsWith('THREE.'))).toEqual([]);
  });
});

test.describe('meepleton seeds', () => {
  test('the same seed grows the same island', async ({ page }) => {
    const terrain = async () => {
      await open(page, '?seed=777');
      return page.evaluate(() => Array.from(window.__mt.ground).join(''));
    };
    const first = await terrain();
    const second = await terrain();
    expect(second).toBe(first);
  });

  test('a word seed always grows the same island', async ({ page }) => {
    const terrain = async () => {
      await open(page, '?seed=meeple');
      return page.evaluate(() => Array.from(window.__mt.ground).join(''));
    };
    expect(await terrain()).toBe(await terrain());
  });
});

test.describe('meepleton controls', () => {
  test.beforeEach(async ({ page }) => {
    await open(page);
  });

  test('the only controls are time, map size, camera and sound', async ({ page }) => {
    await expect(page.getByRole('button')).toHaveCount(6);
    await expect(page.getByRole('link')).toHaveCount(0);
  });

  test('Space and the number keys drive time as well', async ({ page }) => {
    const speed = page.locator('#speed');
    await page.keyboard.press('3');
    await expect(speed).toHaveText('4x');
    await page.keyboard.press('Space');
    await expect(speed).toHaveText('Paused');
    await page.keyboard.press('Space');
    await expect(speed).toHaveText('4x');
  });

  test('the chosen speed survives a reload', async ({ page }) => {
    await page.keyboard.press('2');
    await page.reload();
    await page.waitForFunction(() => !!window.__mt?.world);
    await expect(page.locator('#speed')).toHaveText('2x');
  });

  test('browser shortcuts with a modifier are left to the browser', async ({ page }) => {
    const stolen = await page.evaluate(() =>
      ['a', 's', 'd', 'w', 'q', 'e', '=', '-', '1', ',', '.'].filter((key) => {
        const ev = new KeyboardEvent('keydown', { key, ctrlKey: true, cancelable: true, bubbles: true });
        return !document.body.dispatchEvent(ev);
      }),
    );
    expect(stolen).toEqual([]);
    await expect(page.locator('#speed')).toHaveText('1x');
  });
});

test.describe('meepleton matches', () => {
  test('clans raise their great works and go to war without being told', async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await open(page);
    const match = await page.evaluate(() => {
      const { world, clans } = window.__mt;
      let fought = false;
      let progress = 0;
      for (let k = 0; k < 14 * 40; k++) {
        window.__mt.step(4);
        fought ||= world.war.fighting;
        progress = Math.max(progress, ...clans.map((clan) => world.works.of(clan).progress));
      }
      return { fought, progress, low: Math.min(...Object.values(window.__mt.realm.stock)) };
    });
    expect(match.fought).toBe(true);
    expect(match.progress).toBeGreaterThan(0.2);
    expect(match.low).toBeGreaterThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('towns arm themselves, settle the frontier and fight in the open', async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await open(page, '?seed=6&size=medium');
    const seen = await page.evaluate(() => {
      const { world, buildings } = window.__mt;
      const yards = new Set<string>();
      let held = 0;
      let carts = 0;
      let battles = 0;
      for (let k = 0; k < 14 * 40; k++) {
        window.__mt.step(4);
        for (const b of buildings) if (b.done && !b.outpost) yards.add(b.type);
        held = Math.max(held, world.frontier.outposts.filter((post) => post.b?.done).length);
        carts = Math.max(carts, world.frontier.carts.length);
        if (world.war.campaigns.some((company) => company.stage === 'battle')) battles++;
      }
      return { yards: ['barracks', 'smithy', 'range', 'granary', 'infirmary'].filter((type) => yards.has(type)).length, held, carts, battles };
    });
    expect(seen.yards).toBeGreaterThanOrEqual(3);
    expect(seen.held).toBeGreaterThan(0);
    expect(seen.carts).toBeGreaterThan(0);
    expect(seen.battles).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });

  test('a captured outpost changes sides, building and all', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = collectErrors(page);
    await open(page, '?seed=6&size=medium');
    const taken = await page.evaluate(() => {
      const { world, clans } = window.__mt;
      const settled = () => world.frontier.outposts.find((post) => post.clan && post.b?.done);
      for (let k = 0; k < 500 && !settled(); k++) window.__mt.step(4);
      const post = settled();
      const by = clans.find((clan) => clan !== post?.clan && !clan.fallen);
      world.frontier.seize(post, by);
      window.__mt.step(10);
      return { post: post?.clan === by, building: (post?.b as { clan: unknown } | null)?.clan === by };
    });
    expect(taken).toEqual({ post: true, building: true });
    expect(errors).toEqual([]);
  });

  test('a clan can be wiped out and the world goes on', async ({ page }) => {
    const errors = collectErrors(page);
    await open(page, '?seed=4242&size=medium');
    const fallen = await page.evaluate(() => {
      const { realm, clans, meeples } = window.__mt;
      window.__mt.step(200);
      for (const m of meeples.filter((person) => person.clan === clans[0])) realm.slay(m, 'blade');
      window.__mt.step(60);
      return clans.map((clan) => clan.fallen);
    });
    expect(fallen).toEqual([true, false, false]);
    expect(errors).toEqual([]);
  });

  test('no story text ever appears on screen', async ({ page }) => {
    await open(page);
    await page.mouse.click(640, 300);
    await page.evaluate(() => window.__mt.step(400));
    await expect(page.locator('#toast')).toHaveText('');
    await expect(page.locator('.souls-bubble.on')).toHaveCount(0);
  });
});

test.describe('meepleton under stress', () => {
  test('grows through a full year without an error', async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await open(page);

    for (let day = 0; day < 12; day++) await page.evaluate(() => window.__mt.step(160));

    const town = await page.evaluate(() => ({
      day: window.__mt.day,
      meeples: window.__mt.meeples.length,
      built: window.__mt.buildings.filter((b) => b.done).length,
    }));
    expect(town.day).toBeGreaterThanOrEqual(12);
    expect(town.meeples).toBeGreaterThan(4);
    expect(town.built).toBeGreaterThan(2);
    expect(errors).toEqual([]);
  });

  test('a match ends and a new age begins on a fresh island of the same size', async ({ page }) => {
    test.setTimeout(240_000);
    const errors = collectErrors(page);
    await open(page, '?seed=4242&size=small');
    const newIsland = page.waitForURL((url) => url.searchParams.get('seed') !== '4242', { timeout: 200_000 });
    const play = page
      .evaluate(() => {
        for (let k = 0; k < 60 * 8; k++) setTimeout(() => window.__mt.step(20), 0);
      })
      .catch(() => undefined);
    await newIsland;
    await play;
    expect(new URL(page.url()).searchParams.get('size')).toBe('small');
    await page.waitForFunction(() => !!window.__mt?.world);
    expect(await page.evaluate(() => window.__mt.clans.every((clan) => !clan.fallen))).toBe(true);
    expect(errors).toEqual([]);
  });

  test('one broken routine does not stall the rest of the town', async ({ page }) => {
    const errors = collectErrors(page);
    await open(page);

    const after = await page.evaluate(() => {
      const [broken, ...rest] = window.__mt.meeples;
      broken.co = (function* () {
        yield;
        throw new Error('routine exploded');
      })();
      broken.co.next();
      const where = () => rest.map((m) => `${m.x.toFixed(2)},${m.z.toFixed(2)}`).join('|');
      const before = { t: window.__mt.dayT(), where: where() };
      window.__mt.step(30);
      window.__mt.step(0.05);
      return {
        recovered: broken.co !== null,
        clockRan: window.__mt.dayT() > before.t,
        othersMoved: where() !== before.where,
      };
    });

    expect(after.recovered).toBe(true);
    expect(after.clockRan).toBe(true);
    expect(after.othersMoved).toBe(true);
    expect(errors.filter((e) => e.includes('routine exploded'))).toHaveLength(1);
  });

  test('survives the GPU taking the canvas away and giving it back', async ({ page }) => {
    const errors = collectErrors(page);
    await open(page);

    await page.evaluate(() => {
      const ext = window.__mt.renderer.getContext().getExtension('WEBGL_lose_context');
      Object.assign(window, { __lose: ext });
      ext?.loseContext();
    });
    await expect(page.locator('#toast')).toContainText('Graphics paused');
    await page.evaluate(() => window.__mt.step(5));

    await page.evaluate(() => {
      (window as unknown as { __lose: WEBGL_lose_context }).__lose.restoreContext();
    });
    await expect(page.locator('#toast')).toContainText('Graphics back');
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });
});
