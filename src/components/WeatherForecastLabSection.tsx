import { useState } from 'react';
import { CloudSun, Droplets, Sun, Wind } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface WeatherForecastLabSectionProps {
  scheme: M3ColorScheme;
}

const FORECAST_DAYS = [
  { day: 'Today', low: 54, high: 68, precip: '10%' },
  { day: 'Thu', low: 52, high: 65, precip: '20%' },
  { day: 'Fri', low: 50, high: 62, precip: '45%' },
  { day: 'Sat', low: 53, high: 67, precip: '5%' },
  { day: 'Sun', low: 56, high: 71, precip: '0%' },
  { day: 'Mon', low: 55, high: 70, precip: '5%' },
  { day: 'Tue', low: 51, high: 64, precip: '30%' },
];

const HOURLY_TEMPS = [60, 62, 65, 68, 67, 63, 59, 56];
const HOURLY_LABELS = ['9a', '11a', '1p', '3p', '5p', '7p', '9p', '11p'];

export function WeatherForecastLabSection({
  scheme,
}: WeatherForecastLabSectionProps) {
  const [metric, setMetric] = useState<'F' | 'C'>('F');

  const fmt = (f: number) => (metric === 'F' ? `${f}°` : `${Math.round(((f - 32) * 5) / 9)}°`);
  const minAll = 48;
  const maxAll = 74;

  const polylinePoints = HOURLY_TEMPS.map((t, i) => {
    const x = 18 + (i / (HOURLY_TEMPS.length - 1)) * 284;
    const y = 78 - ((t - 54) / 16) * 56;
    return `${x},${y}`;
  }).join(' ');

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CloudSun className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Weather &amp; Forecast Theme Lab
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              7-day temperature range bars, UV/wind metric tiles, and hourly curve synced directly to your active Material 3 tokens.
            </p>
          </div>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1 text-xs">
          {(['F', 'C'] as const).map((unit) => (
            <button
              key={unit}
              type="button"
              onClick={() => setMetric(unit)}
              className={`px-2.5 py-1 rounded-lg font-mono font-semibold cursor-pointer ${
                metric === unit ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
              }`}
            >
              °{unit}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Hero + Hourly Curve + Metric Tiles */}
        <div className="lg:col-span-6 space-y-3">
          <div
            className="p-4 rounded-2xl space-y-3"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium opacity-80">San Francisco</div>
                <div className="text-4xl font-display font-bold tabular-nums leading-none mt-1">
                  {fmt(68)}
                </div>
                <div className="text-xs opacity-80 mt-1">
                  Partly Cloudy · H:{fmt(68)} L:{fmt(54)}
                </div>
              </div>
              <CloudSun className="w-10 h-10 opacity-90" />
            </div>

            <svg viewBox="0 0 320 100" className="w-full h-24">
              <polyline
                fill="none"
                stroke={scheme.primary}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
              {HOURLY_TEMPS.map((t, i) => {
                const x = 18 + (i / (HOURLY_TEMPS.length - 1)) * 284;
                const y = 78 - ((t - 54) / 16) * 56;
                return (
                  <g key={HOURLY_LABELS[i]}>
                    <circle cx={x} cy={y} r="3.5" fill={scheme.primary} />
                    <text
                      x={x}
                      y={y - 9}
                      textAnchor="middle"
                      fontSize="9"
                      fill={scheme.onPrimaryContainer}
                      opacity="0.85"
                    >
                      {fmt(t)}
                    </text>
                    <text
                      x={x}
                      y="95"
                      textAnchor="middle"
                      fontSize="9"
                      fill={scheme.onPrimaryContainer}
                      opacity="0.7"
                    >
                      {HOURLY_LABELS[i]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'UV Index', value: '6 High', icon: Sun, bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer },
              { label: 'Wind', value: '12 mph', icon: Wind, bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer },
              { label: 'Humidity', value: '58%', icon: Droplets, bg: scheme.surfaceContainerHigh, fg: scheme.onSurface },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <div
                  key={tile.label}
                  className="p-3 rounded-2xl space-y-1.5"
                  style={{ backgroundColor: tile.bg, color: tile.fg }}
                >
                  <Icon className="w-4 h-4 opacity-85" />
                  <div className="text-[10px] opacity-75">{tile.label}</div>
                  <div className="text-xs font-bold tabular-nums">{tile.value}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Range Bars */}
        <div
          className="lg:col-span-6 p-4 rounded-2xl border border-black/10 dark:border-white/10 space-y-2.5"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          <div className="text-xs font-semibold opacity-80">7-Day Forecast Range</div>
          {FORECAST_DAYS.map((row) => {
            const leftPct = ((row.low - minAll) / (maxAll - minAll)) * 100;
            const widthPct = ((row.high - row.low) / (maxAll - minAll)) * 100;
            return (
              <div key={row.day} className="flex items-center gap-3 text-xs">
                <span className="w-11 font-medium">{row.day}</span>
                <span className="w-9 text-[10px] font-mono opacity-65 text-right">{row.precip}</span>
                <span className="w-8 text-right font-mono tabular-nums opacity-75">
                  {fmt(row.low)}
                </span>
                <div
                  className="relative flex-1 h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: scheme.surfaceContainerHighest }}
                >
                  <div
                    className="absolute inset-y-0 rounded-full m3-spring"
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      background: `linear-gradient(90deg, ${scheme.secondary}, ${scheme.primary})`,
                    }}
                  />
                </div>
                <span className="w-8 font-mono font-semibold tabular-nums">
                  {fmt(row.high)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
