import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, type Page } from '@playwright/test';

const THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const threeSource = readFileSync(createRequire(import.meta.url).resolve('three/build/three.min.js'));

type Hooks = {
  world: {
    war: { readonly fighting: boolean };
    works: { of: (clan: unknown) => { readonly progress: number } };
    saga: { readonly watching: string | null };
  };
  realm: { stock: { food: number; wood: number; stone: number }; scene: { children: unknown[] }; slay: (who: unknown, cause: string) => boolean; readonly selected: unknown; readonly N: number; readonly az: number; readonly camHalf: number; readonly focus: { x: number; z: number } };
  step: (sec: number) => void;
  clans: { name: string; fallen: boolean }[];
  meeples: { id: number; clan: unknown; name: string; co: Generator | null; doing: string; x: number; z: number; elder?: boolean }[];
  buildings: { done: boolean; tileRoof?: boolean }[];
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

  test('time slows to a stop and speeds up to eight times', async ({ page }) => {
    const slower = page.getByRole('button', { name: 'Slow down' });
    const faster = page.getByRole('button', { name: 'Speed up' });
    const speed = page.locator('#speed');
    await expect(speed).toHaveText('1x');
    await slower.click();
    await expect(speed).toHaveText('Paused');
    await expect(slower).toBeDisabled();
    const stopped = await page.evaluate(() => window.__mt.dayT());
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__mt.dayT())).toBe(stopped);
    for (const pace of ['1x', '2x', '4x', '8x']) {
      await faster.click();
      await expect(speed).toHaveText(pace);
    }
    await expect(faster).toBeDisabled();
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

  test('switching the camera off holds the view still, even after a reload', async ({ page }) => {
    const camera = page.getByRole('button', { name: 'Automatic camera' });
    await expect(camera).toHaveAttribute('aria-pressed', 'true');
    await camera.click();
    await expect(camera).toHaveAttribute('aria-pressed', 'false');
    const view = () =>
      page.evaluate(() => {
        const { az, camHalf, focus } = window.__mt.realm;
        return [az, camHalf, focus.x, focus.z];
      });
    await page.waitForTimeout(2000);
    const before = await view();
    await page.evaluate(() => window.__mt.step(60));
    const after = await view();
    after.forEach((value, k) => {
      expect(value).toBeCloseTo(before[k], 1);
    });
    await page.reload();
    await page.waitForFunction(() => !!window.__mt?.world);
    await expect(camera).toHaveAttribute('aria-pressed', 'false');
  });

  test('the sound switch turns sound on and off and remembers it', async ({ page }) => {
    const errors = collectErrors(page);
    const sound = page.getByRole('button', { name: 'Sound' });
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await page.waitForFunction(() => !!window.__mt?.world);
    await page.mouse.click(640, 300);
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    expect(errors).toEqual([]);
  });

  test('a larger map keeps the island number and grows the world', async ({ page }) => {
    const errors = collectErrors(page);
    expect(await page.evaluate(() => window.__mt.realm.N)).toBe(40);
    const larger = page.getByRole('button', { name: 'Larger map' });
    await larger.click();
    await larger.click();
    await expect(page.locator('#size')).toHaveText('Large');
    await expect(larger).toBeDisabled();
    await expect(page).toHaveURL(/seed=4242&size=large/);
    await page.waitForFunction(() => !!window.__mt?.world);
    expect(await page.evaluate(() => window.__mt.realm.N)).toBe(72);
    await page.evaluate(() => window.__mt.step(120));
    expect(await page.evaluate(() => window.__mt.meeples.length)).toBeGreaterThanOrEqual(4);
    expect(errors).toEqual([]);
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

  test('a small window describes the meeple you clicked and Escape closes it', async ({ page }) => {
    const name = await page.evaluate(() => {
      const m = window.__mt.meeples[0];
      window.__mt.select(m);
      return m.name;
    });
    const look = page.getByRole('region', { name: 'What you clicked' });
    await expect(look).toContainText(name);
    await expect(look).toContainText(/(Builder|Woodcutter|Miner|Farmer) of \w+/);
    await page.keyboard.press('Escape');
    await expect(look).toBeHidden();
    expect(await page.evaluate(() => window.__mt.realm.selected)).toBeNull();
    await page.evaluate(() => window.__mt.select(window.__mt.buildings[0]));
    await expect(look).toContainText('Home to');
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(look).toBeHidden();
  });

  test('every control fits under a thumb on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const name of ['Slow down', 'Speed up', 'Smaller map', 'Larger map', 'Automatic camera', 'Sound']) {
      const box = await page.getByRole('button', { name }).boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test.describe('meepleton matches', () => {
  test('the opening is only the title and leaves when someone touches the world', async ({ page }) => {
    await open(page);
    const opening = page.locator('#opening');
    await expect(opening).toHaveText('Meepleton');
    await page.mouse.click(640, 300);
    await expect(opening).toHaveCount(0);
  });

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
