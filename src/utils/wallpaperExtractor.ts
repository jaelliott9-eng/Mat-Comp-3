import { hexToLch, rgbToHex } from './m3Color';

export interface ExtractedSeedCandidate {
  hex: string;
  roleLabel: string;
  score: number;
}

export interface WallpaperPreset {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  fallbackSeeds: ExtractedSeedCandidate[];
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'canyon-dunes',
    title: 'Terracotta Ridge',
    subtitle: 'Warm sienna & ochre sandstone',
    imageUrl: '/src/assets/images/wallpaper_canyon_dunes_1797510071318.jpg',
    fallbackSeeds: [
      { hex: '#B35D28', roleLabel: 'Primary Seed', score: 96 },
      { hex: '#8E431E', roleLabel: 'Deep Tone', score: 82 },
      { hex: '#4B749F', roleLabel: 'Sky Accent', score: 64 },
      { hex: '#C6884E', roleLabel: 'Warm Ochre', score: 58 },
    ],
  },
  {
    id: 'alpine-fjord',
    title: 'Alpine Fjord',
    subtitle: 'Deep cobalt water & slate mist',
    imageUrl: '/src/assets/images/wallpaper_alpine_fjord_1797510071501.jpg',
    fallbackSeeds: [
      { hex: '#1E5A8A', roleLabel: 'Primary Seed', score: 94 },
      { hex: '#38688C', roleLabel: 'Muted Slate', score: 78 },
      { hex: '#0F436E', roleLabel: 'Deep Cobalt', score: 70 },
      { hex: '#5E7C94', roleLabel: 'Mist Blue', score: 52 },
    ],
  },
  {
    id: 'botanical-fern',
    title: 'Botanical Canopy',
    subtitle: 'Emerald fern & forest moss',
    imageUrl: '/src/assets/images/wallpaper_botanical_fern_1797510071926.jpg',
    fallbackSeeds: [
      { hex: '#366927', roleLabel: 'Primary Seed', score: 95 },
      { hex: '#577B2A', roleLabel: 'Moss Accent', score: 81 },
      { hex: '#264F2C', roleLabel: 'Deep Pine', score: 72 },
      { hex: '#6F8B57', roleLabel: 'Sage Tone', score: 54 },
    ],
  },
  {
    id: 'dusk-silk',
    title: 'Pleated Indigo',
    subtitle: 'Matte indigo & muted plum linen',
    imageUrl: '/src/assets/images/wallpaper_dusk_silk_1797510072539.jpg',
    fallbackSeeds: [
      { hex: '#294F75', roleLabel: 'Primary Seed', score: 93 },
      { hex: '#6F4E62', roleLabel: 'Plum Accent', score: 84 },
      { hex: '#1E3C5C', roleLabel: 'Deep Indigo', score: 69 },
      { hex: '#8A6B6E', roleLabel: 'Warm Linen', score: 51 },
    ],
  },
];

function hueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

const ROLE_LABELS = ['Dominant Seed', 'Vibrant Accent', 'Tonal Balance', 'Muted Contrast'];

export function extractSeedCandidatesFromRgba(
  rgba: Uint8ClampedArray | number[],
  maxCandidates = 4,
): ExtractedSeedCandidate[] {
  const buckets = new Map<
    string,
    { rSum: number; gSum: number; bSum: number; count: number; chromaSum: number }
  >();

  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const a = rgba[i + 3];
    if (a < 128) continue;

    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const avg = (max + min) / 2;

    if (chroma < 18 || avg < 24 || avg > 238) continue;

    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.rSum += r;
      prev.gSum += g;
      prev.bSum += b;
      prev.count += 1;
      prev.chromaSum += chroma;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1, chromaSum: chroma });
    }
  }

  if (buckets.size === 0) {
    return [{ hex: '#6750A4', roleLabel: 'Baseline Fallback', score: 50 }];
  }

  const ranked = Array.from(buckets.values())
    .map((bucket) => {
      const hex = rgbToHex(
        bucket.rSum / bucket.count,
        bucket.gSum / bucket.count,
        bucket.bSum / bucket.count,
      );
      const meanChroma = bucket.chromaSum / bucket.count;
      const score = Math.round(bucket.count * (1 + meanChroma / 85));
      return { hex, lch: hexToLch(hex), score };
    })
    .sort((a, b) => b.score - a.score);

  const selected: typeof ranked = [];
  for (const cand of ranked) {
    if (selected.length >= maxCandidates) break;
    const tooClose = selected.some((s) => hueDistance(s.lch.h, cand.lch.h) < 26);
    if (!tooClose) {
      selected.push(cand);
    }
  }
  for (const cand of ranked) {
    if (selected.length >= maxCandidates) break;
    if (!selected.includes(cand)) selected.push(cand);
  }

  const topScore = selected[0]?.score || 1;
  return selected.map((entry, idx) => ({
    hex: entry.hex,
    roleLabel: ROLE_LABELS[idx] ?? 'Accent Seed',
    score: Math.max(10, Math.round((entry.score / topScore) * 100)),
  }));
}
