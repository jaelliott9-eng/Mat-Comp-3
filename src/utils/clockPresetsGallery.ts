import { AndroidClockAndSystemConfig } from './androidCustomizer';

export interface ClockGalleryPreset {
  id: string;
  name: string;
  hint: string;
  previewTime: string;
  previewSub: string;
  previewStyle: 'stacked' | 'inline' | 'orbit' | 'modular' | 'horizon';
  gradientClass: string;
  accentHex: string;
  patch: Partial<AndroidClockAndSystemConfig>;
}

export const CLOCK_GALLERY_PRESETS: ClockGalleryPreset[] = [
  {
    id: 'cg-pixel-expressive',
    name: 'Pixel Expressive',
    hint: 'Bold stacked · centered',
    previewTime: '09\n41',
    previewSub: 'Thu, Dec 17',
    previewStyle: 'stacked',
    gradientClass: 'from-indigo-950 via-indigo-900 to-slate-900',
    accentHex: '#C7D2FE',
    patch: {
      clockStyle: 'stacked',
      clockFont: 'geometric',
      clockWeight: 700,
      clockScale: 1.08,
      clockAlignment: 'center',
      clockColorToken: 'primaryContainer',
      dateFormat: 'compact',
      showWeatherComplication: true,
    },
  },
  {
    id: 'cg-editorial-minimal',
    name: 'Editorial Minimal',
    hint: 'Serif inline · left',
    previewTime: '09:41',
    previewSub: 'Thursday · 68°',
    previewStyle: 'inline',
    gradientClass: 'from-stone-900 via-neutral-800 to-amber-950',
    accentHex: '#FDE68A',
    patch: {
      clockStyle: 'inline',
      clockFont: 'serif',
      clockWeight: 600,
      clockScale: 1.0,
      clockAlignment: 'left',
      clockColorToken: 'onSurface',
      dateFormat: 'full',
      showWeatherComplication: true,
    },
  },
  {
    id: 'cg-fitness-hud',
    name: 'Fitness HUD',
    hint: 'Modular tiles · stats',
    previewTime: '09:41',
    previewSub: '8,420 steps',
    previewStyle: 'modular',
    gradientClass: 'from-emerald-950 via-teal-900 to-slate-950',
    accentHex: '#6EE7B7',
    patch: {
      clockStyle: 'modular',
      clockFont: 'rounded',
      clockWeight: 700,
      clockScale: 1.02,
      clockAlignment: 'center',
      clockColorToken: 'primary',
      showWeatherComplication: true,
      showNextAlarm: true,
    },
  },
  {
    id: 'cg-retro-chronograph',
    name: 'Retro Chronograph',
    hint: 'Analog orbit · seconds',
    previewTime: '09:41',
    previewSub: '14s · 24H',
    previewStyle: 'orbit',
    gradientClass: 'from-zinc-950 via-slate-900 to-zinc-800',
    accentHex: '#F8FAFC',
    patch: {
      clockStyle: 'orbit',
      clockFont: 'mono',
      clockWeight: 600,
      clockScale: 1.06,
      clockAlignment: 'center',
      clockColorToken: 'primary',
      showSeconds: true,
      use24Hour: true,
    },
  },
  {
    id: 'cg-calm-horizon',
    name: 'Calm Horizon',
    hint: 'Horizon + forecast',
    previewTime: '09:41',
    previewSub: '68° Clear',
    previewStyle: 'horizon',
    gradientClass: 'from-sky-950 via-blue-900 to-indigo-950',
    accentHex: '#BAE6FD',
    patch: {
      clockStyle: 'horizon',
      clockFont: 'geometric',
      clockWeight: 600,
      clockScale: 1.0,
      clockAlignment: 'center',
      clockColorToken: 'primaryContainer',
      showWeatherComplication: true,
      dateFormat: 'compact',
    },
  },
  {
    id: 'cg-amoled-focus',
    name: 'AMOLED Focus',
    hint: 'Pure black · mono',
    previewTime: '09:41',
    previewSub: 'DND · 06:30',
    previewStyle: 'inline',
    gradientClass: 'from-black via-neutral-950 to-black',
    accentHex: '#5EEAD4',
    patch: {
      clockStyle: 'inline',
      clockFont: 'mono',
      clockWeight: 700,
      clockScale: 1.05,
      clockAlignment: 'center',
      clockColorToken: 'primary',
      showSeconds: false,
      showNextAlarm: true,
      notificationStyle: 'compact',
    },
  },
];
