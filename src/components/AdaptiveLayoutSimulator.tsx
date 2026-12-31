import { useMemo, useState } from 'react';
import { Check, Compass, Copy, Home, MonitorSmartphone, Settings } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  ADAPTIVE_DEVICE_PRESETS,
  resolveAdaptiveLayoutSpec,
} from '../utils/expressiveLabs';

interface AdaptiveLayoutSimulatorProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function AdaptiveLayoutSimulator({
  scheme,
  onTriggerSnackbar,
}: AdaptiveLayoutSimulatorProps) {
  const [widthDp, setWidthDp] = useState(412);
  const [heightDp, setHeightDp] = useState(915);
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const spec = useMemo(() => resolveAdaptiveLayoutSpec(widthDp, heightDp), [widthDp, heightDp]);

  const navItems = [
    { label: 'Home', Icon: Home },
    { label: 'Explore', Icon: Compass },
    { label: 'Settings', Icon: Settings },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(spec.composeSnippet);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied NavigationSuiteScaffold Kotlin code');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="WindowSizeClass Adaptive Layout Simulator"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <MonitorSmartphone className="w-4 h-4 shrink-0 mt-0.5" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              WindowSizeClass Adaptive Layout Simulator
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Drag width to watch navigation automatically shift between Bottom Bar, Rail, and Permanent Drawer.
            </p>
          </div>
        </div>

        <span
          className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold"
          style={{
            backgroundColor: scheme.secondaryContainer,
            color: scheme.onSecondaryContainer,
          }}
        >
          {spec.widthClass} · {spec.scaffold}
        </span>
      </div>

      {/* Dimension controls + Presets */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-neutral-500">
              <span>Viewport Width</span>
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">{widthDp}dp</span>
            </div>
            <input
              type="range"
              aria-label="Simulated window width in dp"
              min={320}
              max={1360}
              step={10}
              value={widthDp}
              onChange={(e) => setWidthDp(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-neutral-500">
              <span>Viewport Height</span>
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">{heightDp}dp</span>
            </div>
            <input
              type="range"
              aria-label="Simulated window height in dp"
              min={420}
              max={1200}
              step={10}
              value={heightDp}
              onChange={(e) => setHeightDp(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ADAPTIVE_DEVICE_PRESETS.map((dev) => {
            const active = widthDp === dev.widthDp && heightDp === dev.heightDp;
            return (
              <button
                key={dev.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setWidthDp(dev.widthDp);
                  setHeightDp(dev.heightDp);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                  active ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
                style={
                  active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                }
              >
                {dev.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Visual Adaptive Frame */}
      <div
        className="rounded-xl border overflow-hidden h-[200px] flex"
        style={{
          backgroundColor: scheme.surface,
          color: scheme.onSurface,
          borderColor: scheme.outlineVariant,
        }}
      >
        {/* Permanent Drawer (Expanded) */}
        {spec.scaffold === 'PermanentNavigationDrawer' && (
          <div
            className="w-36 shrink-0 border-r p-2.5 space-y-1.5"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              borderColor: scheme.outlineVariant,
            }}
          >
            <div className="text-[10px] font-mono uppercase opacity-60 px-2 pb-1">Drawer</div>
            {navItems.map((item, idx) => {
              const selected = activeTab === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className="w-full h-8 px-2.5 rounded-full flex items-center gap-2 text-[11px] font-medium cursor-pointer"
                  style={
                    selected
                      ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }
                      : undefined
                  }
                >
                  <item.Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Navigation Rail (Medium) */}
        {spec.scaffold === 'NavigationRail' && (
          <div
            className="w-14 shrink-0 border-r py-3 flex flex-col items-center gap-2.5"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              borderColor: scheme.outlineVariant,
            }}
          >
            {navItems.map((item, idx) => {
              const selected = activeTab === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className="w-10 h-7 rounded-full flex items-center justify-center cursor-pointer"
                  style={
                    selected
                      ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }
                      : undefined
                  }
                  aria-label={item.label}
                >
                  <item.Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content + Optional Bottom Bar */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 p-3 flex gap-2.5 min-h-0">
            <div className="flex-1 flex flex-col gap-2 min-w-0">
              <div className="text-[10px] font-mono uppercase opacity-65 truncate">
                {spec.paneLayout} · {spec.gridColumns} col · {navItems[activeTab].label}
              </div>
              <div
                className="flex-1 grid gap-2 min-h-0"
                style={{ gridTemplateColumns: `repeat(${spec.gridColumns === 3 ? 2 : spec.gridColumns}, minmax(0, 1fr))` }}
              >
                <div
                  className="rounded-lg p-2 text-[11px] font-medium"
                  style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                >
                  Primary Feed
                </div>
                {spec.gridColumns >= 2 && (
                  <div
                    className="rounded-lg p-2 text-[11px] font-medium"
                    style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
                  >
                    Secondary Card
                  </div>
                )}
              </div>
            </div>

            {spec.paneLayout === 'list-detail' && (
              <div
                className="w-40 shrink-0 rounded-lg p-2.5 border text-[11px]"
                style={{
                  backgroundColor: scheme.surfaceContainerLowest,
                  borderColor: scheme.outlineVariant,
                }}
              >
                <div className="font-semibold">Detail Pane</div>
                <div className="text-[10px] opacity-70 mt-1">
                  Persistent supporting context shown at ≥840dp width.
                </div>
              </div>
            )}
          </div>

          {/* Bottom Bar (Compact) */}
          {spec.scaffold === 'NavigationBar' && (
            <div
              className="h-12 shrink-0 border-t px-4 flex items-center justify-around"
              style={{
                backgroundColor: scheme.surfaceContainer,
                borderColor: scheme.outlineVariant,
              }}
            >
              {navItems.map((item, idx) => {
                const selected = activeTab === idx;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    className="px-3 py-1 rounded-full flex items-center gap-1 text-[10px] font-medium cursor-pointer"
                    style={
                      selected
                        ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }
                        : undefined
                    }
                  >
                    <item.Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={handleCopy}
          className="absolute right-2.5 top-2.5 px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-200 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          Copy
        </button>
        <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-48">
          <code>{spec.composeSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
