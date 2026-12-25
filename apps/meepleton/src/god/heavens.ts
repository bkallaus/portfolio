import type { Realm } from '../realm.ts';

const WIDTH = 64;
const HEIGHT = 44;
const SHADES = ['#f6d9c0', '#e0aeb0', '#a878a8', '#6b4f92', '#443a78'];
const RING = ['#ffe9b8', '#d9b48a', '#a98ab0'];

const pebble = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export function paintBrokenWorld(ctx: CanvasRenderingContext2D) {
  const cx = 30;
  const cy = 22;
  const radius = 13;
  const tilt = -0.34;
  const ringAt = (x: number, y: number) => {
    const dx = x - cx;
    const dy = y - cy;
    const along = dx * Math.cos(tilt) + dy * Math.sin(tilt);
    const across = -dx * Math.sin(tilt) + dy * Math.cos(tilt);
    return { reach: Math.hypot(along / 29, across / 6.5), front: across > 0 };
  };
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const away = Math.hypot(x - cx, y - cy);
      const crack = x - cx > 3.5 + Math.sin(y * 0.9) * 2.2 && y - cy < 1 + Math.cos(x * 0.8) * 2;
      const band = ringAt(x, y);
      const inRing = band.reach > 0.68 && band.reach < 1 && !(band.reach > 0.8 && band.reach < 0.85);
      if (away < radius && !crack) {
        const light = (x - cx) * 0.72 + (y - cy) * 0.62 + (pebble(x, y) - 0.5) * 3;
        ctx.fillStyle = SHADES[Math.max(0, Math.min(4, Math.floor((light + radius) / (radius * 0.42))))];
        ctx.fillRect(x, y, 1, 1);
      }
      if (inRing && (band.front || away >= radius || crack)) {
        ctx.fillStyle = RING[Math.floor(pebble(x, y) * 3)];
        if (pebble(y, x) > 0.22) ctx.fillRect(x, y, 1, 1);
      }
    }
  for (const [x, y, w, h, shade] of [[40, 9, 4, 3, 0], [45, 6, 3, 2, 1], [41, 14, 2, 2, 2], [49, 10, 2, 2, 1], [52, 4, 1, 1, 0], [47, 13, 1, 1, 2], [37, 5, 2, 1, 0]] as const) {
    ctx.fillStyle = SHADES[shade];
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = SHADES[shade + 2];
    ctx.fillRect(x + w - 1, y + h - 1, 1, 1);
  }
}

export function hangBrokenWorld(realm: Realm) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.id = 'brokenWorld';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (ctx) paintBrokenWorld(ctx);
  document.getElementById('stars')?.after(canvas);
  let shown = '';
  return () => {
    const strength = ((0.62 + realm.nightF * 0.33) * (1 - realm.weather.wet * 0.85)).toFixed(2);
    if (strength === shown) return;
    shown = strength;
    canvas.style.opacity = strength;
  };
}
