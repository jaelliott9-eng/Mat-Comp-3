import { normalizeHex } from './m3Color';

export const TONAL_STOPS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100] as const;
export type TonalStop = (typeof TONAL_STOPS)[number];

export interface TonalRamp {
  id: 'primary' | 'secondary' | 'tertiary' | 'neutral' | 'neutralVariant' | 'error';
  label: string;
  stops: { tone: TonalStop; hex: string; inkHex: string }[];
}

export interface HarmonicSeed {
  id: string;
  label: string;
  relation: string;
  hex: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex) ?? '#6750A4';
  const r = parseInt(norm.slice(1, 3), 16);
  const g = parseInt(norm.slice(3, 5), 16);
  const b = parseInt(norm.slice(5, 7), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const lig = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (hue < 60) [rn, gn, bn] = [c, x, 0];
  else if (hue < 120) [rn, gn, bn] = [x, c, 0];
  else if (hue < 180) [rn, gn, bn] = [0, c, x];
  else if (hue < 240) [rn, gn, bn] = [0, x, c];
  else if (hue < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];
  return rgbToHex((rn + m) * 255, (gn + m) * 255, (bn + m) * 255);
}

function makeRamp(
  id: TonalRamp['id'],
  label: string,
  hue: number,
  sat: number,
): TonalRamp {
  return {
    id,
    label,
    stops: TONAL_STOPS.map((tone) => ({
      tone,
      hex: hslToHex(hue, tone === 0 || tone === 100 ? 0 : sat, tone / 100),
      inkHex: tone >= 55 ? '#111114' : '#FFFFFF',
    })),
  };
}

export function buildTonalRamps(seedHex: string): TonalRamp[] {
  const [h, s] = rgbToHsl(...hexToRgb(seedHex));
  const baseSat = Math.max(0.28, Math.min(0.72, s));
  return [
    makeRamp('primary', 'Primary', h, baseSat),
    makeRamp('secondary', 'Secondary', h, Math.min(0.28, baseSat * 0.45)),
    makeRamp('tertiary', 'Tertiary', h + 60, Math.max(0.32, baseSat * 0.78)),
    makeRamp('neutral', 'Neutral', h, 0.05),
    makeRamp('neutralVariant', 'Neutral Variant', h, 0.11),
    makeRamp('error', 'Error', 4, 0.72),
  ];
}

export function buildHarmonicSeeds(seedHex: string): HarmonicSeed[] {
  const [h, s, l] = rgbToHsl(...hexToRgb(seedHex));
  const sat = Math.max(0.38, Math.min(0.78, s || 0.5));
  const lig = Math.max(0.36, Math.min(0.52, l || 0.44));
  return [
    {
      id: 'analog-cool',
      label: 'Analogous −30°',
      relation: 'Analogous',
      hex: hslToHex(h - 30, sat, lig),
    },
    {
      id: 'analog-warm',
      label: 'Analogous +30°',
      relation: 'Analogous',
      hex: hslToHex(h + 30, sat, lig),
    },
    {
      id: 'complement',
      label: 'Complementary',
      relation: '180°',
      hex: hslToHex(h + 180, sat, lig),
    },
    {
      id: 'triad-a',
      label: 'Triadic +120°',
      relation: 'Triadic',
      hex: hslToHex(h + 120, sat, lig),
    },
    {
      id: 'triad-b',
      label: 'Triadic +240°',
      relation: 'Triadic',
      hex: hslToHex(h + 240, sat, lig),
    },
    {
      id: 'split-comp',
      label: 'Split Comp +150°',
      relation: 'Split',
      hex: hslToHex(h + 150, sat, lig),
    },
  ];
}
