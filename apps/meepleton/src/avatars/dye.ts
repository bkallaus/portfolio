export type Rgb = [number, number, number];

export function rgbOf(hex: string): Rgb {
  const packed = Number.parseInt(hex.slice(1), 16);
  return [packed >> 16, (packed >> 8) & 255, packed & 255];
}

const hexOf = (rgb: Rgb): string =>
  `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;

export function mix(from: string, to: string, share: number): string {
  const a = rgbOf(from);
  const b = rgbOf(to);
  return hexOf([a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share]);
}

export function shade(hex: string, by: number): string {
  const [r, g, b] = rgbOf(hex);
  return hexOf([r * by, g * by, b * by]);
}

export function lightness(hex: string): number {
  const [r, g, b] = rgbOf(hex);
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
}

export function vividness(hex: string): number {
  const rgb = rgbOf(hex);
  const most = Math.max(...rgb);
  return most ? (most - Math.min(...rgb)) / most : 0;
}

export function contrast(a: string, b: string): number {
  const p = rgbOf(a);
  const q = rgbOf(b);
  return Math.hypot((p[0] - q[0]) * 0.55, (p[1] - q[1]) * 0.77, (p[2] - q[2]) * 0.33) / 255;
}
