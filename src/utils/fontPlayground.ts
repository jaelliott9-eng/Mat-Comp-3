import {
  StudioFontFamilyId,
  TypographyMotionConfig,
  sanitizeTypographyMotionConfig,
} from './studioPresets';

export type HierarchyRoleKey = 'headline' | 'title' | 'body' | 'label';

export interface HierarchySlotSpec {
  key: HierarchyRoleKey;
  m3Token: string;
  label: string;
  baseSp: number;
  lineHeightSp: number;
  baseWeight: number;
}

export const HIERARCHY_SLOTS: HierarchySlotSpec[] = [
  {
    key: 'headline',
    m3Token: 'headlineMedium',
    label: 'Headline',
    baseSp: 28,
    lineHeightSp: 36,
    baseWeight: 700,
  },
  {
    key: 'title',
    m3Token: 'titleLarge',
    label: 'Title',
    baseSp: 20,
    lineHeightSp: 28,
    baseWeight: 600,
  },
  {
    key: 'body',
    m3Token: 'bodyLarge',
    label: 'Body',
    baseSp: 16,
    lineHeightSp: 24,
    baseWeight: 400,
  },
  {
    key: 'label',
    m3Token: 'labelLarge',
    label: 'Label',
    baseSp: 14,
    lineHeightSp: 20,
    baseWeight: 600,
  },
];

export interface FontPairingCandidate {
  id: string;
  name: string;
  displayFont: StudioFontFamilyId;
  bodyFont: StudioFontFamilyId;
  labelFont: StudioFontFamilyId;
  customFontName: string;
  scaleMultiplier: number;
  letterSpacingSp: number;
  headlineWeight: 500 | 600 | 700 | 800;
  bodyWeight: 400 | 500 | 600;
}

export const CURATED_FONT_PAIRINGS: FontPairingCandidate[] = [
  {
    id: 'editorial',
    name: 'Editorial Contrast',
    displayFont: 'fraunces',
    bodyFont: 'dm-sans',
    labelFont: 'dm-sans',
    customFontName: '',
    scaleMultiplier: 1.05,
    letterSpacingSp: -0.1,
    headlineWeight: 700,
    bodyWeight: 400,
  },
  {
    id: 'pixel',
    name: 'Pixel Expressive',
    displayFont: 'outfit',
    bodyFont: 'plus-jakarta',
    labelFont: 'outfit',
    customFontName: '',
    scaleMultiplier: 1.0,
    letterSpacingSp: 0.0,
    headlineWeight: 700,
    bodyWeight: 400,
  },
  {
    id: 'technical',
    name: 'Technical Studio',
    displayFont: 'space-grotesk',
    bodyFont: 'dm-sans',
    labelFont: 'jetbrains-mono',
    customFontName: '',
    scaleMultiplier: 1.0,
    letterSpacingSp: 0.1,
    headlineWeight: 600,
    bodyWeight: 400,
  },
  {
    id: 'friendly',
    name: 'Soft Friendly',
    displayFont: 'nunito',
    bodyFont: 'nunito',
    labelFont: 'nunito',
    customFontName: '',
    scaleMultiplier: 1.05,
    letterSpacingSp: 0.1,
    headlineWeight: 800,
    bodyWeight: 400,
  },
  {
    id: 'condensed',
    name: 'Condensed Impact',
    displayFont: 'bebas-neue',
    bodyFont: 'dm-sans',
    labelFont: 'space-grotesk',
    customFontName: '',
    scaleMultiplier: 1.1,
    letterSpacingSp: 0.3,
    headlineWeight: 700,
    bodyWeight: 400,
  },
];

export const PLAYGROUND_COPY_PRESETS: {
  id: string;
  label: string;
  eyebrow: string;
  headline: string;
  title: string;
  body: string;
  cta: string;
  chip: string;
}[] = [
  {
    id: 'app',
    label: 'Mobile App',
    eyebrow: 'DAILY SUMMARY',
    headline: 'Focus Mode Active',
    title: 'Morning routine complete',
    body: 'Adaptive Material 3 typography balances clarity and warmth across light, dark, and AMOLED screens.',
    cta: 'Continue Session',
    chip: 'Sync Enabled',
  },
  {
    id: 'editorial',
    label: 'Editorial',
    eyebrow: 'DESIGN ESSAY',
    headline: 'Quiet Craft in Motion',
    title: 'Why proportion defines digital comfort',
    body: 'Strong display-to-body contrast lets readers scan effortlessly while keeping long paragraphs relaxed and steady.',
    cta: 'Read Article',
    chip: '6 min read',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    eyebrow: 'SYSTEM STATUS',
    headline: 'Q4 Release Ready',
    title: '99.4% contrast & build checks passing',
    body: 'All exported Kotlin, XML, SwiftUI, and CSS tokens share the same dynamic seed and shape scale.',
    cta: 'Inspect Tokens',
    chip: 'v1.4.0',
  },
];

export function computeSlotMetrics(
  slot: HierarchySlotSpec,
  candidate: FontPairingCandidate,
) {
  const scale = Math.max(0.8, Math.min(1.35, candidate.scaleMultiplier));
  const sizeSp = Math.round(slot.baseSp * scale);
  const lineHeightSp = Math.round(slot.lineHeightSp * scale);
  const previewPx = Math.max(12, Math.min(44, sizeSp));
  const weight =
    slot.key === 'headline'
      ? candidate.headlineWeight
      : slot.key === 'body'
        ? candidate.bodyWeight
        : slot.baseWeight;
  const letterSpacingPx = Number((candidate.letterSpacingSp * 0.45).toFixed(2));
  const fontId: StudioFontFamilyId =
    slot.key === 'headline' || slot.key === 'title'
      ? candidate.displayFont
      : slot.key === 'body'
        ? candidate.bodyFont
        : candidate.labelFont;

  return { sizeSp, lineHeightSp, previewPx, weight, letterSpacingPx, fontId };
}

export function compareHierarchyReadability(candidate: FontPairingCandidate) {
  const headline = computeSlotMetrics(HIERARCHY_SLOTS[0], candidate);
  const body = computeSlotMetrics(HIERARCHY_SLOTS[2], candidate);
  const ratio = Number((headline.sizeSp / Math.max(1, body.sizeSp)).toFixed(2));
  const bodyStatus: 'Comfortable' | 'Compact' =
    body.sizeSp >= 15 ? 'Comfortable' : 'Compact';
  const distinctPairing = candidate.displayFont !== candidate.bodyFont;
  return {
    headlineSp: headline.sizeSp,
    bodySp: body.sizeSp,
    ratio,
    bodyStatus,
    distinctPairing,
  };
}

export function createCandidateFromTypographyConfig(
  id: string,
  name: string,
  config: TypographyMotionConfig,
): FontPairingCandidate {
  return {
    id,
    name,
    displayFont: config.displayFont,
    bodyFont: config.bodyFont,
    labelFont: config.labelFont,
    customFontName: config.customFontName,
    scaleMultiplier: config.typeScale,
    letterSpacingSp: config.letterSpacingSp,
    headlineWeight: 700,
    bodyWeight: 400,
  };
}

export function applyCandidateToTypographyConfig(
  current: TypographyMotionConfig,
  candidate: FontPairingCandidate,
): TypographyMotionConfig {
  return sanitizeTypographyMotionConfig({
    ...current,
    displayFont: candidate.displayFont,
    bodyFont: candidate.bodyFont,
    labelFont: candidate.labelFont,
    customFontName: candidate.customFontName || current.customFontName,
    typeScale: candidate.scaleMultiplier,
    letterSpacingSp: candidate.letterSpacingSp,
  });
}
