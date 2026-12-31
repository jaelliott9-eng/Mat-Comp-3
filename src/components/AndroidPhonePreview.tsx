import { useEffect, useState } from 'react';
import {
  AlarmClock,
  ArrowLeft,
  BatteryCharging,
  Bell,
  Bluetooth,
  Calendar,
  Camera,
  Circle,
  CloudSun,
  Compass,
  Fingerprint,
  Flashlight,
  Home,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Moon,
  Phone,
  QrCode,
  Search,
  Settings,
  Signal,
  Square,
  Sun,
  VolumeX,
  Wallet,
  Wifi,
} from 'lucide-react';
import {
  AndroidClockAndSystemConfig,
  AndroidPreviewSurface,
  LockShortcutKind,
  formatClockParts,
  getAppIconRadius,
  getClockFontClass,
  resolveClockAccentColor,
} from '../utils/androidCustomizer';
import { M3ColorScheme } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';
import { WALLPAPER_PRESETS } from '../utils/wallpaperExtractor';
import { SeasonalTextBoxEffect } from './SeasonalTextBoxEffect';

interface AndroidPhonePreviewProps {
  config: AndroidClockAndSystemConfig;
  scheme: M3ColorScheme;
  surface: AndroidPreviewSurface;
  onChangeSurface: (surface: AndroidPreviewSurface) => void;
  onTriggerSnackbar: (message: string) => void;
  gridWidgets?: MaterialYouWidgetConfig[];
  typographyConfig?: TypographyMotionConfig;
}

function renderShortcutIcon(kind: LockShortcutKind) {
  switch (kind) {
    case 'flashlight':
      return Flashlight;
    case 'camera':
      return Camera;
    case 'wallet':
      return Wallet;
    case 'qr':
      return QrCode;
    case 'mute':
      return VolumeX;
    case 'home':
      return Home;
    case 'none':
      return null;
  }
}

const SHORTCUT_LABELS: Record<LockShortcutKind, string> = {
  none: 'None',
  flashlight: 'Flashlight',
  camera: 'Camera',
  wallet: 'Wallet',
  qr: 'QR Scanner',
  mute: 'Mute Ring',
  home: 'Device Controls',
};

const LAUNCHER_APPS = [
  { id: 'phone', label: 'Phone', icon: Phone, vividBg: '#16A34A' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, vividBg: '#2563EB' },
  { id: 'camera', label: 'Camera', icon: Camera, vividBg: '#374151' },
  { id: 'photos', label: 'Photos', icon: ImageIcon, vividBg: '#E11D48' },
  { id: 'maps', label: 'Maps', icon: Compass, vividBg: '#0D9488' },
  { id: 'calendar', label: 'Calendar', icon: Calendar, vividBg: '#4F46E5' },
  { id: 'alarm', label: 'Clock', icon: AlarmClock, vividBg: '#D97706' },
  { id: 'settings', label: 'Settings', icon: Settings, vividBg: '#52525B' },
];

export function AndroidPhonePreview({
  config,
  scheme,
  surface,
  onChangeSurface,
  onTriggerSnackbar,
  gridWidgets,
  typographyConfig,
}: AndroidPhonePreviewProps) {
  const [now, setNow] = useState(() => new Date());
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [qsTiles, setQsTiles] = useState({
    wifi: true,
    bluetooth: true,
    dnd: false,
    flashlight: false,
  });
  const [brightness, setBrightness] = useState(74);
  const [dismissedNotifs, setDismissedNotifs] = useState<string[]>([]);

  useEffect(() => {
    if (!config.useLiveClock && !config.showSeconds) return;
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [config.useLiveClock, config.showSeconds]);

  const parts = formatClockParts(now, config.use24Hour, config.useLiveClock);
  const isAod = surface === 'aod';
  const fontClass = getClockFontClass(config.clockFont);
  const resolvedClockFontId =
    config.clockStudioFont && config.clockStudioFont !== 'inherit'
      ? config.clockStudioFont
      : typographyConfig?.clockFont;
  const clockFontStack = resolvedClockFontId
    ? resolveFontStack(resolvedClockFontId, typographyConfig?.customFontName)
    : undefined;
  const resolvedLauncherFontId =
    config.launcherFont && config.launcherFont !== 'inherit'
      ? config.launcherFont
      : typographyConfig?.labelFont;
  const launcherFontStack = resolvedLauncherFontId
    ? resolveFontStack(resolvedLauncherFontId, typographyConfig?.customFontName)
    : undefined;
  const displayFontStack = typographyConfig
    ? resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName)
    : undefined;
  const clockColor = resolveClockAccentColor(config.clockColorToken, scheme, isAod);
  const presetWallpaper = WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId);
  const customWallpaperSrc =
    config.wallpaperId === 'custom' && config.customWallpaperUrl ? config.customWallpaperUrl : null;
  const activeWallpaperSrc = customWallpaperSrc ?? presetWallpaper?.imageUrl ?? null;
  const activeWallpaperAlt = customWallpaperSrc
    ? 'Custom uploaded wallpaper'
    : presetWallpaper?.title ?? 'Tonal mesh backdrop';
  const homeWidgets = (gridWidgets ?? []).filter((w) => w.visible).slice(0, 2);

  const alignClass =
    config.clockAlignment === 'left'
      ? 'items-start text-left'
      : config.clockAlignment === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';

  const iconRadius = getAppIconRadius(config.appIconShape);
  const tileRadiusClass = config.quickSettingsTileShape === 'pill' ? 'rounded-full' : 'rounded-2xl';
  const activeNotifs = [
    {
      id: 'n1',
      app: 'Messages · 2m',
      title: 'Elena Vance',
      body: 'Updated Material You lock clock tokens for review.',
    },
    {
      id: 'n2',
      app: 'System UI · Now',
      title: 'Pixel Feature Drop',
      body: 'Adaptive wallpaper contrast & dynamic clock enabled.',
    },
  ].filter((n) => !dismissedNotifs.includes(n.id));

  const renderDateAndComplications = () => {
    const dateLabel =
      config.dateFormat === 'full'
        ? parts.dateFull
        : config.dateFormat === 'compact'
          ? parts.dateCompact
          : null;

    if (!dateLabel && !config.showWeatherComplication && !config.showNextAlarm) {
      return null;
    }

    return (
      <div
        className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium ${
          config.clockAlignment === 'left'
            ? 'justify-start'
            : config.clockAlignment === 'right'
              ? 'justify-end'
              : 'justify-center'
        }`}
        style={{
          color: isAod ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.92)',
          fontSize: `${Math.round(12 * config.systemFontScale)}px`,
        }}
      >
        {dateLabel && <span>{dateLabel}</span>}
        {config.showWeatherComplication && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            {dateLabel && <span aria-hidden="true">·</span>}
            <CloudSun className="w-3.5 h-3.5 shrink-0" />
            <span>68°F</span>
          </span>
        )}
        {config.showNextAlarm && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            {(dateLabel || config.showWeatherComplication) && <span aria-hidden="true">·</span>}
            <AlarmClock className="w-3.5 h-3.5 shrink-0" />
            <span>{config.alarmText}</span>
          </span>
        )}
      </div>
    );
  };

  const renderClockFace = () => {
    const hourAngle = ((parts.hours24 % 12) + parts.minutes / 60) * 30;
    const minuteAngle = (parts.minutes + parts.seconds / 60) * 6;
    const secondAngle = parts.seconds * 6;

    switch (config.clockStyle) {
      case 'stacked':
        return (
          <div className={`flex flex-col ${alignClass} select-none`}>
            <div
              className={`${fontClass} leading-[0.86] tabular-nums tracking-tight`}
              style={{
                color: clockColor,
                fontSize: `${Math.round(74 * config.clockScale)}px`,
                fontWeight: config.clockWeight,
                fontFamily: clockFontStack,
                textShadow: isAod ? 'none' : '0 4px 18px rgba(0,0,0,0.28)',
              }}
            >
              <div>{parts.hoursStr}</div>
              <div>{parts.minutesStr}</div>
            </div>
            {(config.showSeconds || parts.meridiem) && (
              <div
                className="mt-1.5 text-xs font-mono tabular-nums tracking-wide opacity-85"
                style={{ color: clockColor }}
              >
                {[config.showSeconds ? `${parts.secondsStr}s` : null, parts.meridiem || null]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            )}
          </div>
        );

      case 'inline':
        return (
          <div className={`flex flex-col ${alignClass} select-none`}>
            <div
              className={`${fontClass} leading-none tabular-nums tracking-tight flex items-baseline gap-1`}
              style={{
                color: clockColor,
                fontSize: `${Math.round(60 * config.clockScale)}px`,
                fontWeight: config.clockWeight,
                fontFamily: clockFontStack,
                textShadow: isAod ? 'none' : '0 4px 18px rgba(0,0,0,0.28)',
              }}
            >
              <span>
                {parts.hoursStr}:{parts.minutesStr}
              </span>
              {config.showSeconds && (
                <span className="text-xl font-mono opacity-80">:{parts.secondsStr}</span>
              )}
              {parts.meridiem && (
                <span className="text-sm font-sans font-semibold opacity-80 ml-1">
                  {parts.meridiem}
                </span>
              )}
            </div>
          </div>
        );

      case 'orbit':
        return (
          <div className={`flex flex-col ${alignClass} gap-2.5 select-none`}>
            <svg
              viewBox="0 0 120 120"
              aria-label={`Analog clock ${parts.hoursStr}:${parts.minutesStr}`}
              className="drop-shadow-md"
              style={{
                width: `${Math.round(142 * config.clockScale)}px`,
                height: `${Math.round(142 * config.clockScale)}px`,
              }}
            >
              <circle
                cx="60"
                cy="60"
                r="54"
                fill={isAod ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.34)'}
                stroke={clockColor}
                strokeWidth="2.5"
                strokeOpacity={isAod ? 0.65 : 0.88}
              />
              {Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const rInner = idx % 3 === 0 ? 42 : 46;
                const rOuter = 50;
                return (
                  <line
                    key={idx}
                    x1={60 + Math.sin(angle) * rInner}
                    y1={60 - Math.cos(angle) * rInner}
                    x2={60 + Math.sin(angle) * rOuter}
                    y2={60 - Math.cos(angle) * rOuter}
                    stroke={clockColor}
                    strokeWidth={idx % 3 === 0 ? 2.4 : 1.3}
                    strokeLinecap="round"
                    strokeOpacity={idx % 3 === 0 ? 0.95 : 0.55}
                  />
                );
              })}
              {/* Hour hand */}
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="30"
                stroke={clockColor}
                strokeWidth="4.2"
                strokeLinecap="round"
                transform={`rotate(${hourAngle} 60 60)`}
              />
              {/* Minute hand */}
              <line
                x1="60"
                y1="60"
                x2="60"
                y2="18"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                transform={`rotate(${minuteAngle} 60 60)`}
              />
              {/* Optional Second sweep */}
              {config.showSeconds && (
                <line
                  x1="60"
                  y1="66"
                  x2="60"
                  y2="14"
                  stroke={scheme.tertiary}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  transform={`rotate(${secondAngle} 60 60)`}
                />
              )}
              <circle cx="60" cy="60" r="3.8" fill={clockColor} />
            </svg>
            <div className="text-xs font-mono tabular-nums opacity-85" style={{ color: clockColor }}>
              {parts.hoursStr}:{parts.minutesStr}
              {config.showSeconds ? `:${parts.secondsStr}` : ''} {parts.meridiem}
            </div>
          </div>
        );

      case 'modular':
        return (
          <div className={`flex flex-col ${alignClass} gap-2 select-none`}>
            <div className="flex items-center gap-2">
              <div
                className={`${fontClass} px-3.5 py-2.5 rounded-3xl tabular-nums leading-none shadow-md`}
                style={{
                  backgroundColor: isAod ? 'rgba(255,255,255,0.1)' : scheme.primaryContainer,
                  color: isAod ? '#FFFFFF' : scheme.onPrimaryContainer,
                  fontSize: `${Math.round(46 * config.clockScale)}px`,
                  fontWeight: config.clockWeight,
                  fontFamily: clockFontStack,
                }}
              >
                {parts.hoursStr}
              </div>
              <div
                className={`${fontClass} px-3.5 py-2.5 rounded-3xl tabular-nums leading-none shadow-md`}
                style={{
                  backgroundColor: isAod ? 'rgba(255,255,255,0.06)' : scheme.tertiaryContainer,
                  color: isAod ? clockColor : scheme.onTertiaryContainer,
                  fontSize: `${Math.round(46 * config.clockScale)}px`,
                  fontWeight: config.clockWeight,
                  fontFamily: clockFontStack,
                }}
              >
                {parts.minutesStr}
              </div>
            </div>
            {(config.showSeconds || parts.meridiem) && (
              <div className="text-xs font-mono tabular-nums" style={{ color: clockColor }}>
                {[config.showSeconds ? `:${parts.secondsStr}` : null, parts.meridiem || null]
                  .filter(Boolean)
                  .join(' ')}
              </div>
            )}
          </div>
        );

      case 'horizon':
        return (
          <div className="w-full rounded-3xl p-4 backdrop-blur-md border border-white/15 bg-black/25 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div
                className={`${fontClass} leading-none tabular-nums`}
                style={{
                  color: clockColor,
                  fontSize: `${Math.round(44 * config.clockScale)}px`,
                  fontWeight: config.clockWeight,
                  fontFamily: clockFontStack,
                }}
              >
                {parts.hoursStr}:{parts.minutesStr}
              </div>
              <div className="text-xs text-white/80 mt-1 tabular-nums">
                {parts.dateFull} {parts.meridiem}
              </div>
            </div>
            <div
              className="px-3 py-2 rounded-2xl text-right shrink-0"
              style={{
                backgroundColor: isAod ? 'rgba(255,255,255,0.08)' : scheme.secondaryContainer,
                color: isAod ? '#FFFFFF' : scheme.onSecondaryContainer,
              }}
            >
              <CloudSun className="w-4 h-4 ml-auto mb-0.5" />
              <div className="text-sm font-bold tabular-nums">68°</div>
            </div>
          </div>
        );
    }
  };

  const renderShortcutButton = (kind: LockShortcutKind, side: 'left' | 'right') => {
    const Icon = renderShortcutIcon(kind);
    if (!Icon) return <div className="w-11 h-11" />;
    const active = side === 'left' && kind === 'flashlight' && flashlightOn;
    return (
      <button
        type="button"
        aria-label={`${side === 'left' ? 'Left' : 'Right'} lock shortcut: ${SHORTCUT_LABELS[kind]}`}
        onClick={() => {
          if (kind === 'flashlight') {
            setFlashlightOn((v) => !v);
            onTriggerSnackbar(`Flashlight ${!flashlightOn ? 'on' : 'off'}`);
          } else {
            onTriggerSnackbar(`Launched ${SHORTCUT_LABELS[kind]}`);
          }
        }}
        className="w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition-transform active:scale-95 cursor-pointer"
        style={{
          backgroundColor: active ? scheme.primary : 'rgba(15, 23, 42, 0.52)',
          color: active ? scheme.onPrimary : '#FFFFFF',
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        <Icon className="w-4 h-4" />
      </button>
    );
  };

  return (
    <div className="flex flex-col items-center gap-3.5">
      {/* Surface Preview Switcher */}
      <div
        role="tablist"
        aria-label="Android screen preview state"
        className="inline-flex max-w-full overflow-x-auto p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
      >
        {(
          [
            { id: 'lockscreen', label: 'Lock' },
            { id: 'homescreen', label: 'Home Screen' },
            { id: 'quick-settings', label: 'Quick Settings' },
            { id: 'aod', label: 'AOD' },
          ] as { id: AndroidPreviewSurface; label: string }[]
        ).map((tab) => {
          const active = surface === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeSurface(tab.id)}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Android Device Chassis */}
      <div
        data-testid="android-clock-preview"
        className="relative w-full max-w-[348px] h-[680px] border-[9px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden flex flex-col justify-between bg-black"
        style={{ borderRadius: `${config.screenCornerRadiusDp + 8}px` }}
      >
        {/* Dynamic Backdrop */}
        {!isAod && (
          <div className="absolute inset-0 pointer-events-none">
            {activeWallpaperSrc ? (
              <img
                src={activeWallpaperSrc}
                alt={activeWallpaperAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{
                  filter: config.wallpaperBlur > 0 ? `blur(${config.wallpaperBlur}px)` : undefined,
                  transform: config.wallpaperBlur > 0 ? 'scale(1.08)' : undefined,
                }}
              />
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background: `radial-gradient(circle at 22% 18%, ${scheme.primary} 0%, transparent 52%), radial-gradient(circle at 80% 72%, ${scheme.tertiary} 0%, transparent 55%), linear-gradient(155deg, ${scheme.surfaceContainerHigh} 0%, ${scheme.primaryContainer} 100%)`,
                }}
              />
            )}
            <div
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(0, 0, 0, ${config.wallpaperDim / 100})` }}
            />
            {config.lockScreenSeason && config.lockScreenSeason !== 'none' && (
              <div className="absolute inset-0 opacity-75">
                <SeasonalTextBoxEffect
                  season={config.lockScreenSeason}
                  active={surface === 'lockscreen' || surface === 'quick-settings'}
                />
              </div>
            )}
          </div>
        )}

        {/* Flashlight beam indicator when toggled */}
        {flashlightOn && !isAod && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 18% 88%, rgba(255,248,220,0.34) 0%, transparent 55%)',
            }}
          />
        )}

        {/* Status Bar + Punch-hole Camera */}
        <div className="relative z-10 px-5 pt-3 pb-1 flex items-center justify-between text-[11px] font-mono tabular-nums text-white">
          <div className="flex items-center gap-1.5">
            {surface === 'quick-settings' || surface === 'homescreen' ? (
              <span>
                {parts.hoursStr}:{parts.minutesStr}
              </span>
            ) : (
              <span>Pixel 5G</span>
            )}
          </div>
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full bg-black border border-neutral-800"
          />
          <div className="flex items-center gap-1.5">
            {config.showStatusConnectivity && (
              <>
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
              </>
            )}
            <BatteryCharging className="w-3.5 h-3.5" />
            {config.showStatusBatteryPercent && <span>88%</span>}
          </div>
        </div>

        {/* Main Viewport Content */}
        {surface === 'homescreen' ? (
          <div
            data-testid="android-homescreen-surface"
            className="relative z-10 flex-1 px-4 pt-3 pb-3 flex flex-col justify-between gap-3 overflow-y-auto"
          >
            {/* Top At-a-Glance + Synced Material You Widgets */}
            <div className="space-y-3">
              <div className="px-1 text-white drop-shadow-xs">
                <div
                  className="font-semibold leading-tight"
                  style={{
                    fontSize: `${Math.round(15 * config.systemFontScale)}px`,
                    fontFamily: displayFontStack,
                  }}
                >
                  {parts.dateFull}
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-white/85 tabular-nums">
                  {config.showWeatherComplication && (
                    <span className="inline-flex items-center gap-1">
                      <CloudSun className="w-3.5 h-3.5" />
                      68°F · Mostly Clear
                    </span>
                  )}
                  {config.showNextAlarm && (
                    <span className="inline-flex items-center gap-1">
                      <AlarmClock className="w-3.5 h-3.5" />
                      {config.alarmText}
                    </span>
                  )}
                </div>
              </div>

              {config.showHomeWidgets && (
                <div className="grid grid-cols-2 gap-2.5">
                  {homeWidgets.length > 0 ? (
                    homeWidgets.map((w, idx) => (
                      <div
                        key={w.id}
                        className="p-3 shadow-md flex flex-col justify-between min-h-[96px]"
                        style={{
                          backgroundColor:
                            idx === 0 ? scheme.primaryContainer : scheme.secondaryContainer,
                          color:
                            idx === 0 ? scheme.onPrimaryContainer : scheme.onSecondaryContainer,
                          borderRadius: `${Math.min(24, w.cornerRadiusDp)}px`,
                          fontFamily: resolveFontStack(
                            w.fontFamily && w.fontFamily !== 'inherit'
                              ? w.fontFamily
                              : typographyConfig?.widgetFont ?? 'dm-sans',
                            typographyConfig?.customFontName,
                          ),
                        }}
                      >
                        <div className="text-[11px] font-medium opacity-80 truncate">{w.title}</div>
                        <div className="text-2xl font-bold tabular-nums leading-none my-1">
                          {w.accentValue}
                        </div>
                        <div className="text-[10px] opacity-80 truncate">{w.subtitle}</div>
                      </div>
                    ))
                  ) : (
                    <div
                      className="col-span-2 p-3 rounded-3xl shadow-md flex items-center justify-between"
                      style={{
                        backgroundColor: scheme.primaryContainer,
                        color: scheme.onPrimaryContainer,
                      }}
                    >
                      <div>
                        <div className="text-xs font-semibold">San Francisco</div>
                        <div className="text-[11px] opacity-80">Mostly Clear · UV 4</div>
                      </div>
                      <div className="text-2xl font-display font-bold tabular-nums">68°</div>
                    </div>
                  )}
                </div>
              )}

              {/* App Grid Row */}
              <div className="grid grid-cols-4 gap-3 pt-1">
                {LAUNCHER_APPS.slice(0, 4).map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onTriggerSnackbar(`Launched ${app.label} from Home`)}
                      className="flex flex-col items-center gap-1 cursor-pointer group"
                    >
                      <span
                        className="w-11 h-11 flex items-center justify-center shadow-md transition-transform group-hover:scale-105"
                        style={{
                          borderRadius: iconRadius,
                          backgroundColor: config.themedAppIcons
                            ? scheme.primaryContainer
                            : app.vividBg,
                          color: config.themedAppIcons ? scheme.onPrimaryContainer : '#FFFFFF',
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span
                        className="text-white font-medium drop-shadow-xs truncate max-w-full"
                        style={{
                          fontSize: `${Math.round(10 * config.systemFontScale)}px`,
                          fontFamily: launcherFontStack,
                        }}
                      >
                        {app.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Pixel Search Bar & Dock */}
            <div className="space-y-3">
              {config.showSearchDock && (
                <button
                  type="button"
                  onClick={() => onTriggerSnackbar('Opened Pixel Launcher Search')}
                  className="w-full h-11 px-4 rounded-full flex items-center justify-between shadow-md cursor-pointer"
                  style={{
                    backgroundColor: scheme.surfaceContainerHigh,
                    color: scheme.onSurfaceVariant,
                  }}
                >
                  <span className="inline-flex items-center gap-2 text-xs font-medium">
                    <Search className="w-4 h-4" style={{ color: scheme.primary }} />
                    Search apps, web, settings...
                  </span>
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                  >
                    G
                  </span>
                </button>
              )}

              <div className="grid grid-cols-4 gap-3 px-1">
                {LAUNCHER_APPS.slice(4, 8).map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onTriggerSnackbar(`Opened docked ${app.label}`)}
                      className="flex flex-col items-center cursor-pointer group"
                    >
                      <span
                        className="w-11 h-11 flex items-center justify-center shadow-md transition-transform group-hover:scale-105"
                        style={{
                          borderRadius: iconRadius,
                          backgroundColor: config.themedAppIcons
                            ? scheme.secondaryContainer
                            : app.vividBg,
                          color: config.themedAppIcons ? scheme.onSecondaryContainer : '#FFFFFF',
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : surface === 'quick-settings' ? (
          <div className="relative z-10 flex-1 px-4 pt-3 pb-4 flex flex-col justify-between gap-3 overflow-y-auto bg-black/55 backdrop-blur-md">
            {/* Quick Settings Shade */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-white/90 text-xs px-1">
                <span className="font-medium">{parts.dateFull}</span>
                <span className="font-mono text-[11px] text-white/70">
                  {config.hapticsEnabled ? 'Haptics On' : 'Haptics Off'}
                </span>
              </div>

              {/* Brightness Slider */}
              <div className="rounded-full px-3.5 py-2 flex items-center gap-2.5 bg-white/10">
                <Sun className="w-4 h-4 text-white shrink-0" />
                <input
                  type="range"
                  aria-label="Screen brightness preview"
                  min={15}
                  max={100}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full cursor-pointer accent-white"
                />
                <span className="text-[11px] font-mono tabular-nums text-white/80">
                  {brightness}%
                </span>
              </div>

              {/* Quick Settings 2x2 Grid */}
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { key: 'wifi', label: 'Internet', sub: 'Pixel Wi-Fi', icon: Wifi },
                    { key: 'bluetooth', label: 'Bluetooth', sub: 'Buds Pro', icon: Bluetooth },
                    { key: 'dnd', label: 'Do Not Disturb', sub: 'Priority only', icon: Moon },
                    { key: 'flashlight', label: 'Flashlight', sub: 'LED Ready', icon: Flashlight },
                  ] as const
                ).map((tile) => {
                  const Icon = tile.icon;
                  const active = qsTiles[tile.key];
                  return (
                    <button
                      key={tile.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setQsTiles((prev) => ({ ...prev, [tile.key]: !prev[tile.key] }))}
                      className={`${tileRadiusClass} px-3 py-2.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer`}
                      style={{
                        backgroundColor: active ? scheme.primaryContainer : 'rgba(255,255,255,0.12)',
                        color: active ? scheme.onPrimaryContainer : '#FFFFFF',
                      }}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{tile.label}</div>
                        <div className="text-[10px] opacity-75 truncate">
                          {active ? tile.sub : 'Off'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Launcher App Icon Shape & Material You Theming Preview */}
            <div className="rounded-3xl p-3.5 bg-black/35 border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-white/80">
                <span className="font-medium">Launcher Icons Preview</span>
                <span className="font-mono">{config.themedAppIcons ? 'Themed' : 'Default'}</span>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {LAUNCHER_APPS.map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => onTriggerSnackbar(`Opened ${app.label}`)}
                      className="flex flex-col items-center gap-1 cursor-pointer group"
                    >
                      <span
                        className="w-11 h-11 flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs"
                        style={{
                          borderRadius: iconRadius,
                          backgroundColor: config.themedAppIcons
                            ? scheme.primaryContainer
                            : app.vividBg,
                          color: config.themedAppIcons ? scheme.onPrimaryContainer : '#FFFFFF',
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span
                        className="text-white/90 truncate max-w-full"
                        style={{
                          fontSize: `${Math.round(10 * config.systemFontScale)}px`,
                          fontFamily: launcherFontStack,
                        }}
                      >
                        {app.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Lock Screen or Always-On Display Content */
          <div className="relative z-10 flex-1 px-5 pt-4 pb-3 flex flex-col justify-between">
            {/* Top Lock Icon + Clock + Complications */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <Lock
                  className={`w-4 h-4 ${isAod ? 'text-white/40' : 'text-white/80'}`}
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-3 pt-1">
                {renderClockFace()}
                {renderDateAndComplications()}
              </div>

              {/* Lock Screen Notifications */}
              {!isAod && config.notificationStyle === 'cards' && activeNotifs.length > 0 && (
                <div className="space-y-2 pt-2">
                  {activeNotifs.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setDismissedNotifs((prev) => [...prev, n.id]);
                        onTriggerSnackbar(`Dismissed "${n.title}" notification`);
                      }}
                      className="w-full text-left p-3 rounded-2xl backdrop-blur-md border border-white/12 transition-opacity hover:opacity-90 cursor-pointer"
                      style={{
                        backgroundColor: scheme.surfaceContainerHigh,
                        color: scheme.onSurface,
                      }}
                    >
                      <div className="flex items-center justify-between text-[10px] opacity-70">
                        <span>{n.app}</span>
                        <span>Tap to clear</span>
                      </div>
                      <div
                        className="font-semibold mt-0.5 truncate"
                        style={{ fontSize: `${Math.round(12 * config.systemFontScale)}px` }}
                      >
                        {n.title}
                      </div>
                      <div
                        className="opacity-80 truncate"
                        style={{ fontSize: `${Math.round(11 * config.systemFontScale)}px` }}
                      >
                        {n.body}
                      </div>
                    </button>
                  ))}
                  {dismissedNotifs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDismissedNotifs([])}
                      className="text-[11px] text-white/75 underline mx-auto block cursor-pointer"
                    >
                      Restore notifications
                    </button>
                  )}
                </div>
              )}

              {!isAod && config.notificationStyle === 'compact' && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  {[MessageSquare, Bell, Calendar].map((Icon, i) => (
                    <span
                      key={i}
                      className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border border-white/15"
                      style={{
                        backgroundColor: 'rgba(15,23,42,0.48)',
                        color: scheme.primaryContainer,
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Lock Shortcuts + Fingerprint */}
            <div className="space-y-3">
              {!isAod ? (
                <div className="flex items-center justify-between px-1">
                  {renderShortcutButton(config.leftShortcut, 'left')}
                  {config.showFingerprintBadge ? (
                    <button
                      type="button"
                      aria-label="Unlock with fingerprint sensor"
                      onClick={() => onChangeSurface('quick-settings')}
                      className="w-12 h-12 rounded-full flex items-center justify-center bg-black/45 border border-white/25 text-white hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Fingerprint className="w-6 h-6" />
                    </button>
                  ) : (
                    <div className="w-12 h-12" />
                  )}
                  {renderShortcutButton(config.rightShortcut, 'right')}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 pb-2 text-white/55">
                  {config.showFingerprintBadge && (
                    <button
                      type="button"
                      aria-label="Wake from Always-On Display"
                      onClick={() => onChangeSurface('lockscreen')}
                      className="w-11 h-11 rounded-full border border-white/25 flex items-center justify-center cursor-pointer"
                    >
                      <Fingerprint className="w-5 h-5" />
                    </button>
                  )}
                  <span className="text-[11px] font-mono tabular-nums">88% · Fast charging</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Android System Navigation Bar */}
        {!isAod && config.navigationMode === 'gesture' && (
          <div className="relative z-10 pb-2.5 pt-1 flex justify-center">
            <span
              className="h-1 rounded-full bg-white/85"
              style={{ width: `${config.gesturePillWidthDp}px` }}
            />
          </div>
        )}

        {!isAod && config.navigationMode === 'three-button' && (
          <div
            data-testid="android-three-button-nav"
            className="relative z-10 h-11 px-10 flex items-center justify-between bg-black/65 backdrop-blur-sm text-white/90"
          >
            <button
              type="button"
              aria-label="Android Back button"
              onClick={() => onChangeSurface('lockscreen')}
              className="p-2 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Android Home button"
              onClick={() => onChangeSurface('quick-settings')}
              className="p-2 hover:text-white cursor-pointer"
            >
              <Circle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Android Recents button"
              onClick={() => onTriggerSnackbar('Opened Recents overview')}
              className="p-2 hover:text-white cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {!isAod && config.navigationMode === 'hidden' && <div className="h-2" />}
      </div>
    </div>
  );
}
