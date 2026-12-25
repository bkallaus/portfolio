import type { MiracleKind } from '../contracts.ts';
import type { Realm } from '../realm.ts';
import { FAITH_MAX, POWERS } from './faith.ts';

const TONES: Record<string, string> = { S: '#f48ab5', H: '#2f9fb8' };
const ICONS: Record<string, string[]> = {
  storm: ['..gggg..', '.gggggg.', 'gggggggg', '..YYY...', '.YYY....', '..YYYY..', '...YY...', '...Y....'],
  bloom: ['...SS...', '.SSSSSS.', '.SSYYSS.', 'SSYYYYSS', 'SSYYYYSS', '.SSYYSS.', '.SSSSSS.', '...SS...'],
  meteor: ['......YY', '....YYO.', '...YYO..', '.RRRO...', 'RRYRR...', 'RYYYR...', 'RRYRR...', '.RRR....'],
  champions: ['......gg', '.....ggg', '....ggg.', 'Y..ggg..', 'YYggg...', '.YYg....', '.WYY....', 'W..YY...'],
  titan: ['..LLLL..', '.GGGGGG.', 'GGGGGGGG', 'GTTGGTTG', 'GGGGGGGG', 'GgGGGGgG', 'GGggggGG', '.GGGGGG.'],
  dragon: ['Y..Y....', '.Y..Y...', '.HHHHH..', 'RHHKHHHH', 'RHHHHHHH', 'RHHHH...', '.HHHwww.', '..HHHHH.'],
};

export type TrayView = {
  faith: number;
  say: string;
  prayer: boolean;
  armed: MiracleKind | null;
  wanted: MiracleKind | null;
  sound: boolean;
};

export type TrayActions = { choose(kind: MiracleKind): void; visitPrayer(): void; toggleSound(): void };

export type Tray = { show(view: TrayView): void };

export function createTray(realm: Realm, actions: TrayActions): Tray {
  for (const [key, color] of Object.entries(TONES)) realm.addTone(key, color);
  for (const [name, rows] of Object.entries(ICONS)) realm.addIcon(name, rows);

  const board = document.createElement('div');
  board.className = 'board';
  board.id = 'altarTray';
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Divine powers');

  const top = document.createElement('div');
  top.id = 'trayTop';
  const say = document.createElement('button');
  say.type = 'button';
  say.id = 'traySay';
  say.addEventListener('click', () => actions.visitPrayer());
  const sound = document.createElement('button');
  sound.type = 'button';
  sound.className = 'toggle';
  sound.textContent = 'Sound';
  sound.title = 'Music and sound (U)';
  sound.addEventListener('click', () => actions.toggleSound());
  top.append(say, sound);

  const meter = document.createElement('div');
  meter.id = 'faith';
  meter.setAttribute('role', 'img');
  const beads = Array.from({ length: FAITH_MAX }, () => meter.appendChild(document.createElement('i')));

  const row = document.createElement('div');
  row.id = 'powers';
  const buttons = POWERS.map((power) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'power';
    button.title = `${power.tells} (${power.key.toUpperCase()})`;
    const label = document.createElement('span');
    label.textContent = power.label;
    button.append(realm.iconCanvas(power.icon), label);
    button.addEventListener('click', () => actions.choose(power.kind));
    row.append(button);
    return { power, button };
  });

  board.append(top, meter, row);
  document.getElementById('toast')?.before(board);

  let shown = '';
  return {
    show(view) {
      const next = JSON.stringify(view);
      if (next === shown) return;
      shown = next;
      if (say.innerHTML !== view.say) say.innerHTML = view.say;
      say.classList.toggle('prayer', view.prayer);
      say.disabled = !view.prayer;
      sound.setAttribute('aria-pressed', String(view.sound));
      const cost = POWERS.find((power) => power.kind === (view.armed ?? view.wanted))?.cost ?? 0;
      meter.setAttribute('aria-label', `Faith ${view.faith} of ${FAITH_MAX}`);
      beads.forEach((bead, k) => {
        bead.className = k < view.faith ? 'held' : k < cost ? 'owed' : '';
      });
      for (const { power, button } of buttons) {
        const poor = power.cost > view.faith;
        button.classList.toggle('poor', poor);
        button.classList.toggle('wanted', view.wanted === power.kind && !poor && view.armed !== power.kind);
        button.setAttribute('aria-pressed', String(view.armed === power.kind));
        button.setAttribute('aria-label', `${power.label}, ${power.cost} faith. ${power.tells}.${poor ? ' Not enough faith yet.' : ''}`);
      }
    },
  };
}
