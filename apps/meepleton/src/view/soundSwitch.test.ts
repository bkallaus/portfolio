import { connectSound } from './soundSwitch.ts';

function wire(saved: string | null = null) {
  document.body.innerHTML = '<button id="sound" type="button"></button><p id="world"></p>';
  const audio = {
    on: false,
    toggle(force?: boolean) {
      audio.on = force ?? !audio.on;
      return audio.on;
    },
  };
  let frame = () => {};
  const prefs = new Map<string, string>(saved === null ? [] : [['sound', saved]]);
  const realm = {
    speed: 1,
    plainKey: () => true,
    loadPref: (key: string) => prefs.get(key) ?? null,
    savePref: (key: string, value: string | number) => {
      prefs.set(key, String(value));
    },
    on: (_kind: string, fn: () => void) => {
      frame = fn;
    },
  };
  connectSound(realm as unknown as Parameters<typeof connectSound>[0], audio);
  const press = (target: HTMLElement) => {
    target.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    target.click();
    frame();
  };
  const find = (id: string) => document.getElementById(id) as HTMLElement;
  return { audio, realm, prefs, press, tick: () => frame(), button: find('sound'), world: find('world') };
}

const pressed = (button: Element) => button.getAttribute('aria-pressed');

describe('the sound switch', () => {
  it('stays silent until the page is touched, then plays', () => {
    const { audio, button, press, tick, world } = wire();
    tick();
    expect(audio.on).toBe(false);
    expect(pressed(button)).toBe('false');
    press(world);
    expect(audio.on).toBe(true);
    expect(pressed(button)).toBe('true');
  });

  it('turns sound on when it is the first thing pressed, and off again', () => {
    const { audio, button, press, prefs } = wire();
    press(button);
    expect(audio.on).toBe(true);
    press(button);
    expect(audio.on).toBe(false);
    expect(pressed(button)).toBe('false');
    expect(prefs.get('sound')).toBe('0');
  });

  it('remembers that someone wanted silence', () => {
    const { audio, press, world } = wire('0');
    press(world);
    expect(audio.on).toBe(false);
  });

  it('falls silent while time is paused and keeps the switch on', () => {
    const { audio, realm, button, press, tick, world } = wire();
    press(world);
    realm.speed = 0;
    tick();
    expect(audio.on).toBe(false);
    expect(pressed(button)).toBe('true');
    realm.speed = 1;
    tick();
    expect(audio.on).toBe(true);
  });
});
