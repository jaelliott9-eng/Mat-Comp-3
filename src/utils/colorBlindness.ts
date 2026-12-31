export type ColorBlindnessMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'grayscale';

export interface ColorBlindnessPreset {
  id: ColorBlindnessMode;
  label: string;
  shortLabel: string;
  description: string;
  matrix: string | null;
}

export const COLOR_BLINDNESS_PRESETS: ColorBlindnessPreset[] = [
  {
    id: 'normal',
    label: 'Normal Vision',
    shortLabel: 'Normal',
    description: 'Standard full-spectrum color rendering.',
    matrix: null,
  },
  {
    id: 'protanopia',
    label: 'Protanopia (No Red)',
    shortLabel: 'Protan',
    description: 'Reduced red-cone sensitivity (~1% of males).',
    matrix: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
  },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia (No Green)',
    shortLabel: 'Deutan',
    description: 'Most common red-green deficiency (~6% of males).',
    matrix: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
  },
  {
    id: 'tritanopia',
    label: 'Tritanopia (No Blue)',
    shortLabel: 'Tritan',
    description: 'Rare blue-yellow cone deficiency.',
    matrix: '0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
  },
  {
    id: 'grayscale',
    label: 'Grayscale (Achromatopsia)',
    shortLabel: 'Gray',
    description: 'Luminance-only contrast check without hue.',
    matrix: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
  },
];

export function getColorBlindnessFilterId(mode: ColorBlindnessMode): string | undefined {
  if (mode === 'normal') return undefined;
  return `m3-cvd-${mode}`;
}
