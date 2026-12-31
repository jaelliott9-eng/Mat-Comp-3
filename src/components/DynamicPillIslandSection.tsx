import { useState } from 'react';
import { BatteryCharging, Copy, Music2, Timer } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildDynamicPillComposeKt } from '../utils/studioSpringAndSuite';

interface DynamicPillIslandSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type ActivityMode = 'timer' | 'music' | 'charging';

export function DynamicPillIslandSection({
  scheme,
  onTriggerSnackbar,
}: DynamicPillIslandSectionProps) {
  const [activity, setActivity] = useState<ActivityMode>('charging');
  const [percent, setPercent] = useState(82);
  const [scrimAlpha, setScrimAlpha] = useState(35);

  const label =
    activity === 'timer'
      ? 'Timer · 04:18'
      : activity === 'music'
        ? 'Solaris · 2:14'
        : `Fast Charge · ${percent}%`;

  const ringColor =
    activity === 'charging'
      ? scheme.tertiary
      : activity === 'music'
        ? scheme.primary
        : scheme.secondary;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);

  const copyCompose = () => {
    const code = buildDynamicPillComposeKt(label, percent);
    navigator.clipboard?.writeText(code).catch(() => {});
    onTriggerSnackbar('Copied Dynamic Pill Compose snippet');
  };

  return (
    <div className="space-y-6">
      <div
        className="rounded-3xl p-5 sm:p-6 border m3-spring"
        style={{
          backgroundColor: scheme.surfaceContainerLow,
          borderColor: scheme.outlineVariant,
          color: scheme.onSurface,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Dynamic Pill Island &amp; Battery Ring Designer
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Customize live-activity pills, charging progress rings, and edge-to-edge status scrims.
            </p>
          </div>
          <button
            type="button"
            onClick={copyCompose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium m3-spring-press cursor-pointer"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
            }}
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Compose
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {(
            [
              { id: 'timer', label: 'Timer Pill', icon: Timer },
              { id: 'music', label: 'Now Playing', icon: Music2 },
              { id: 'charging', label: 'Charging Ring', icon: BatteryCharging },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activity === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivity(item.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium m3-spring cursor-pointer"
                style={{
                  backgroundColor: active ? scheme.primary : scheme.surfaceContainerHigh,
                  color: active ? scheme.onPrimary : scheme.onSurface,
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          {/* Phone status-bar + ring preview */}
          <div
            className="rounded-[32px] overflow-hidden border shadow-md relative min-h-[260px] flex flex-col justify-between p-5"
            style={{
              borderColor: scheme.outlineVariant,
              background: `linear-gradient(155deg, ${scheme.primaryContainer}, ${scheme.surfaceContainerHigh}, ${scheme.tertiaryContainer})`,
            }}
          >
            {/* Status scrim overlay */}
            <div
              className="flex items-center justify-between px-3 py-2 rounded-2xl m3-spring"
              style={{
                backgroundColor: `rgba(0, 0, 0, ${scrimAlpha / 100})`,
                color: '#ffffff',
              }}
            >
              <span className="text-xs font-semibold">9:41</span>
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full shadow-lg m3-spring"
                style={{
                  backgroundColor: scheme.inverseSurface,
                  color: scheme.inverseOnSurface,
                }}
                data-testid="dynamic-pill-label"
              >
                <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                  <circle
                    cx="10"
                    cy="10"
                    r="7"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.25"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="10"
                    cy="10"
                    r="7"
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="2.5"
                    strokeDasharray={2 * Math.PI * 7}
                    strokeDashoffset={2 * Math.PI * 7 * (1 - percent / 100)}
                    strokeLinecap="round"
                    transform="rotate(-90 10 10)"
                  />
                </svg>
                <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
              </div>
              <span className="text-[11px] font-medium">{percent}%</span>
            </div>

            {/* Large Ring Visualizer */}
            <div className="flex items-center justify-center py-6">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 92 92" aria-hidden="true">
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke={scheme.surface}
                    strokeOpacity="0.55"
                    strokeWidth="8"
                  />
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    className="m3-spring"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold" style={{ color: scheme.onSurface }}>
                    {percent}%
                  </span>
                  <span className="text-[10px] font-medium" style={{ color: scheme.onSurfaceVariant }}>
                    {activity === 'charging' ? 'Charging' : activity === 'music' ? 'Playing' : 'Running'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <label className="block space-y-1.5 text-xs font-medium">
              <div className="flex justify-between">
                <span>Ring Progress / Battery Level</span>
                <span className="font-mono" style={{ color: scheme.primary }}>
                  {percent}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                className="w-full accent-current"
                style={{ color: scheme.primary }}
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium">
              <div className="flex justify-between">
                <span>Edge-to-Edge Status Bar Scrim Blend</span>
                <span className="font-mono" style={{ color: scheme.primary }}>
                  {scrimAlpha}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                value={scrimAlpha}
                onChange={(e) => setScrimAlpha(Number(e.target.value))}
                className="w-full accent-current"
                style={{ color: scheme.primary }}
              />
            </label>

            <div
              className="rounded-2xl p-4 border text-xs space-y-1.5"
              style={{
                backgroundColor: scheme.surfaceContainer,
                borderColor: scheme.outlineVariant,
                color: scheme.onSurfaceVariant,
              }}
            >
              <div className="font-semibold" style={{ color: scheme.onSurface }}>
                Jetpack Compose Tip
              </div>
              <p>
                Anchor the pill using <code>inverseSurface</code> so live activities stay legible over both light and dark edge-to-edge wallpapers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
