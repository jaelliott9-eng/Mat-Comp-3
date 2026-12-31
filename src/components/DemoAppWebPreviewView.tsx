import { useMemo, useState } from 'react';
import { Check, Code2, Home, ListChecks, Moon, Palette, RotateCcw, Settings } from 'lucide-react';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import { ContrastLevel, M3ColorScheme, ShapeStyle } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';

interface DemoAppWebPreviewViewProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  onToggleDark?: (next: boolean) => void;
  onToggleAmoled?: (next: boolean) => void;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  gridWidgets: MaterialYouWidgetConfig[];
  appName?: string;
  packageName: string;
  onOpenGradleChecklist?: () => void;
}

type DemoTab = 'home' | 'track' | 'tokens' | 'settings';

export function DemoAppWebPreviewView({
  scheme,
  seedHex,
  isDark,
  amoledBlack,
  shapeStyle,
  contrastLevel,
  onToggleDark,
  onToggleAmoled,
  androidConfig,
  typographyConfig,
  gridWidgets,
  appName = 'Compose M3 App',
  packageName,
  onOpenGradleChecklist,
}: DemoAppWebPreviewViewProps) {
  const [tab, setTab] = useState<DemoTab>('home');
  const visibleWidgets = useMemo(
    () => gridWidgets.filter((w) => w.visible).slice(0, 6),
    [gridWidgets],
  );

  const initialSteps = useMemo(() => {
    const stepsW = visibleWidgets.find((w) => w.kind === 'steps');
    const parsed = stepsW ? Number(stepsW.accentValue.replace(/[^0-9]/g, '')) : 8420;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 8420;
  }, [visibleWidgets]);

  const [steps, setSteps] = useState(initialSteps);
  const stepGoal = 10000;

  const taskLabels = useMemo(() => {
    const seeded = visibleWidgets
      .filter((w) => w.kind === 'tasks' || w.kind === 'note' || w.kind === 'habits')
      .map((w) => w.title);
    return (
      seeded.length > 0
        ? [...seeded, 'Review M3 contrast tokens', 'Ship signed release build']
        : ['Review dynamic color scheme', 'Verify dark & AMOLED surfaces', 'Ship signed release build']
    ).slice(0, 4);
  }, [visibleWidgets]);

  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const phoneBg = isDark && amoledBlack ? '#000000' : scheme.surface;
  const clockFont = resolveFontStack(typographyConfig.clockFont, typographyConfig.customFontName);
  const displayFont = resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);

  const navItems: { id: DemoTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'track', label: 'Track', icon: ListChecks },
    { id: 'tokens', label: 'Tokens', icon: Palette },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Interactive Phone Frame */}
      <div className="lg:col-span-5 flex justify-center">
        <div
          className="w-[332px] h-[660px] rounded-[42px] border-[8px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden flex flex-col"
          style={{ backgroundColor: phoneBg, color: scheme.onSurface, fontFamily: bodyFont }}
        >
          {/* Status bar */}
          <div className="h-7 px-6 flex items-center justify-between text-[11px] font-medium opacity-80 shrink-0">
            <span>9:41</span>
            <span>5G · 88%</span>
          </div>

          {/* Top App Bar */}
          <div className="px-5 py-2.5 flex items-center justify-between shrink-0">
            <h3
              className="text-base font-semibold truncate"
              style={{ fontFamily: displayFont }}
            >
              {appName}
            </h3>
            <span className="text-[10px] font-mono opacity-60 uppercase">{shapeStyle}</span>
          </div>

          {/* Screen Content */}
          <div className="flex-1 overflow-y-auto px-4 pb-3 space-y-2.5">
            {tab === 'home' && (
              <>
                <div
                  className="p-4 rounded-3xl"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                  }}
                >
                  <div
                    className="text-5xl font-bold leading-none tabular-nums"
                    style={{ fontFamily: clockFont }}
                  >
                    09:41
                  </div>
                  <div className="text-[11px] opacity-80 mt-2 font-mono">
                    Clock: {androidConfig.clockStyle} · Seed {seedHex}
                  </div>
                </div>

                {visibleWidgets.map((w) => (
                  <div
                    key={w.id}
                    className="p-3.5 flex items-center justify-between gap-2.5"
                    style={{
                      backgroundColor: scheme.surfaceContainerHigh,
                      color: scheme.onSurface,
                      borderRadius: `${Math.max(8, Math.min(28, w.cornerRadiusDp))}px`,
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{w.title}</div>
                      <div className="text-[11px] opacity-70 truncate">{w.subtitle}</div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold font-mono shrink-0"
                      style={{
                        backgroundColor: scheme.secondaryContainer,
                        color: scheme.onSecondaryContainer,
                      }}
                    >
                      {w.accentValue}
                    </span>
                  </div>
                ))}
              </>
            )}

            {tab === 'track' && (
              <>
                <div
                  className="p-4 rounded-3xl space-y-3"
                  style={{
                    backgroundColor: scheme.secondaryContainer,
                    color: scheme.onSecondaryContainer,
                  }}
                >
                  <div className="text-xs font-semibold">Daily Step Counter</div>
                  <div className="text-3xl font-bold tabular-nums">
                    {steps.toLocaleString()} / {stepGoal.toLocaleString()}
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (steps / stepGoal) * 100)}%`,
                        backgroundColor: scheme.primary,
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSteps((s) => s + 250)}
                      className="px-3.5 h-8 rounded-full text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                    >
                      +250 Steps
                    </button>
                    <button
                      type="button"
                      onClick={() => setSteps(0)}
                      className="inline-flex items-center gap-1 px-3 h-8 rounded-full text-xs font-medium border border-current/25 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>
                </div>

                <div
                  className="p-4 rounded-2xl space-y-2"
                  style={{ backgroundColor: scheme.surfaceContainerHigh }}
                >
                  <div className="text-xs font-semibold">Interactive Checklist</div>
                  {taskLabels.map((label) => {
                    const checked = Boolean(doneMap[label]);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() =>
                          setDoneMap((prev) => ({ ...prev, [label]: !prev[label] }))
                        }
                        className="w-full flex items-center gap-2.5 py-1.5 text-left cursor-pointer"
                      >
                        <span
                          className="w-4 h-4 rounded flex items-center justify-center shrink-0 border"
                          style={
                            checked
                              ? {
                                  backgroundColor: scheme.primary,
                                  borderColor: scheme.primary,
                                  color: scheme.onPrimary,
                                }
                              : { borderColor: scheme.outline }
                          }
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span
                          className={`text-xs ${checked ? 'line-through opacity-55' : ''}`}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {tab === 'tokens' && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5 text-[10px] font-medium">
                  <span
                    className="px-2.5 py-1 rounded-lg"
                    style={{
                      backgroundColor: scheme.secondaryContainer,
                      color: scheme.onSecondaryContainer,
                    }}
                  >
                    Shape: {shapeStyle}
                  </span>
                  <span
                    className="px-2.5 py-1 rounded-lg"
                    style={{
                      backgroundColor: scheme.secondaryContainer,
                      color: scheme.onSecondaryContainer,
                    }}
                  >
                    Contrast: {contrastLevel}
                  </span>
                </div>
                {[
                  { name: 'Primary', bg: scheme.primary, fg: scheme.onPrimary },
                  {
                    name: 'Primary Container',
                    bg: scheme.primaryContainer,
                    fg: scheme.onPrimaryContainer,
                  },
                  { name: 'Secondary', bg: scheme.secondary, fg: scheme.onSecondary },
                  { name: 'Tertiary', bg: scheme.tertiary, fg: scheme.onTertiary },
                  {
                    name: 'Surface',
                    bg: scheme.surfaceContainerHigh,
                    fg: scheme.onSurface,
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="p-3.5 rounded-2xl flex items-center justify-between"
                    style={{ backgroundColor: row.bg, color: row.fg }}
                  >
                    <span className="text-xs font-medium">{row.name}</span>
                    <span className="text-xs font-bold">Aa</span>
                  </div>
                ))}
              </div>
            )}

            {tab === 'settings' && (
              <div className="space-y-2.5">
                <div
                  className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                  style={{ backgroundColor: scheme.surfaceContainerHigh }}
                >
                  <div>
                    <div className="text-xs font-semibold">Dark Theme</div>
                    <div className="text-[11px] opacity-70">Switch light &amp; dark palette</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Toggle dark theme in demo app"
                    onClick={() => onToggleDark?.(!isDark)}
                    className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isDark ? scheme.primary : scheme.outline,
                    }}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        isDark ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div
                  className="p-3.5 rounded-2xl flex items-center justify-between gap-3"
                  style={{ backgroundColor: scheme.surfaceContainerHigh }}
                >
                  <div>
                    <div className="text-xs font-semibold flex items-center gap-1">
                      <Moon className="w-3 h-3" />
                      AMOLED Pure-Black
                    </div>
                    <div className="text-[11px] opacity-70">#000000 dark surface</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Toggle AMOLED in demo app"
                    onClick={() => onToggleAmoled?.(!amoledBlack)}
                    className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: amoledBlack ? scheme.primary : scheme.outline,
                    }}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        amoledBlack ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="text-[10px] font-mono opacity-60 px-1 pt-2">
                  {appName} · {packageName}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Navigation Bar */}
          <div
            className="h-16 px-2 grid grid-cols-4 border-t border-black/10 dark:border-white/10 shrink-0"
            style={{ backgroundColor: scheme.surfaceContainerLow }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className="flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                >
                  <span
                    className="w-12 h-7 rounded-full flex items-center justify-center transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: scheme.secondaryContainer,
                            color: scheme.onSecondaryContainer,
                          }
                        : undefined
                    }
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className={`text-[10px] ${active ? 'font-semibold' : 'opacity-70'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Info & Action Panel */}
      <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Interactive Demo App Preview
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Mirrors the exact 4-tab Jetpack Compose <code className="font-mono">StudioDemoApp.kt</code> included in your exported APK. Click through every screen to test your live colors, fonts, step counter, and checklist before pushing to GitHub.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="p-2.5 rounded-xl border text-xs font-medium cursor-pointer text-center"
                style={
                  active
                    ? {
                        backgroundColor: scheme.primary,
                        color: scheme.onPrimary,
                        borderColor: 'transparent',
                      }
                    : undefined
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-300 space-y-1">
          <div>
            Active Widgets Synced: <span className="font-mono font-semibold">{visibleWidgets.length}</span>
          </div>
          <div>
            Package ID: <span className="font-mono">{packageName}</span>
          </div>
          <div>
            Seed: <span className="font-mono">{seedHex}</span> · Contrast:{' '}
            <span className="font-mono">{contrastLevel}</span> · Shape:{' '}
            <span className="font-mono">{shapeStyle}</span>
          </div>
        </div>

        {onOpenGradleChecklist && (
          <button
            type="button"
            onClick={onOpenGradleChecklist}
            className="inline-flex items-center gap-2 px-4 h-9 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Code2 className="w-3.5 h-3.5" />
            Export Production APK ZIP
          </button>
        )}
      </div>
    </div>
  );
}
