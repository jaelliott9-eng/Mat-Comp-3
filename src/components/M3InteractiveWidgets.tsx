import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Calendar,
  Check,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Compass,
  Flower2,
  Heart,
  Home,
  Leaf,
  Mail,
  Menu,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Share2,
  Snowflake,
  Sparkles,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { InspectorConfig, WidgetColorRole, WidgetCornerOverride } from '../utils/m3Catalog';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  SEASONAL_ANIMATION_PRESETS,
  SeasonalAnimationId,
  WEATHER_ANIMATION_PRESETS,
  resolveSeasonalMeta,
} from '../utils/seasonalAnimations';
import { LiveWeatherSyncResult } from '../utils/liveWeatherAndDevices';
import { LiveWeatherSyncBar } from './LiveWeatherSyncBar';
import { SeasonalTextBoxEffect } from './SeasonalTextBoxEffect';

interface M3InteractiveWidgetsProps {
  config: InspectorConfig;
  onChangeConfig?: (next: InspectorConfig) => void;
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  onTriggerSnackbar: (message: string) => void;
}

function getRolePalette(role: WidgetColorRole, scheme: M3ColorScheme) {
  switch (role) {
    case 'secondary':
      return {
        solid: scheme.secondary,
        onSolid: scheme.onSecondary,
        container: scheme.secondaryContainer,
        onContainer: scheme.onSecondaryContainer,
      };
    case 'tertiary':
      return {
        solid: scheme.tertiary,
        onSolid: scheme.onTertiary,
        container: scheme.tertiaryContainer,
        onContainer: scheme.onTertiaryContainer,
      };
    case 'primary':
    default:
      return {
        solid: scheme.primary,
        onSolid: scheme.onPrimary,
        container: scheme.primaryContainer,
        onContainer: scheme.onPrimaryContainer,
      };
  }
}

function resolveCorner(override: WidgetCornerOverride, fallback: string): string {
  switch (override) {
    case 'sharp':
      return '4px';
    case 'medium':
      return '12px';
    case 'pill':
      return '9999px';
    case 'inherit':
    default:
      return fallback;
  }
}

export function M3InteractiveWidgets({
  config,
  onChangeConfig,
  scheme,
  shapes,
  onTriggerSnackbar,
}: M3InteractiveWidgetsProps) {
  const [checkedSwitch, setCheckedSwitch] = useState(true);
  const [segmentedChoice, setSegmentedChoice] = useState('Day');
  const [multiChoice, setMultiChoice] = useState<string[]>(['Design']);
  const [activeTab, setActiveTab] = useState(0);
  const [navIndex, setNavIndex] = useState(0);
  const [sliderVal, setSliderVal] = useState(64);
  const [textInput, setTextInput] = useState('Material You');
  const [textFocused, setTextFocused] = useState(false);
  const [textPulse, setTextPulse] = useState(0);
  const [selectedDay, setSelectedDay] = useState(17);
  const [radioChoice, setRadioChoice] = useState('adaptive');
  const [checkStates, setCheckStates] = useState([true, false, true]);
  const [selectedChips, setSelectedChips] = useState<string[]>(['Compose', 'Dynamic']);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [autoWeatherCycle, setAutoWeatherCycle] = useState(false);
  const [liveWeather, setLiveWeather] = useState<LiveWeatherSyncResult | null>(null);

  useEffect(() => {
    if (!autoWeatherCycle || !onChangeConfig || config.componentId !== 'text-fields') return;
    const weatherIds = WEATHER_ANIMATION_PRESETS.map((w) => w.id);
    const id = window.setInterval(() => {
      const currentIdx = weatherIds.indexOf(config.seasonalAnimation ?? 'none');
      const nextWeather = weatherIds[(currentIdx + 1) % weatherIds.length];
      onChangeConfig({ ...config, seasonalAnimation: nextWeather });
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoWeatherCycle, config, onChangeConfig]);

  const role = getRolePalette(config.colorRole, scheme);
  const btnRadius = resolveCorner(config.cornerOverride, '9999px');
  const cardRadius = resolveCorner(config.cornerOverride, shapes.large);
  const label = config.customLabel.trim() || 'Continue';
  const disabledOpacity = config.enabled ? 1 : 0.42;

  switch (config.componentId) {
    case 'buttons': {
      const variants = ['Filled', 'Filled Tonal', 'Outlined', 'Elevated', 'Text'];
      return (
        <div className="flex flex-wrap items-center justify-center gap-3" style={{ opacity: disabledOpacity }}>
          {variants.map((variant) => {
            const isActive = config.variant === variant;
            const style =
              variant === 'Filled'
                ? { backgroundColor: role.solid, color: role.onSolid }
                : variant === 'Filled Tonal'
                  ? { backgroundColor: role.container, color: role.onContainer }
                  : variant === 'Outlined'
                    ? { border: `1px solid ${scheme.outline}`, color: role.solid, backgroundColor: 'transparent' }
                    : variant === 'Elevated'
                      ? { backgroundColor: scheme.surfaceContainerLow, color: role.solid, boxShadow: '0 2px 6px rgba(0,0,0,0.12)' }
                      : { color: role.solid, backgroundColor: 'transparent' };

            return (
              <button
                key={variant}
                type="button"
                disabled={!config.enabled}
                onClick={() => onTriggerSnackbar(`${variant}: ${label}`)}
                className="h-10 px-5 text-sm font-medium inline-flex items-center gap-2 m3-spring-fast m3-spring-press hover:scale-[1.03] cursor-pointer"
                style={{
                  borderRadius: btnRadius,
                  outline: isActive ? `2px dashed ${scheme.outline}` : undefined,
                  outlineOffset: isActive ? '3px' : undefined,
                  ...style,
                }}
              >
                {config.withIcon && <Check className="w-4 h-4" />}
                <span>{variant === config.variant ? label : variant}</span>
              </button>
            );
          })}
        </div>
      );
    }

    case 'icon-buttons':
      return (
        <div className="flex items-center justify-center gap-4" style={{ opacity: disabledOpacity }}>
          {[
            { name: 'Standard', bg: 'transparent', fg: scheme.onSurfaceVariant, border: 'none' },
            { name: 'Filled', bg: role.solid, fg: role.onSolid, border: 'none' },
            { name: 'Tonal', bg: role.container, fg: role.onContainer, border: 'none' },
            { name: 'Outlined', bg: 'transparent', fg: scheme.onSurfaceVariant, border: `1px solid ${scheme.outline}` },
          ].map((item) => (
            <button
              key={item.name}
              type="button"
              disabled={!config.enabled}
              aria-label={item.name}
              onClick={() => onTriggerSnackbar(`${item.name} IconButton tapped`)}
              className="w-11 h-11 flex items-center justify-center m3-spring m3-spring-press hover:scale-105 cursor-pointer"
              style={{
                borderRadius: resolveCorner(config.cornerOverride, '9999px'),
                backgroundColor: item.bg,
                color: item.fg,
                border: item.border,
              }}
            >
              <Heart className="w-5 h-5" />
            </button>
          ))}
        </div>
      );

    case 'fab': {
      const sizeClass =
        config.variant === 'Small'
          ? 'w-10 h-10'
          : config.variant === 'Large'
            ? 'w-20 h-20'
            : config.variant === 'Extended'
              ? 'h-14 px-5'
              : 'w-14 h-14';
      return (
        <div className="flex items-center justify-center gap-4" style={{ opacity: disabledOpacity }}>
          <button
            type="button"
            disabled={!config.enabled}
            onClick={() => onTriggerSnackbar(`${config.variant} FAB pressed`)}
            className={`${sizeClass} inline-flex items-center justify-center gap-2.5 shadow-md m3-spring m3-spring-press hover:scale-105 cursor-pointer`}
            style={{
              backgroundColor: role.container,
              color: role.onContainer,
              borderRadius: resolveCorner(
                config.cornerOverride,
                config.variant === 'Large' ? shapes.extraLarge : shapes.large,
              ),
            }}
          >
            <Plus className={config.variant === 'Large' ? 'w-7 h-7' : 'w-5 h-5'} />
            {config.variant === 'Extended' && (
              <span className="text-sm font-medium">{label}</span>
            )}
          </button>
        </div>
      );
    }

    case 'segmented-buttons': {
      const opts = ['Day', 'Week', 'Month'];
      const isMulti = config.variant === 'Multi Choice';
      return (
        <div
          className="inline-flex overflow-hidden border"
          style={{
            borderColor: scheme.outline,
            borderRadius: resolveCorner(config.cornerOverride, '9999px'),
            opacity: disabledOpacity,
          }}
        >
          {opts.map((opt, idx) => {
            const active = isMulti ? multiChoice.includes(opt) : segmentedChoice === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={!config.enabled}
                onClick={() => {
                  if (isMulti) {
                    setMultiChoice((prev) =>
                      prev.includes(opt) ? prev.filter((p) => p !== opt) : [...prev, opt],
                    );
                  } else {
                    setSegmentedChoice(opt);
                  }
                }}
                className="h-10 px-4 text-xs font-medium inline-flex items-center gap-1.5 m3-spring-fast m3-spring-press cursor-pointer"
                style={{
                  borderLeft: idx > 0 ? `1px solid ${scheme.outline}` : undefined,
                  backgroundColor: active ? role.container : 'transparent',
                  color: active ? role.onContainer : scheme.onSurface,
                }}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                {opt}
              </button>
            );
          })}
        </div>
      );
    }

    case 'cards':
      return (
        <div
          className="w-full max-w-sm overflow-hidden"
          style={{
            borderRadius: cardRadius,
            backgroundColor:
              config.variant === 'Filled'
                ? scheme.surfaceContainerHighest
                : config.variant === 'Outlined'
                  ? scheme.surface
                  : scheme.surfaceContainerLow,
            border: config.variant === 'Outlined' ? `1px solid ${scheme.outlineVariant}` : undefined,
            boxShadow:
              config.variant === 'Elevated' ? '0 6px 20px rgba(0,0,0,0.12)' : undefined,
            color: scheme.onSurface,
            opacity: disabledOpacity,
          }}
        >
          <img
            src="/src/assets/images/m3_card_architecture_1797510072076.jpg"
            alt="Architectural concrete facade"
            className="w-full h-36 object-cover"
          />
          <div className="p-4 space-y-3">
            <div>
              <h4 className="font-display text-base font-semibold">{label}</h4>
              <p className="text-xs mt-1" style={{ color: scheme.onSurfaceVariant }}>
                {config.variant} surface container mapped dynamically from your active seed.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => onTriggerSnackbar('Saved card preset')}
                className="px-4 h-9 text-xs font-medium cursor-pointer"
                style={{
                  borderRadius: btnRadius,
                  backgroundColor: role.solid,
                  color: role.onSolid,
                }}
              >
                Explore
              </button>
            </div>
          </div>
        </div>
      );

    case 'dialogs':
      return (
        <div className="w-full max-w-sm space-y-3">
          {!dialogOpen ? (
            <div
              className="p-5 space-y-4"
              style={{
                backgroundColor: scheme.surfaceContainerHigh,
                color: scheme.onSurface,
                borderRadius: resolveCorner(config.cornerOverride, shapes.extraLarge),
              }}
            >
              {config.variant === 'Hero Icon' && (
                <div className="flex justify-center">
                  <Sparkles className="w-6 h-6" style={{ color: role.solid }} />
                </div>
              )}
              <div className={config.variant === 'Hero Icon' ? 'text-center' : ''}>
                <h4 className="font-display text-base font-semibold">Apply {label}?</h4>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: scheme.onSurfaceVariant }}>
                  Updates MaterialTheme color roles and shape geometry across every Compose destination.
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="px-3 h-9 text-xs font-medium cursor-pointer"
                  style={{ color: role.solid }}
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerSnackbar('Dialog confirmed')}
                  className="px-4 h-9 text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: role.solid, color: role.onSolid, borderRadius: btnRadius }}
                >
                  Confirm
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="mx-auto block px-4 h-9 text-xs font-medium cursor-pointer"
              style={{ backgroundColor: role.container, color: role.onContainer, borderRadius: btnRadius }}
            >
              Reopen AlertDialog Preview
            </button>
          )}
        </div>
      );

    case 'bottom-sheet':
      return (
        <div
          className="w-full max-w-sm p-5 pt-3 space-y-3 shadow-lg"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            color: scheme.onSurface,
            borderTopLeftRadius: shapes.extraLarge,
            borderTopRightRadius: shapes.extraLarge,
            borderBottomLeftRadius: shapes.medium,
            borderBottomRightRadius: shapes.medium,
          }}
        >
          <div
            className="w-9 h-1 rounded-full mx-auto opacity-40"
            style={{ backgroundColor: scheme.onSurfaceVariant }}
          />
          <div className="text-sm font-semibold">{label}</div>
          {['Share Theme Tokens', 'Export Compose ZIP', 'Inspect Dark Contrast'].map((row) => (
            <button
              key={row}
              type="button"
              onClick={() => onTriggerSnackbar(row)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium hover:opacity-85 cursor-pointer"
              style={{ backgroundColor: scheme.surfaceContainerHigh }}
            >
              <span>{row}</span>
              <Share2 className="w-3.5 h-3.5" style={{ color: role.solid }} />
            </button>
          ))}
        </div>
      );

    case 'list-items':
      return (
        <div
          className="w-full max-w-md divide-y overflow-hidden"
          style={{
            backgroundColor: scheme.surface,
            color: scheme.onSurface,
            borderRadius: cardRadius,
            border: `1px solid ${scheme.outlineVariant}`,
          }}
        >
          {[
            { initials: 'EV', title: 'Elena Vance', sub: 'Updated M3 tonal palettes for Pixel Fold' },
            { initials: 'MK', title: 'Marcus Kim', sub: 'Verified 48dp touch compliance across tabs' },
          ].map((item) => (
            <div
              key={item.initials}
              className="flex items-center gap-3.5 p-3.5"
              style={{ borderColor: scheme.outlineVariant }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ backgroundColor: role.container, color: role.onContainer }}
              >
                {item.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{item.title}</div>
                <div className="text-xs truncate" style={{ color: scheme.onSurfaceVariant }}>
                  {item.sub}
                </div>
              </div>
              <Bookmark className="w-4 h-4 shrink-0" style={{ color: role.solid }} />
            </div>
          ))}
        </div>
      );

    case 'navigation-bar':
      return (
        <div
          className="w-full max-w-md px-3 py-2.5 flex items-center justify-around"
          style={{
            backgroundColor: scheme.surfaceContainer,
            color: scheme.onSurface,
            borderRadius: cardRadius,
          }}
        >
          {[
            { label: 'Home', icon: Home, badge: config.variant === 'With Badges' ? '3' : null },
            { label: 'Explore', icon: Compass, badge: null },
            { label: 'Alerts', icon: Bell, badge: config.variant === 'With Badges' ? '12' : null },
            { label: 'Settings', icon: Settings, badge: null },
          ].map((dest, i) => {
            const Icon = dest.icon;
            const active = navIndex === i;
            return (
              <button
                key={dest.label}
                type="button"
                onClick={() => setNavIndex(i)}
                className="flex flex-col items-center gap-1 min-w-[64px] cursor-pointer"
              >
                <span
                  className="relative w-14 h-8 rounded-full flex items-center justify-center m3-spring"
                  style={{
                    backgroundColor: active ? role.container : 'transparent',
                    color: active ? role.onContainer : scheme.onSurfaceVariant,
                  }}
                >
                  <Icon className="w-4 h-4" />
                  {dest.badge && (
                    <span
                      className="absolute -top-0.5 right-2 px-1.5 min-w-[16px] h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
                      style={{ backgroundColor: scheme.error, color: scheme.onError }}
                    >
                      {dest.badge}
                    </span>
                  )}
                </span>
                <span className="text-[11px] font-medium">{dest.label}</span>
              </button>
            );
          })}
        </div>
      );

    case 'top-app-bar':
      return (
        <div
          className="w-full max-w-md px-3 h-14 flex items-center justify-between"
          style={{
            backgroundColor: scheme.surfaceContainer,
            color: scheme.onSurface,
            borderRadius: cardRadius,
          }}
        >
          <button type="button" className="p-2" aria-label="Back">
            {config.variant === 'Center Aligned' ? (
              <Menu className="w-5 h-5" />
            ) : (
              <ArrowLeft className="w-5 h-5" />
            )}
          </button>
          <div
            className={`text-base font-medium truncate ${
              config.variant === 'Center Aligned' ? 'text-center flex-1' : 'flex-1 ml-2'
            }`}
          >
            {label}
          </div>
          <div className="flex items-center gap-1">
            <Search className="w-5 h-5" />
            <MoreVertical className="w-5 h-5 ml-2" />
          </div>
        </div>
      );

    case 'tabs':
      return (
        <div
          className="w-full max-w-md grid grid-cols-3 border-b"
          style={{
            backgroundColor: scheme.surface,
            borderColor: scheme.outlineVariant,
            borderRadius: shapes.medium,
          }}
        >
          {['Overview', 'Specs', 'Tokens'].map((tab, idx) => {
            const active = activeTab === idx;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(idx)}
                className="relative py-3 text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer"
                style={{ color: active ? role.solid : scheme.onSurfaceVariant }}
              >
                <span>{tab}</span>
                {active && (
                  <span
                    className="absolute bottom-0 h-0.5 w-12 rounded-full animate-m3-enter"
                    style={{ backgroundColor: role.solid }}
                  />
                )}
              </button>
            );
          })}
        </div>
      );

    case 'switches':
      return (
        <div className="flex items-center gap-4" style={{ opacity: disabledOpacity }}>
          <button
            type="button"
            role="switch"
            aria-checked={checkedSwitch}
            disabled={!config.enabled}
            onClick={() => setCheckedSwitch((v) => !v)}
            className="w-14 h-8 rounded-full p-1 m3-spring flex items-center cursor-pointer"
            style={{
              backgroundColor: checkedSwitch ? role.solid : scheme.surfaceContainerHighest,
              border: checkedSwitch ? 'none' : `2px solid ${scheme.outline}`,
              justifyContent: checkedSwitch ? 'flex-end' : 'flex-start',
            }}
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shadow-xs m3-spring"
              style={{
                backgroundColor: checkedSwitch ? role.onSolid : scheme.outline,
                color: checkedSwitch ? role.solid : scheme.surface,
                transform: checkedSwitch ? 'scale(1)' : 'scale(0.8)',
              }}
            >
              {config.withIcon && (checkedSwitch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3 h-3" />)}
            </span>
          </button>
          <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            {label}: {checkedSwitch ? 'Enabled' : 'Disabled'}
          </span>
        </div>
      );

    case 'checkboxes-radios':
      return config.variant === 'RadioGroup' ? (
        <div className="space-y-2 w-full max-w-xs">
          {[
            { id: 'adaptive', text: 'Adaptive Dynamic Color' },
            { id: 'static', text: 'Baseline Static Tokens' },
          ].map((opt) => {
            const active = radioChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRadioChoice(opt.id)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl cursor-pointer"
                style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
              >
                <span
                  className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                  style={{ borderColor: active ? role.solid : scheme.outline }}
                >
                  {active && (
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: role.solid }} />
                  )}
                </span>
                <span className="text-xs font-medium">{opt.text}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2 w-full max-w-xs">
          {['Dark Scheme', 'High Contrast', 'Shape Tokens'].map((item, idx) => (
            <label
              key={item}
              className="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
            >
              <input
                type="checkbox"
                checked={checkStates[idx]}
                onChange={() =>
                  setCheckStates((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                }
                className="w-4 h-4 rounded"
                style={{ accentColor: role.solid }}
              />
              <span className="text-xs font-medium">{item}</span>
            </label>
          ))}
        </div>
      );

    case 'chips':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {['Compose', 'Dynamic', 'Adaptive', 'Kotlin'].map((chip) => {
            const active = selectedChips.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() =>
                  setSelectedChips((prev) =>
                    prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
                  )
                }
                className="h-8 px-3.5 text-xs font-medium inline-flex items-center gap-1.5 border m3-spring-fast m3-spring-press cursor-pointer"
                style={{
                  borderRadius: resolveCorner(config.cornerOverride, shapes.small),
                  backgroundColor: active ? role.container : 'transparent',
                  color: active ? role.onContainer : scheme.onSurfaceVariant,
                  borderColor: active ? 'transparent' : scheme.outline,
                }}
              >
                {active && <Check className="w-3.5 h-3.5" />}
                {chip}
              </button>
            );
          })}
        </div>
      );

    case 'sliders':
      return (
        <div className="w-full max-w-sm space-y-2">
          <div className="flex justify-between text-xs font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
            <span>{label}</span>
            <span>{sliderVal}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={config.variant === 'Discrete' ? 10 : 1}
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: role.solid }}
          />
        </div>
      );

    case 'text-fields': {
      const hasError = config.isError;
      const season = config.seasonalAnimation ?? 'none';
      const triggerMode = config.seasonalTrigger ?? 'always';
      const seasonMeta = resolveSeasonalMeta(season);
      const effectActive =
        season !== 'none' &&
        config.enabled &&
        (triggerMode === 'always' || textFocused);
      const isScenicActive = effectActive;
      const borderColor = hasError
        ? scheme.error
        : isScenicActive
          ? seasonMeta.frostedBorder
          : role.solid;
      const boxRadius =
        config.cornerOverride === 'inherit' && season !== 'none'
          ? '24px'
          : resolveCorner(config.cornerOverride, shapes.extraSmall);
      const labelColor = hasError
        ? isScenicActive
          ? '#FCA5A5'
          : scheme.error
        : isScenicActive
          ? seasonMeta.badgeTextHex
          : role.solid;
      const inputTextColor = isScenicActive ? seasonMeta.foregroundHex : scheme.onSurface;

      const renderSeasonBtnIcon = (id: SeasonalAnimationId) => {
        switch (id) {
          case 'winter-snow':
            return <Snowflake className="w-3.5 h-3.5" />;
          case 'spring-blossom':
            return <Flower2 className="w-3.5 h-3.5" />;
          case 'summer-sunshine':
            return <Sun className="w-3.5 h-3.5" />;
          case 'autumn-leaves':
            return <Leaf className="w-3.5 h-3.5" />;
          case 'holiday-sparkles':
            return <Sparkles className="w-3.5 h-3.5" />;
          case 'weather-rain':
            return <CloudRain className="w-3.5 h-3.5" />;
          case 'weather-thunder':
            return <CloudLightning className="w-3.5 h-3.5" />;
          case 'weather-sunny':
            return <CloudSun className="w-3.5 h-3.5" />;
          case 'weather-fog':
            return <CloudFog className="w-3.5 h-3.5" />;
          case 'weather-wind':
            return <Wind className="w-3.5 h-3.5" />;
          case 'none':
          default:
            return <X className="w-3.5 h-3.5" />;
        }
      };

      return (
        <div className="w-full max-w-md space-y-3" style={{ opacity: disabledOpacity }}>
          <div
            className={`relative overflow-hidden transition-all ${
              season !== 'none' ? 'px-4 py-3.5 min-h-[92px] shadow-md' : 'px-3.5 py-2.5'
            }`}
            style={{
              backgroundColor:
                config.variant === 'Filled' ? scheme.surfaceContainerHighest : scheme.surface,
              borderStyle: 'solid',
              borderColor,
              borderTopWidth: config.variant === 'Outlined' || isScenicActive ? '1.5px' : '0px',
              borderRightWidth: config.variant === 'Outlined' || isScenicActive ? '1.5px' : '0px',
              borderLeftWidth: config.variant === 'Outlined' || isScenicActive ? '1.5px' : '0px',
              borderBottomWidth: config.variant === 'Outlined' || isScenicActive ? '1.5px' : '2px',
              borderRadius: boxRadius,
            }}
          >
            <SeasonalTextBoxEffect
              season={season}
              active={effectActive}
              pulseCount={textPulse}
            />
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="interactive-m3-textbox"
                  className="block text-[11px] font-medium"
                  style={{ color: labelColor }}
                >
                  {label}
                </label>
                {season !== 'none' && (
                  <span
                    className="text-[10px] font-mono font-medium"
                    style={{ color: labelColor }}
                  >
                    {seasonMeta.shortLabel}
                    {triggerMode === 'focus-or-type' && !textFocused ? ' (Focus to play)' : ''}
                  </span>
                )}
              </div>
              <input
                id="interactive-m3-textbox"
                type="text"
                disabled={!config.enabled}
                value={textInput}
                onFocus={() => setTextFocused(true)}
                onBlur={() => setTextFocused(false)}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  setTextPulse((c) => c + 1);
                }}
                placeholder="Type here to test seasonal animation..."
                className={`w-full bg-transparent text-sm outline-none mt-1.5 ${
                  isScenicActive ? 'placeholder:text-white/60 font-medium' : ''
                }`}
                style={{ color: inputTextColor }}
              />
            </div>
          </div>

          <p
            className="text-[11px] px-1"
            style={{ color: hasError ? scheme.error : scheme.onSurfaceVariant }}
          >
            {hasError
              ? 'Required field cannot be empty'
              : season === 'none'
                ? 'Synced with MaterialTheme.colorScheme'
                : seasonMeta.description}
          </p>

          {onChangeConfig && (
            <div className="pt-1 space-y-2.5">
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                Quick Seasonal Text Box Animation
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {SEASONAL_ANIMATION_PRESETS.map((preset) => {
                  const active = season === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setAutoWeatherCycle(false);
                        onChangeConfig({ ...config, seasonalAnimation: preset.id });
                        onTriggerSnackbar(
                          preset.id === 'none'
                            ? 'Cleared text box animation'
                            : `Applied ${preset.label} to text box`,
                        );
                      }}
                      className={`h-8 px-2 rounded-lg border text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        active
                          ? 'border-transparent shadow-xs'
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                      }`}
                      style={
                        active
                          ? { backgroundColor: role.container, color: role.onContainer }
                          : undefined
                      }
                    >
                      {renderSeasonBtnIcon(preset.id)}
                      <span className="truncate">{preset.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                  Simulate Weather in Text Box
                </span>
                <button
                  type="button"
                  aria-pressed={autoWeatherCycle}
                  onClick={() => {
                    const next = !autoWeatherCycle;
                    setAutoWeatherCycle(next);
                    if (next && !season.startsWith('weather-')) {
                      onChangeConfig({ ...config, seasonalAnimation: 'weather-rain' });
                    }
                    onTriggerSnackbar(
                      next
                        ? 'Live Weather Cycle started'
                        : 'Live Weather Cycle paused',
                    );
                  }}
                  className={`h-6 px-2 rounded-md border text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    autoWeatherCycle
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                  }`}
                  style={
                    autoWeatherCycle
                      ? { backgroundColor: role.solid, color: role.onSolid }
                      : undefined
                  }
                >
                  <RefreshCw className={`w-3 h-3 ${autoWeatherCycle ? 'animate-spin' : ''}`} />
                  {autoWeatherCycle ? 'Cycling Weather' : 'Auto Cycle'}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {WEATHER_ANIMATION_PRESETS.map((preset) => {
                  const active = season === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setAutoWeatherCycle(false);
                        onChangeConfig({ ...config, seasonalAnimation: preset.id });
                        onTriggerSnackbar(`Simulating ${preset.label} in text box`);
                      }}
                      className={`h-8 px-2 rounded-lg border text-[11px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        active
                          ? 'border-transparent shadow-xs'
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                      }`}
                      style={
                        active
                          ? { backgroundColor: role.container, color: role.onContainer }
                          : undefined
                      }
                    >
                      {renderSeasonBtnIcon(preset.id)}
                      <span className="truncate">{preset.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <LiveWeatherSyncBar
                scheme={scheme}
                liveWeather={liveWeather}
                onSyncedWeather={(result) => {
                  setAutoWeatherCycle(false);
                  setLiveWeather(result);
                  onChangeConfig({ ...config, seasonalAnimation: result.mappedEffect });
                }}
                onTriggerSnackbar={onTriggerSnackbar}
              />
            </div>
          )}
        </div>
      );
    }

    case 'date-picker':
      return (
        <div
          className="w-full max-w-xs p-4 space-y-3"
          style={{
            backgroundColor: scheme.surfaceContainerHigh,
            color: scheme.onSurface,
            borderRadius: cardRadius,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: scheme.onSurfaceVariant }}>
              December 2026
            </span>
            <Calendar className="w-4 h-4" style={{ color: role.solid }} />
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
            {Array.from({ length: 14 }).map((_, i) => {
              const day = i + 10;
              const selected = day === selectedDay;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className="h-8 w-8 rounded-full mx-auto flex items-center justify-center font-medium m3-spring-fast m3-spring-press cursor-pointer"
                  style={{
                    backgroundColor: selected ? role.solid : 'transparent',
                    color: selected ? role.onSolid : scheme.onSurface,
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      );

    case 'progress':
      return config.variant === 'Circular' ? (
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-full border-4 animate-spin"
            style={{
              borderTopColor: role.solid,
              borderRightColor: scheme.surfaceContainerHighest,
              borderBottomColor: scheme.surfaceContainerHighest,
              borderLeftColor: scheme.surfaceContainerHighest,
            }}
          />
          <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            Syncing Gradle Compose BOM...
          </span>
        </div>
      ) : (
        <div className="w-full max-w-sm space-y-2">
          <div className="flex justify-between text-xs font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
            <span>{label}</span>
            <span>68%</span>
          </div>
          <div
            className="h-2 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: scheme.surfaceContainerHighest }}
          >
            <div className="h-full w-[68%] rounded-full" style={{ backgroundColor: role.solid }} />
          </div>
        </div>
      );

    case 'badges':
      return (
        <div className="flex items-center justify-center gap-6">
          <div className="relative p-3 rounded-2xl" style={{ backgroundColor: scheme.surfaceContainer }}>
            <Mail className="w-6 h-6" style={{ color: scheme.onSurface }} />
            <span
              className="absolute -top-1 -right-1 px-1.5 min-w-[20px] h-5 rounded-full text-[11px] font-bold flex items-center justify-center"
              style={{ backgroundColor: scheme.error, color: scheme.onError }}
            >
              {config.variant === 'Small Dot' ? '' : '8'}
            </span>
          </div>
        </div>
      );

    case 'snackbar':
      return (
        <div
          className="w-full max-w-sm px-4 py-3 flex items-center justify-between gap-3 shadow-md"
          style={{
            backgroundColor: scheme.inverseSurface,
            color: scheme.inverseOnSurface,
            borderRadius: shapes.extraSmall,
          }}
        >
          <span className="text-xs font-medium">{label} updated across theme</span>
          {config.variant === 'With Action' && (
            <button
              type="button"
              onClick={() => onTriggerSnackbar('Undo action triggered')}
              className="text-xs font-semibold cursor-pointer"
              style={{ color: scheme.inversePrimary }}
            >
              Undo
            </button>
          )}
        </div>
      );
  }
}
