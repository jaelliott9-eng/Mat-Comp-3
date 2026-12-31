import { useState } from 'react';
import { CloudSun, Copy, Check, Loader2, MapPin, Wind } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  LiveWeatherSyncResult,
  generateWeatherStateKotlin,
} from '../utils/liveWeatherAndDevices';
import { buildApiUrl } from '../utils/apiBase';

interface LiveWeatherSyncBarProps {
  scheme: M3ColorScheme;
  packageName?: string;
  liveWeather: LiveWeatherSyncResult | null;
  onSyncedWeather: (result: LiveWeatherSyncResult) => void;
  onTriggerSnackbar: (msg: string) => void;
}

const QUICK_CITIES = ['Seattle', 'Tokyo', 'London', 'Phoenix'];

export function LiveWeatherSyncBar({
  scheme,
  packageName = 'com.studio.m3.app',
  liveWeather,
  onSyncedWeather,
  onTriggerSnackbar,
}: LiveWeatherSyncBarProps) {
  const [cityInput, setCityInput] = useState(liveWeather?.city ?? 'Seattle');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKt, setCopiedKt] = useState(false);

  const syncCity = async (targetCity: string) => {
    const clean = targetCity.trim();
    if (!clean || loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(buildApiUrl(`/api/weather/live?city=${encodeURIComponent(clean)}`));
      const data = (await res.json()) as LiveWeatherSyncResult & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to sync city weather.');
      } else {
        onSyncedWeather(data);
        setCityInput(data.city);
        onTriggerSnackbar(
          `Synced ${data.city} (${Math.round(data.temperatureC)}°C · ${data.conditionLabel})`,
        );
      }
    } catch {
      setErrorMsg('Unable to reach live weather endpoint.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyKotlin = async () => {
    if (!liveWeather) return;
    try {
      await navigator.clipboard.writeText(generateWeatherStateKotlin(liveWeather, packageName));
    } catch {
      // Ignore clipboard failure
    }
    setCopiedKt(true);
    onTriggerSnackbar('Copied LiveWeatherState.kt');
    window.setTimeout(() => setCopiedKt(false), 1800);
  };

  return (
    <div
      data-testid="live-weather-sync-bar"
      className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-800 dark:text-neutral-200">
          <CloudSun className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
          <span>Sync Real-World City Weather</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {QUICK_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setCityInput(city);
                void syncCity(city);
              }}
              className="px-2 py-0.5 text-[10px] font-medium rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[150px]">
          <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="City name for live weather sync"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void syncCity(cityInput);
              }
            }}
            placeholder="Enter city (e.g. Tokyo)..."
            className="w-full h-8 pl-8 pr-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          />
        </div>
        <button
          type="button"
          disabled={loading || !cityInput.trim()}
          onClick={() => void syncCity(cityInput)}
          className="h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{loading ? 'Syncing...' : 'Sync Weather'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="text-[11px] text-red-600 dark:text-red-400">{errorMsg}</div>
      )}

      {liveWeather && (
        <div
          data-testid="live-weather-badge"
          className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-neutral-200 dark:border-neutral-800 text-[11px]"
        >
          <div className="flex flex-wrap items-center gap-2 font-medium text-neutral-800 dark:text-neutral-200">
            <span>
              {liveWeather.city}
              {liveWeather.country ? `, ${liveWeather.country}` : ''}
            </span>
            <span className="font-mono font-semibold tabular-nums" style={{ color: scheme.primary }}>
              {Math.round(liveWeather.temperatureC)}°C ({Math.round(liveWeather.temperatureC * 1.8 + 32)}°F)
            </span>
            <span className="text-neutral-500 dark:text-neutral-400">
              {liveWeather.conditionLabel}
            </span>
            <span className="inline-flex items-center gap-0.5 text-neutral-500 dark:text-neutral-400 font-mono">
              <Wind className="w-3 h-3" />
              {Math.round(liveWeather.windKmh)} km/h
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyKotlin}
            className="inline-flex items-center gap-1 text-[10px] font-medium text-neutral-600 dark:text-neutral-300 hover:underline cursor-pointer"
          >
            {copiedKt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            WeatherState.kt
          </button>
        </div>
      )}
    </div>
  );
}
