export type Skylight = { sun: [number, number, number]; gold: number; night: number; haze: number };

export const calmSky = (): Skylight => ({ sun: [0, 0, 1], gold: 0, night: 0, haze: 0 });

const near = (t: number, hour: number, width: number) => Math.max(0, 1 - Math.abs(t - hour) / width);

export function readSkylight(hour: number, night: number, wet: number, into: Skylight): Skylight {
  const arc = (hour - 0.25) * Math.PI * 2;
  const day = 1 - night;
  const x = -Math.cos(arc) * 0.95 * day - 0.72 * night;
  const y = (0.12 + 0.72 * Math.max(0, Math.sin(arc))) * day + 0.5 * night;
  const z = (0.34 + 0.36 * Math.max(0, Math.sin(arc))) * day + 0.3 * night;
  const reach = Math.hypot(x, y, z);
  into.sun[0] = x / reach;
  into.sun[1] = y / reach;
  into.sun[2] = z / reach;
  into.gold = Math.max(near(hour, 0.27, 0.07), near(hour, 0.75, 0.09)) * (1 - wet);
  into.night = night;
  into.haze = Math.min(1, day * (1 - into.gold * 0.55) + wet * 0.3);
  return into;
}
