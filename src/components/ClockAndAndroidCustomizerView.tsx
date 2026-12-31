import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Code2,
  Copy,
  Lock,
  RotateCcw,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  ANDROID_SYSTEM_PRESETS,
  AndroidClockAndSystemConfig,
  AndroidPreviewSurface,
  AppIconShape,
  ClockAlignment,
  ClockColorToken,
  ClockFaceStyleId,
  ClockFontPreset,
  LockShortcutKind,
  NavigationBarMode,
  NotificationStyle,
  createDefaultAndroidConfig,
  generateAndroidClockComposeCode,
  sanitizeAndroidConfig,
} from '../utils/androidCustomizer';
import { M3ColorScheme } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import {
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
} from '../utils/studioPresets';
import {
  ALL_TEXTBOX_FX_PRESETS,
  SeasonalAnimationId,
  resolveSeasonalMeta,
} from '../utils/seasonalAnimations';
import { LiveWeatherSyncResult } from '../utils/liveWeatherAndDevices';
import { WALLPAPER_PRESETS } from '../utils/wallpaperExtractor';
import { CLOCK_GALLERY_PRESETS } from '../utils/clockPresetsGallery';
import { AndroidPhonePreview } from './AndroidPhonePreview';
import { LiveWeatherSyncBar } from './LiveWeatherSyncBar';

type CustomizerTab = 'clock' | 'lockscreen' | 'system' | 'code';

interface ClockAndAndroidCustomizerViewProps {
  scheme: M3ColorScheme;
  seedHex: string;
  config: AndroidClockAndSystemConfig;
  onChangeConfig: (next: AndroidClockAndSystemConfig) => void;
  onTriggerSnackbar: (message: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
  gridWidgets?: MaterialYouWidgetConfig[];
  typographyConfig?: TypographyMotionConfig;
}

const CLOCK_STYLE_OPTIONS: { id: ClockFaceStyleId; label: string; hint: string }[] = [
  { id: 'stacked', label: 'Stacked', hint: 'Two-line display' },
  { id: 'inline', label: 'Dual Inline', hint: 'Single horizontal line' },
  { id: 'orbit', label: 'Orbit Analog', hint: 'Sweeping watch dial' },
  { id: 'modular', label: 'Modular Blocks', hint: 'Tonal pill digits' },
  { id: 'horizon', label: 'Weather Horizon', hint: 'Time + forecast card' },
];

const CLOCK_FONT_OPTIONS: { id: ClockFontPreset; label: string }[] = [
  { id: 'geometric', label: 'Geometric' },
  { id: 'serif', label: 'Editorial Serif' },
  { id: 'mono', label: 'Technical Mono' },
  { id: 'rounded', label: 'Rounded Sans' },
];

const COLOR_TOKEN_OPTIONS: { token: ClockColorToken; label: string }[] = [
  { token: 'primaryContainer', label: 'Primary Container' },
  { token: 'primary', label: 'Primary' },
  { token: 'secondary', label: 'Secondary' },
  { token: 'tertiary', label: 'Tertiary' },
  { token: 'onSurface', label: 'Crisp White' },
];

const SHORTCUT_OPTIONS: { id: LockShortcutKind; label: string }[] = [
  { id: 'flashlight', label: 'Flashlight' },
  { id: 'camera', label: 'Camera' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'qr', label: 'QR Scanner' },
  { id: 'mute', label: 'Mute Ring' },
  { id: 'home', label: 'Home Controls' },
  { id: 'none', label: 'Hidden' },
];

export function ClockAndAndroidCustomizerView({
  scheme,
  seedHex,
  config,
  onChangeConfig,
  onTriggerSnackbar,
  onSendKotlinToAi,
  gridWidgets,
  typographyConfig,
}: ClockAndAndroidCustomizerViewProps) {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('clock');
  const [surface, setSurface] = useState<AndroidPreviewSurface>('lockscreen');
  const [copiedCode, setCopiedCode] = useState(false);
  const [liveWeather, setLiveWeather] = useState<LiveWeatherSyncResult | null>(null);

  const patchConfig = (patch: Partial<AndroidClockAndSystemConfig>) => {
    onChangeConfig(sanitizeAndroidConfig({ ...config, ...patch }));
  };

  const composeOutput = useMemo(
    () => generateAndroidClockComposeCode(config, seedHex),
    [config, seedHex],
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(composeOutput);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
    setCopiedCode(true);
    onTriggerSnackbar('Copied Android ClockFaceConfig.kt');
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const resolveSwatches = (token: ClockColorToken) => {
    switch (token) {
      case 'primary':
        return scheme.primary;
      case 'primaryContainer':
        return scheme.primaryContainer;
      case 'secondary':
        return scheme.secondary;
      case 'tertiary':
        return scheme.tertiary;
      case 'onSurface':
        return '#FFFFFF';
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Android Presets & Reset Bar */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mr-1">
            Quick Profiles
          </span>
          {ANDROID_SYSTEM_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onChangeConfig(sanitizeAndroidConfig({ ...config, ...preset.patch }));
                onTriggerSnackbar(`Applied ${preset.label} Android profile`);
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            onChangeConfig(createDefaultAndroidConfig());
            onTriggerSnackbar('Reset Android clock & system settings');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>

      {/* Main Split: Live Android Chassis (Left) + Granular Customizer Controls (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex justify-center">
          <AndroidPhonePreview
            config={config}
            scheme={scheme}
            surface={surface}
            onChangeSurface={setSurface}
            onTriggerSnackbar={onTriggerSnackbar}
            gridWidgets={gridWidgets}
            typographyConfig={typographyConfig}
          />
        </div>

        <div className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 space-y-6">
          {/* Customizer Tabs */}
          <div
            role="tablist"
            aria-label="Android customizer sections"
            className="flex flex-wrap items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-4"
          >
            {(
              [
                { id: 'clock', label: 'Clock Face', icon: Clock },
                { id: 'lockscreen', label: 'Lock Screen', icon: Lock },
                { id: 'system', label: 'System, Nav & Icons', icon: Sliders },
                { id: 'code', label: 'Kotlin Code', icon: Code2 },
              ] as { id: CustomizerTab; label: string; icon: typeof Clock }[]
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                  style={
                    active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: CLOCK FACE */}
          {activeTab === 'clock' && (
            <div className="space-y-5">
              {/* Visual Clock & Lock Screen Presets Gallery */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  Lock Screen Presets Gallery
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CLOCK_GALLERY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        patchConfig(preset.patch);
                        onTriggerSnackbar(`Applied "${preset.name}" clock preset`);
                      }}
                      className="group rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 text-left transition-transform hover:scale-[1.01] cursor-pointer bg-white dark:bg-neutral-950"
                    >
                      <div
                        className={`h-20 px-3 py-2 bg-gradient-to-br ${preset.gradientClass} flex flex-col items-center justify-center text-center`}
                        style={{ color: preset.accentHex }}
                      >
                        <div
                          className={`font-display font-bold leading-none whitespace-pre-line tabular-nums ${
                            preset.previewStyle === 'stacked' ? 'text-xl' : 'text-lg'
                          }`}
                        >
                          {preset.previewTime}
                        </div>
                        <div className="text-[9px] opacity-80 mt-1 font-mono">
                          {preset.previewSub}
                        </div>
                      </div>
                      <div className="px-2.5 py-1.5">
                        <div className="text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                          {preset.name}
                        </div>
                        <div className="text-[10px] text-neutral-500 truncate">{preset.hint}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Clock Face Style Grid */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  Clock Face Design
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CLOCK_STYLE_OPTIONS.map((styleOpt) => {
                    const active = config.clockStyle === styleOpt.id;
                    return (
                      <button
                        key={styleOpt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => patchConfig({ clockStyle: styleOpt.id })}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                            : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                        }`}
                      >
                        <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                          {styleOpt.label}
                        </div>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {styleOpt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Style & Alignment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="clock-font-select"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Clock Font Family
                  </label>
                  <select
                    id="clock-font-select"
                    value={config.clockStudioFont ?? 'inherit'}
                    onChange={(e) => {
                      const val = e.target.value as StudioFontFamilyId | 'inherit';
                      const mappedPreset: ClockFontPreset =
                        val === 'fraunces' || val === 'playfair'
                          ? 'serif'
                          : val === 'jetbrains-mono' || val === 'fira-code'
                            ? 'mono'
                            : val === 'nunito' || val === 'outfit'
                              ? 'rounded'
                              : 'geometric';
                      patchConfig({
                        clockStudioFont: val,
                        ...(val !== 'inherit' ? { clockFont: mappedPreset } : {}),
                      });
                    }}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                  >
                    <option value="inherit">Inherit Typography Studio Clock Font</option>
                    {STUDIO_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.id === 'custom' && typographyConfig?.customFontName
                          ? `Custom: ${typographyConfig.customFontName}`
                          : f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Alignment
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['left', 'center', 'right'] as ClockAlignment[]).map((align) => {
                      const active = config.clockAlignment === align;
                      return (
                        <button
                          key={align}
                          type="button"
                          aria-pressed={active}
                          onClick={() => patchConfig({ clockAlignment: align })}
                          className={`h-9 text-xs font-medium capitalize rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-transparent'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                          }`}
                          style={
                            active
                              ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                              : undefined
                          }
                        >
                          {align}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Weight & Size Scale Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="clock-scale-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Clock Size Scale
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-neutral-900 dark:text-neutral-100">
                      {config.clockScale.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id="clock-scale-range"
                    type="range"
                    min={0.75}
                    max={1.35}
                    step={0.05}
                    value={config.clockScale}
                    onChange={(e) => patchConfig({ clockScale: Number(e.target.value) })}
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="clock-weight-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Font Weight
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-neutral-900 dark:text-neutral-100">
                      {config.clockWeight}
                    </span>
                  </div>
                  <input
                    id="clock-weight-range"
                    type="range"
                    min={400}
                    max={800}
                    step={100}
                    value={config.clockWeight}
                    onChange={(e) => patchConfig({ clockWeight: Number(e.target.value) })}
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>
              </div>

              {/* Clock Color Token */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  Clock Color Token
                </span>
                <div className="flex flex-wrap gap-2">
                  {COLOR_TOKEN_OPTIONS.map((opt) => {
                    const active = config.clockColorToken === opt.token;
                    const hex = resolveSwatches(opt.token);
                    return (
                      <button
                        key={opt.token}
                        type="button"
                        aria-pressed={active}
                        onClick={() => patchConfig({ clockColorToken: opt.token })}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                          active
                            ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                            : 'border-neutral-200 dark:border-neutral-800'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="text-neutral-800 dark:text-neutral-200">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time & Complications */}
              <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="clock-date-format"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                    >
                      Date Format
                    </label>
                    <select
                      id="clock-date-format"
                      value={config.dateFormat}
                      onChange={(e) =>
                        patchConfig({ dateFormat: e.target.value as 'full' | 'compact' | 'hidden' })
                      }
                      className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                    >
                      <option value="full">Full (Thu, Dec 17)</option>
                      <option value="compact">Compact (12/17)</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="clock-alarm-input"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                    >
                      Next Alarm Text
                    </label>
                    <input
                      id="clock-alarm-input"
                      type="text"
                      value={config.alarmText}
                      onChange={(e) => patchConfig({ alarmText: e.target.value })}
                      className="w-full h-9 px-3 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-2.5">
                  {[
                    { key: 'use24Hour' as const, label: '24-Hour Clock' },
                    { key: 'showSeconds' as const, label: 'Show Seconds' },
                    { key: 'useLiveClock' as const, label: 'Live Real-Time Tick' },
                    { key: 'showWeatherComplication' as const, label: 'Weather Complication' },
                    { key: 'showNextAlarm' as const, label: 'Next Alarm' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={config[item.key]}
                        onChange={(e) => patchConfig({ [item.key]: e.target.checked })}
                        className="w-4 h-4 rounded accent-neutral-900"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LOCK SCREEN & WALLPAPER */}
          {activeTab === 'lockscreen' && (
            <div className="space-y-5">
              {/* Wallpaper Backdrop Picker */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Lock &amp; Home Screen Backdrop
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-2.5 h-7 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            patchConfig({
                              wallpaperId: 'custom',
                              customWallpaperUrl: reader.result,
                            });
                            onTriggerSnackbar(`Applied ${file.name} to phone backdrop`);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={config.wallpaperId === 'tonal-mesh'}
                    onClick={() => patchConfig({ wallpaperId: 'tonal-mesh' })}
                    className={`p-2 rounded-xl border text-left cursor-pointer ${
                      config.wallpaperId === 'tonal-mesh'
                        ? 'border-neutral-900 dark:border-white'
                        : 'border-neutral-200 dark:border-neutral-800'
                    }`}
                  >
                    <div
                      className="h-14 w-full rounded-lg mb-1.5"
                      style={{
                        background: `linear-gradient(135deg, ${scheme.primary}, ${scheme.tertiary})`,
                      }}
                    />
                    <div className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
                      Tonal Mesh
                    </div>
                  </button>

                  {config.customWallpaperUrl && (
                    <button
                      type="button"
                      aria-pressed={config.wallpaperId === 'custom'}
                      onClick={() => patchConfig({ wallpaperId: 'custom' })}
                      className={`p-2 rounded-xl border text-left cursor-pointer ${
                        config.wallpaperId === 'custom'
                          ? 'border-neutral-900 dark:border-white'
                          : 'border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      <img
                        src={config.customWallpaperUrl}
                        alt="Custom Uploaded Wallpaper"
                        className="h-14 w-full object-cover rounded-lg mb-1.5"
                      />
                      <div className="text-xs font-medium truncate text-neutral-900 dark:text-neutral-100">
                        Custom Upload
                      </div>
                    </button>
                  )}

                  {WALLPAPER_PRESETS.map((wp) => {
                    const active = config.wallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => patchConfig({ wallpaperId: wp.id })}
                        className={`p-2 rounded-xl border text-left cursor-pointer ${
                          active
                            ? 'border-neutral-900 dark:border-white'
                            : 'border-neutral-200 dark:border-neutral-800'
                        }`}
                      >
                        <img
                          src={wp.imageUrl}
                          alt={wp.title}
                          referrerPolicy="no-referrer"
                          className="h-14 w-full object-cover rounded-lg mb-1.5"
                        />
                        <div className="text-xs font-medium truncate text-neutral-900 dark:text-neutral-100">
                          {wp.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dim & Blur Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="wp-dim-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Wallpaper Dim Scrim
                    </label>
                    <span className="font-mono tabular-nums font-semibold">
                      {config.wallpaperDim}%
                    </span>
                  </div>
                  <input
                    id="wp-dim-range"
                    type="range"
                    min={0}
                    max={80}
                    step={4}
                    value={config.wallpaperDim}
                    onChange={(e) => patchConfig({ wallpaperDim: Number(e.target.value) })}
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="wp-blur-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Backdrop Blur
                    </label>
                    <span className="font-mono tabular-nums font-semibold">
                      {config.wallpaperBlur}px
                    </span>
                  </div>
                  <input
                    id="wp-blur-range"
                    type="range"
                    min={0}
                    max={24}
                    step={2}
                    value={config.wallpaperBlur}
                    onChange={(e) => patchConfig({ wallpaperBlur: Number(e.target.value) })}
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>
              </div>

              {/* Lock Screen Quick Shortcuts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="lock-left-shortcut"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Left Corner Shortcut
                  </label>
                  <select
                    id="lock-left-shortcut"
                    value={config.leftShortcut}
                    onChange={(e) =>
                      patchConfig({ leftShortcut: e.target.value as LockShortcutKind })
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                  >
                    {SHORTCUT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lock-right-shortcut"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Right Corner Shortcut
                  </label>
                  <select
                    id="lock-right-shortcut"
                    value={config.rightShortcut}
                    onChange={(e) =>
                      patchConfig({ rightShortcut: e.target.value as LockShortcutKind })
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                  >
                    {SHORTCUT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notifications Style & UDFPS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <div>
                  <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Notifications on Lock Screen
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'cards', label: 'Cards' },
                        { id: 'compact', label: 'Compact' },
                        { id: 'hidden', label: 'Hidden' },
                      ] as { id: NotificationStyle; label: string }[]
                    ).map((opt) => {
                      const active = config.notificationStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => patchConfig({ notificationStyle: opt.id })}
                          className={`py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                            active
                              ? 'border-transparent'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                          }`}
                          style={
                            active
                              ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                              : undefined
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer pt-4 sm:pt-5">
                  <input
                    type="checkbox"
                    checked={config.showFingerprintBadge}
                    onChange={(e) => patchConfig({ showFingerprintBadge: e.target.checked })}
                    className="w-4 h-4 rounded accent-neutral-900"
                  />
                  Show Under-Display Fingerprint
                </label>
              </div>

              {/* Seasonal & Weather Lock Screen & Quick Settings Overlay */}
              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Seasonal &amp; Weather Lock Screen Animation
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500">
                    {resolveSeasonalMeta(config.lockScreenSeason ?? 'none').shortLabel}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_TEXTBOX_FX_PRESETS.map((preset) => {
                    const active = (config.lockScreenSeason ?? 'none') === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          patchConfig({ lockScreenSeason: preset.id as SeasonalAnimationId });
                          if (surface === 'aod' || surface === 'homescreen') {
                            setSurface('lockscreen');
                          }
                          onTriggerSnackbar(
                            preset.id === 'none'
                              ? 'Cleared lock screen atmospheric animation'
                              : `Applied ${preset.label} to lock screen`,
                          );
                        }}
                        className={`py-2 px-2.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-transparent'
                            : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                        }`}
                        style={
                          active
                            ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                            : undefined
                        }
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <LiveWeatherSyncBar
                  scheme={scheme}
                  liveWeather={liveWeather}
                  onSyncedWeather={(result) => {
                    setLiveWeather(result);
                    patchConfig({ lockScreenSeason: result.mappedEffect });
                    if (surface === 'aod' || surface === 'homescreen') {
                      setSurface('lockscreen');
                    }
                  }}
                  onTriggerSnackbar={onTriggerSnackbar}
                />
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEM UI, NAV & ICONS */}
          {activeTab === 'system' && (
            <div className="space-y-5">
              {/* System Navigation Mode */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    System Navigation Bar
                  </span>
                  <div className="flex items-center gap-3">
                    {surface !== 'homescreen' && (
                      <button
                        type="button"
                        onClick={() => setSurface('homescreen')}
                        className="text-xs font-medium underline cursor-pointer"
                        style={{ color: scheme.primary }}
                      >
                        Inspect Home Screen
                      </button>
                    )}
                    {surface !== 'quick-settings' && (
                      <button
                        type="button"
                        onClick={() => setSurface('quick-settings')}
                        className="text-xs font-medium underline cursor-pointer"
                        style={{ color: scheme.primary }}
                      >
                        Inspect Quick Settings
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'gesture', label: 'Gesture Pill' },
                      { id: 'three-button', label: '3-Button Classic' },
                      { id: 'hidden', label: 'Immersive Hidden' },
                    ] as { id: NavigationBarMode; label: string }[]
                  ).map((nav) => {
                    const active = config.navigationMode === nav.id;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => patchConfig({ navigationMode: nav.id })}
                        className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-transparent'
                            : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                        }`}
                        style={
                          active
                            ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                            : undefined
                        }
                      >
                        {nav.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Icon Shape & Quick Settings Tile Style */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="android-icon-shape"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    App Icon Shape
                  </label>
                  <select
                    id="android-icon-shape"
                    value={config.appIconShape}
                    onChange={(e) =>
                      patchConfig({ appIconShape: e.target.value as AppIconShape })
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                  >
                    <option value="circle">Circle (Pixel Default)</option>
                    <option value="squircle">Squircle</option>
                    <option value="rounded-square">Rounded Square</option>
                    <option value="teardrop">Teardrop</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="android-launcher-font"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Launcher &amp; System UI Font
                  </label>
                  <select
                    id="android-launcher-font"
                    value={config.launcherFont ?? 'inherit'}
                    onChange={(e) =>
                      patchConfig({
                        launcherFont: e.target.value as StudioFontFamilyId | 'inherit',
                      })
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                  >
                    <option value="inherit">Inherit Typography Studio Label Font</option>
                    {STUDIO_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.id === 'custom' && typographyConfig?.customFontName
                          ? `Custom: ${typographyConfig.customFontName}`
                          : f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Quick Settings Tile Shape
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'pill', label: 'Expressive Pill' },
                        { id: 'rounded', label: 'Rounded Tile' },
                      ] as const
                    ).map((opt) => {
                      const active = config.quickSettingsTileShape === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => patchConfig({ quickSettingsTileShape: opt.id })}
                          className={`h-9 text-xs font-medium rounded-lg border cursor-pointer ${
                            active
                              ? 'border-transparent'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                          }`}
                          style={
                            active
                              ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                              : undefined
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Screen Radius, Gesture Pill Width, Font Scale */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="device-corner-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Screen Corner
                    </label>
                    <span className="font-mono tabular-nums">{config.screenCornerRadiusDp}dp</span>
                  </div>
                  <input
                    id="device-corner-range"
                    type="range"
                    min={16}
                    max={44}
                    step={2}
                    value={config.screenCornerRadiusDp}
                    onChange={(e) =>
                      patchConfig({ screenCornerRadiusDp: Number(e.target.value) })
                    }
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="gesture-pill-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      Gesture Width
                    </label>
                    <span className="font-mono tabular-nums">{config.gesturePillWidthDp}dp</span>
                  </div>
                  <input
                    id="gesture-pill-range"
                    type="range"
                    min={72}
                    max={148}
                    step={4}
                    value={config.gesturePillWidthDp}
                    onChange={(e) =>
                      patchConfig({ gesturePillWidthDp: Number(e.target.value) })
                    }
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="sys-font-scale-range"
                      className="font-medium text-neutral-700 dark:text-neutral-300"
                    >
                      System Text Scale
                    </label>
                    <span className="font-mono tabular-nums">
                      {config.systemFontScale.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id="sys-font-scale-range"
                    type="range"
                    min={0.85}
                    max={1.3}
                    step={0.05}
                    value={config.systemFontScale}
                    onChange={(e) => patchConfig({ systemFontScale: Number(e.target.value) })}
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </div>
              </div>

              {/* System Toggles */}
              <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                {[
                  { key: 'themedAppIcons' as const, label: 'Material You Themed Icons' },
                  { key: 'showHomeWidgets' as const, label: 'Home Screen Widgets' },
                  { key: 'showSearchDock' as const, label: 'Home Search Dock' },
                  { key: 'showStatusBatteryPercent' as const, label: 'Status Bar Battery %' },
                  { key: 'showStatusConnectivity' as const, label: '5G & Wi-Fi Icons' },
                  { key: 'hapticsEnabled' as const, label: 'System Haptic Feedback' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={config[opt.key]}
                      onChange={(e) => patchConfig({ [opt.key]: e.target.checked })}
                      className="w-4 h-4 rounded accent-neutral-900"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: KOTLIN EXPORT */}
          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    Jetpack Compose Clock &amp; System UI Profile
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Exports your clock face typography, color scheme token, icon shapes, and navigation mode.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {onSendKotlinToAi && (
                    <button
                      type="button"
                      onClick={() => onSendKotlinToAi('Custom Android Clock Face', composeOutput)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Ask AI
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer"
                    style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? 'Copied' : 'Copy Kotlin'}
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[430px]">
                <code>{composeOutput}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
