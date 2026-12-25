import type * as Three from 'three';
import type { Meeple, Realm } from '../realm.ts';

const POOL_SIZE = 3;
const FARTHEST_ZOOM = 12;
const MARGIN = 8;
const TAIL_ROOM = 10;
const FRAME = 21;
const STYLE_ID = 'souls-style';

const CSS = `
:where(.board,#toast){z-index:2}
.souls-bubble{position:fixed;left:0;top:0;z-index:1;box-sizing:border-box;max-width:210px;width:max-content;padding:5px 8px 6px;pointer-events:none;background:#fff8e6;color:#1b1426;border:2px solid #1b1426;box-shadow:3px 3px 0 rgba(20,14,30,.55);font-family:var(--f-ui);font-size:10px;line-height:1.45;overflow-wrap:break-word;text-wrap:balance;opacity:0;visibility:hidden;transition:opacity .16s,visibility 0s .16s}
.souls-bubble.on{opacity:1;visibility:visible;transition:opacity .16s}
.souls-tail{position:absolute;left:0;bottom:-9px;width:12px;height:9px;margin-left:-6px}
.souls-tail::before,.souls-tail::after{content:"";position:absolute;left:0;top:0;border:solid transparent;border-bottom-width:0}
.souls-tail::before{border-width:9px 6px 0;border-top-color:#1b1426}
.souls-tail::after{left:3px;border-width:5px 3px 0;border-top-color:#fff8e6}
body.bare .souls-bubble,body.intro .souls-bubble{visibility:hidden}
@media (prefers-reduced-motion:reduce){.souls-bubble,.souls-bubble.on{transition:none}}
`;

type Bubble = { el: HTMLElement; words: HTMLElement; tail: HTMLElement; speaker: Meeple | null; left: number; width: number; height: number };
type Placed = { x: number; y: number; width: number; height: number };

export type Bubbles = {
  show(m: Meeple, text: string, seconds: number): void;
  speaking(m: Meeple): boolean;
  onScreen(m: Meeple, edge?: number): boolean;
  update(raw: number): void;
};

export function createBubbles(realm: Realm): Bubbles {
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.append(style);
  }
  const bubbles: Bubble[] = Array.from({ length: POOL_SIZE }, () => {
    const el = document.createElement('div');
    const words = document.createElement('span');
    const tail = document.createElement('i');
    el.className = 'souls-bubble';
    el.setAttribute('aria-hidden', 'true');
    tail.className = 'souls-tail';
    el.append(words, tail);
    document.body.append(el);
    return { el, words, tail, speaker: null, left: 0, width: 0, height: 0 };
  });
  const point: Three.Vector3 = new realm.THREE.Vector3();
  let rect = realm.canvas.getBoundingClientRect();
  addEventListener('resize', () => {
    rect = realm.canvas.getBoundingClientRect();
  });

  const project = (m: Meeple) => point.set(m.x, m.g.position.y + 0.42 + 0.4 * m.age, m.z).project(realm.camera);
  const onScreen = (m: Meeple, edge = 1) => {
    if (m.inside || !m.g.visible) return false;
    const { x, y } = project(m);
    return Math.abs(x) < edge && Math.abs(y) < edge;
  };
  const place = (bubble: Bubble, placed: Placed[]) => {
    const m = bubble.speaker;
    if (!m || realm.camHalf > FARTHEST_ZOOM || !onScreen(m)) {
      bubble.el.classList.remove('on');
      return;
    }
    const { width, height } = bubble;
    const anchorX = rect.left + ((point.x + 1) / 2) * rect.width;
    const anchorY = rect.top + ((1 - point.y) / 2) * rect.height;
    const x = Math.max(rect.left + MARGIN, Math.min(rect.right - MARGIN - width, anchorX - width / 2));
    let y = anchorY - height - TAIL_ROOM;
    for (const other of placed) if (x < other.x + other.width + 4 && x + width + 4 > other.x && y < other.y + other.height + 4 && y + height > other.y) y = other.y - height - 6;
    y = Math.max(rect.top + MARGIN, y);
    placed.push({ x, y, width, height });
    bubble.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    bubble.tail.style.transform = `translateX(${Math.round(Math.max(10, Math.min(width - 14, anchorX - x)))}px)`;
    bubble.el.classList.add('on');
  };
  const placeAll = () => {
    realm.camera.updateMatrixWorld();
    const placed: Placed[] = [];
    for (const bubble of bubbles) place(bubble, placed);
  };

  return {
    show(m, text, seconds) {
      const bubble = bubbles.find(b => b.speaker === m) ?? bubbles.find(b => !b.speaker) ?? bubbles.reduce((a, b) => (b.left < a.left ? b : a));
      bubble.speaker = m;
      bubble.left = seconds;
      bubble.words.textContent = text;
      bubble.el.style.width = '';
      const textWidth = bubble.words.getBoundingClientRect().width;
      if (textWidth) bubble.el.style.width = `${Math.ceil(textWidth) + FRAME}px`;
      bubble.width = bubble.el.offsetWidth;
      bubble.height = bubble.el.offsetHeight;
      placeAll();
    },
    speaking: m => bubbles.some(b => b.speaker === m),
    onScreen,
    update(raw) {
      for (const bubble of bubbles) {
        if (!bubble.speaker) continue;
        bubble.left -= raw;
        if (bubble.left <= 0 || bubble.speaker.inside) bubble.speaker = null;
      }
      placeAll();
    },
  };
}
