import { useMemo, useState } from 'react';
import {
  BarChart3,
  BellRing,
  Check,
  Copy,
  Play,
  Sparkles,
} from 'lucide-react';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  ChartDatum,
  ChartKind,
  NotificationPresetKind,
  NotificationStudioConfig,
  generateComposeChartKt,
  generateNotificationAndShortcutsCode,
} from '../utils/androidProTools';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';

interface NotificationsAndChartsViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  typographyConfig: TypographyMotionConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

const DEFAULT_CHART_DATA: ChartDatum[] = [
  { label: 'Mon', value: 78 },
  { label: 'Tue', value: 54 },
  { label: 'Wed', value: 92 },
  { label: 'Thu', value: 68 },
  { label: 'Fri', value: 86 },
];

export function NotificationsAndChartsView({
  scheme,
  shapes,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: NotificationsAndChartsViewProps) {
  const [notifConfig, setNotifConfig] = useState<NotificationStudioConfig>({
    kind: 'live-progress',
    appName: 'Compose M3 Studio',
    title: 'Package Out for Delivery',
    body: 'Courier arriving in 12 mins · Stop 4 of 5',
    progressPct: 76,
    actionLabel: 'Live Map',
    shortcuts: ['New Theme', 'Sync Weather', 'Export ZIP'],
  });
  const [notifCodeTab, setNotifCodeTab] = useState<'kotlin' | 'shortcuts'>('kotlin');
  const [copiedNotif, setCopiedNotif] = useState(false);

  const [chartKind, setChartKind] = useState<ChartKind>('bar');
  const [chartData, setChartData] = useState<ChartDatum[]>(DEFAULT_CHART_DATA);
  const [copiedChart, setCopiedChart] = useState(false);

  const displayFont = resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);

  const notifCode = useMemo(
    () => generateNotificationAndShortcutsCode(notifConfig, scheme, packageName, notifCodeTab),
    [notifConfig, scheme, packageName, notifCodeTab],
  );
  const chartCode = useMemo(
    () => generateComposeChartKt(chartKind, chartData, packageName),
    [chartKind, chartData, packageName],
  );

  const copyText = async (text: string, label: string, setFlag: (b: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failure
    }
    setFlag(true);
    onTriggerSnackbar(`Copied ${label}`);
    window.setTimeout(() => setFlag(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: ANDROID 16 LIVE UPDATES & APP SHORTCUTS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Android 16 Live Updates &amp; App Shortcuts
              </h2>
            </div>

            <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
              {(
                [
                  { id: 'live-progress', label: 'Live Progress' },
                  { id: 'media', label: 'Media' },
                  { id: 'big-picture', label: 'Big Picture' },
                ] as { id: NotificationPresetKind; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setNotifConfig({ ...notifConfig, kind: opt.id })}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                    notifConfig.kind === opt.id
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Notification Shade Preview */}
          <div
            data-testid="android-notification-preview"
            className="p-4 space-y-3 border border-black/10"
            style={{
              backgroundColor: scheme.surfaceContainerHigh,
              color: scheme.onSurface,
              borderRadius: shapes.extraLarge,
              fontFamily: bodyFont,
            }}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold flex items-center gap-1.5" style={{ color: scheme.primary }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: scheme.primary }} />
                {notifConfig.appName}
              </span>
              <span className="opacity-65">now</span>
            </div>

            <div className="space-y-1">
              <div className="text-sm font-bold" style={{ fontFamily: displayFont }}>
                {notifConfig.title}
              </div>
              <div className="text-xs opacity-80">{notifConfig.body}</div>
            </div>

            {notifConfig.kind === 'live-progress' && (
              <div className="space-y-1.5 pt-1">
                <div
                  className="h-2.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: scheme.surfaceContainerHighest }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${notifConfig.progressPct}%`,
                      backgroundColor: scheme.primary,
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono opacity-75">
                  <span>Android 16 ProgressStyle</span>
                  <span>{notifConfig.progressPct}%</span>
                </div>
              </div>
            )}

            {notifConfig.kind === 'big-picture' && (
              <img
                src="/src/assets/images/m3_card_architecture_1797510072076.jpg"
                alt="Notification banner preview"
                className="w-full h-24 object-cover"
                style={{ borderRadius: shapes.medium }}
              />
            )}

            {notifConfig.kind === 'media' && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/src/assets/images/m3_album_artwork_1797510072330.jpg"
                    alt="Media artwork"
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="text-xs font-medium">Harmonic Drift</div>
                </div>
                <button
                  type="button"
                  onClick={() => onTriggerSnackbar('Media notification play tapped')}
                  className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                  aria-label="Play media notification"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <div className="flex flex-wrap gap-1.5">
                {notifConfig.shortcuts.map((sc) => (
                  <span
                    key={sc}
                    className="px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      borderRadius: shapes.small,
                      backgroundColor: scheme.secondaryContainer,
                      color: scheme.onSecondaryContainer,
                    }}
                  >
                    {sc}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onTriggerSnackbar(`Notification action: ${notifConfig.actionLabel}`)}
                className="text-xs font-semibold cursor-pointer"
                style={{ color: scheme.primary }}
              >
                {notifConfig.actionLabel}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Notification Title
              </label>
              <input
                type="text"
                value={notifConfig.title}
                onChange={(e) => setNotifConfig({ ...notifConfig, title: e.target.value })}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="font-medium text-neutral-600 dark:text-neutral-400">
                  Live Progress
                </label>
                <span className="font-mono">{notifConfig.progressPct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={notifConfig.progressPct}
                onChange={(e) =>
                  setNotifConfig({ ...notifConfig, progressPct: Number(e.target.value) })
                }
                className="w-full mt-2 accent-neutral-900 dark:accent-white cursor-pointer"
              />
            </div>
          </div>
        </section>

        <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
              <button
                type="button"
                onClick={() => setNotifCodeTab('kotlin')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  notifCodeTab === 'kotlin'
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-500'
                }`}
              >
                LiveNotification.kt
              </button>
              <button
                type="button"
                onClick={() => setNotifCodeTab('shortcuts')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  notifCodeTab === 'shortcuts'
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-500'
                }`}
              >
                shortcuts.xml
              </button>
            </div>
            <div className="flex items-center gap-2">
              {onSendKotlinToAi && (
                <button
                  type="button"
                  onClick={() => onSendKotlinToAi('Android 16 Notification & Shortcuts', notifCode)}
                  className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI
                </button>
              )}
              <button
                type="button"
                onClick={() => copyText(notifCode, notifCodeTab, setCopiedNotif)}
                className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copiedNotif ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedNotif ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
            <code>{notifCode}</code>
          </pre>
        </section>
      </div>

      {/* SECTION 2: MATERIAL 3 EXPRESSIVE CHARTS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Material 3 Expressive Charts
              </h2>
            </div>

            <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
              {(['bar', 'area', 'radial'] as ChartKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setChartKind(kind)}
                  className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded-md cursor-pointer ${
                    chartKind === kind
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="m3-expressive-chart-preview"
            className="p-5 flex flex-col items-center justify-center min-h-[200px]"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              borderRadius: shapes.large,
            }}
          >
            {chartKind === 'bar' && (
              <div className="w-full flex items-end justify-around gap-3 h-36 pt-4">
                {chartData.map((d, idx) => (
                  <div key={d.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-mono tabular-nums" style={{ color: scheme.onSurfaceVariant }}>
                      {d.value}
                    </span>
                    <div
                      className="w-full max-w-[36px] transition-all"
                      style={{
                        height: `${Math.max(12, d.value)}%`,
                        borderRadius: shapes.small,
                        backgroundColor: idx % 2 === 0 ? scheme.primary : scheme.secondary,
                      }}
                    />
                    <span className="text-[11px] font-medium" style={{ color: scheme.onSurface }}>
                      {d.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {chartKind === 'area' && (
              <svg viewBox="0 0 300 120" className="w-full h-36">
                <polygon
                  points={`0,110 ${chartData
                    .map((d, i) => `${i * 75},${110 - d.value * 0.9}`)
                    .join(' ')} 300,110`}
                  fill={scheme.primaryContainer}
                  fillOpacity="0.65"
                />
                <polyline
                  fill="none"
                  stroke={scheme.primary}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartData.map((d, i) => `${i * 75},${110 - d.value * 0.9}`).join(' ')}
                />
                {chartData.map((d, i) => (
                  <circle
                    key={d.label}
                    cx={i * 75}
                    cy={110 - d.value * 0.9}
                    r="4.5"
                    fill={scheme.primary}
                  />
                ))}
              </svg>
            )}

            {chartKind === 'radial' && (
              <svg viewBox="0 0 140 140" className="w-36 h-36">
                {chartData.slice(0, 3).map((d, i) => {
                  const r = 56 - i * 16;
                  const circ = 2 * Math.PI * r;
                  const dash = (d.value / 100) * circ;
                  const ringColor = [scheme.primary, scheme.secondary, scheme.tertiary][i];
                  return (
                    <g key={d.label}>
                      <circle
                        cx="70"
                        cy="70"
                        r={r}
                        fill="none"
                        stroke={scheme.surfaceContainerHighest}
                        strokeWidth="10"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={r}
                        fill="none"
                        stroke={ringColor}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${dash} ${circ}`}
                        transform="rotate(-90 70 70)"
                      />
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          <div className="grid grid-cols-5 gap-2">
            {chartData.map((d, i) => (
              <div key={d.label}>
                <label className="block text-[10px] font-mono text-neutral-500 mb-1">
                  {d.label}
                </label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={d.value}
                  onChange={(e) => {
                    const nextVal = Math.max(10, Math.min(100, Number(e.target.value) || 10));
                    setChartData((prev) =>
                      prev.map((item, idx) => (idx === i ? { ...item, value: nextVal } : item)),
                    );
                  }}
                  className="w-full h-8 px-2 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              StudioExpressiveChart.kt
            </h3>
            <button
              type="button"
              onClick={() => copyText(chartCode, 'StudioExpressiveChart.kt', setCopiedChart)}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copiedChart ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedChart ? 'Copied' : 'Copy Code'}
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
            <code>{chartCode}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
