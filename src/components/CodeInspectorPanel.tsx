import { useMemo, useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import {
  CatalogComponentMeta,
  InspectorConfig,
  WidgetColorRole,
  WidgetCornerOverride,
  generateComposeSnippet,
} from '../utils/m3Catalog';
import { M3ColorScheme } from '../utils/m3Color';
import {
  SEASONAL_ANIMATION_PRESETS,
  SeasonalAnimationId,
  SeasonalTriggerMode,
  WEATHER_ANIMATION_PRESETS,
} from '../utils/seasonalAnimations';
import {
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
} from '../utils/studioPresets';

interface CodeInspectorPanelProps {
  meta: CatalogComponentMeta;
  config: InspectorConfig;
  onChange: (next: InspectorConfig) => void;
  scheme: M3ColorScheme;
  typographyConfig?: TypographyMotionConfig;
  onTriggerSnackbar: (msg: string) => void;
  onSendToAi?: (title: string, code: string) => void;
}

export function CodeInspectorPanel({
  meta,
  config,
  onChange,
  scheme,
  typographyConfig,
  onTriggerSnackbar,
  onSendToAi,
}: CodeInspectorPanelProps) {
  const [copied, setCopied] = useState(false);

  const snippet = useMemo(() => generateComposeSnippet(config), [config]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      // Ignore clipboard permission failure
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${meta.name} Compose snippet`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Widget &amp; Compose Inspector
          </h3>
          <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
            {meta.composeSymbol}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onSendToAi && (
            <button
              type="button"
              onClick={() => onSendToAi(meta.name, snippet)}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask AI
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label
            htmlFor="inspector-variant"
            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
          >
            Variant
          </label>
          <select
            id="inspector-variant"
            value={config.variant}
            onChange={(e) => onChange({ ...config, variant: e.target.value })}
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          >
            {meta.variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="inspector-color-role"
            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
          >
            Accent Role
          </label>
          <select
            id="inspector-color-role"
            value={config.colorRole}
            onChange={(e) =>
              onChange({ ...config, colorRole: e.target.value as WidgetColorRole })
            }
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          >
            <option value="primary">Primary</option>
            <option value="secondary">Secondary</option>
            <option value="tertiary">Tertiary</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="inspector-corner-override"
            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
          >
            Corner Override
          </label>
          <select
            id="inspector-corner-override"
            value={config.cornerOverride}
            onChange={(e) =>
              onChange({ ...config, cornerOverride: e.target.value as WidgetCornerOverride })
            }
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          >
            <option value="inherit">Inherit Theme</option>
            <option value="sharp">Sharp (4.dp)</option>
            <option value="medium">Medium (12.dp)</option>
            <option value="pill">Pill (50%)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="inspector-label"
            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
          >
            Label
          </label>
          <input
            id="inspector-label"
            type="text"
            value={config.customLabel}
            onChange={(e) => onChange({ ...config, customLabel: e.target.value })}
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          />
        </div>
      </div>

      {/* Font Family Override + Text Field Seasonal FX */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-center">
        <div>
          <label
            htmlFor="inspector-font-override"
            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
          >
            Widget Font Override
          </label>
          <select
            id="inspector-font-override"
            value={config.fontOverride ?? 'inherit'}
            onChange={(e) =>
              onChange({
                ...config,
                fontOverride: e.target.value as StudioFontFamilyId | 'inherit',
              })
            }
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          >
            <option value="inherit">Inherit Studio Role Font</option>
            {STUDIO_FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.id === 'custom' && typographyConfig?.customFontName
                  ? `Custom: ${typographyConfig.customFontName}`
                  : f.label}
              </option>
            ))}
          </select>
        </div>

        {config.componentId === 'text-fields' && (
          <>
            <div>
              <label
                htmlFor="inspector-seasonal-animation"
                className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
              >
                Seasonal / Weather FX
              </label>
              <select
                id="inspector-seasonal-animation"
                value={config.seasonalAnimation ?? 'none'}
                onChange={(e) =>
                  onChange({
                    ...config,
                    seasonalAnimation: e.target.value as SeasonalAnimationId,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              >
                <optgroup label="Seasonal Scenes">
                  {SEASONAL_ANIMATION_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Weather Simulations">
                  {WEATHER_ANIMATION_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label
                htmlFor="inspector-seasonal-trigger"
                className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
              >
                Animation Trigger
              </label>
              <select
                id="inspector-seasonal-trigger"
                value={config.seasonalTrigger ?? 'always'}
                onChange={(e) =>
                  onChange({
                    ...config,
                    seasonalTrigger: e.target.value as SeasonalTriggerMode,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              >
                <option value="always">Always Animate</option>
                <option value="focus-or-type">On Focus / Typing</option>
              </select>
            </div>
          </>
        )}
      </div>

      {/* State Checkboxes */}
      <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-neutral-700 dark:text-neutral-300">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => onChange({ ...config, enabled: e.target.checked })}
            className="w-4 h-4 rounded accent-neutral-900"
          />
          Enabled
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={config.withIcon}
            onChange={(e) => onChange({ ...config, withIcon: e.target.checked })}
            className="w-4 h-4 rounded accent-neutral-900"
          />
          Leading Icon
        </label>

        {meta.supportsError && (
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.isError}
              onChange={(e) => onChange({ ...config, isError: e.target.checked })}
              className="w-4 h-4 rounded accent-red-600"
            />
            Error State
          </label>
        )}
      </div>

      {/* Live Kotlin Preview */}
      <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-xs font-mono leading-relaxed overflow-x-auto">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}
