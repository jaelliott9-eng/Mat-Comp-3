import { useMemo, useState } from 'react';
import { Check, Copy, MousePointerClick } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  RippleColorRole,
  STATE_LAYER_PRESETS,
  StateLayerConfig,
  generateRippleConfigurationKotlin,
  hexToRgba,
} from '../utils/expressiveLabs';

interface StateLayerRippleLabProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function StateLayerRippleLab({ scheme, onTriggerSnackbar }: StateLayerRippleLabProps) {
  const [config, setConfig] = useState<StateLayerConfig>(STATE_LAYER_PRESETS[0].config);
  const [ripplePulse, setRipplePulse] = useState<{ x: number; y: number; key: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const rippleHex = useMemo(() => {
    switch (config.rippleRole) {
      case 'primary': return scheme.primary;
      case 'secondary': return scheme.secondary;
      case 'tertiary': return scheme.tertiary;
      case 'onSurface': return scheme.onSurface;
    }
  }, [config.rippleRole, scheme]);

  const kotlinCode = useMemo(() => generateRippleConfigurationKotlin(config), [config]);

  const triggerRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRipplePulse({ x: e.clientX - rect.left, y: e.clientY - rect.top, key: Date.now() });
    window.setTimeout(() => setRipplePulse(null), 550);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied RippleConfiguration Kotlin code');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const stateTiles = [
    { label: 'Hover', alpha: config.hoverOpacity },
    { label: 'Focus', alpha: config.focusOpacity },
    { label: 'Pressed', alpha: config.pressedOpacity },
    { label: 'Dragged', alpha: config.draggedOpacity },
  ];

  return (
    <section
      aria-label="State Layer and Ripple Interaction Tester"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <MousePointerClick className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              State Layer &amp; Ripple Interaction Tester
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Tune hover, focus, pressed, dragged, and disabled opacities with live ripple testing and Compose export.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy RippleConfig
        </button>
      </div>

      {/* Presets & Ripple Role */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATE_LAYER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setConfig(preset.config);
                onTriggerSnackbar(`Loaded ${preset.label} state layers`);
              }}
              className="px-2.5 py-1 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-neutral-500">Ripple Color:</span>
          {(['primary', 'secondary', 'tertiary', 'onSurface'] as RippleColorRole[]).map((role) => {
            const active = config.rippleRole === role;
            return (
              <button
                key={role}
                type="button"
                aria-pressed={active}
                onClick={() => setConfig({ ...config, rippleRole: role })}
                className={`px-2 py-1 text-[11px] font-mono rounded-md border cursor-pointer ${
                  active ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                }`}
                style={
                  active ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer } : undefined
                }
              >
                {role}
              </button>
            );
          })}
          <label className="inline-flex items-center gap-1.5 ml-1 cursor-pointer">
            <input
              type="checkbox"
              checked={config.bounded}
              onChange={(e) => setConfig({ ...config, bounded: e.target.checked })}
              className="w-3.5 h-3.5 rounded"
            />
            <span>Bounded</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Opacity Sliders */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              { key: 'hoverOpacity', label: 'Hover', max: 0.25 },
              { key: 'focusOpacity', label: 'Focus', max: 0.25 },
              { key: 'pressedOpacity', label: 'Pressed', max: 0.35 },
              { key: 'draggedOpacity', label: 'Dragged', max: 0.35 },
              { key: 'disabledContainerOpacity', label: 'Disabled BG', max: 0.3 },
              { key: 'disabledContentOpacity', label: 'Disabled FG', max: 0.6 },
            ] as const
          ).map((item) => (
            <div key={item.key} className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
                <span>{item.label}</span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                  {Math.round(config[item.key] * 100)}%
                </span>
              </div>
              <input
                type="range"
                aria-label={`${item.label} state layer opacity`}
                min={0.02}
                max={item.max}
                step={0.01}
                value={config[item.key]}
                onChange={(e) => setConfig({ ...config, [item.key]: Number(e.target.value) })}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
              />
            </div>
          ))}
        </div>

        {/* Live Ripple & State Swatches */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {stateTiles.map((tile) => (
              <div
                key={tile.label}
                className="rounded-xl p-3 border border-black/10 dark:border-white/10"
                style={{
                  backgroundColor: scheme.surfaceContainerLow,
                  color: scheme.onSurface,
                  backgroundImage: `linear-gradient(${hexToRgba(rippleHex, tile.alpha)}, ${hexToRgba(rippleHex, tile.alpha)})`,
                }}
              >
                <div className="text-xs font-semibold">{tile.label}</div>
                <div className="text-[11px] font-mono opacity-75">
                  {Math.round(tile.alpha * 100)}% overlay
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Interactive Click-to-Ripple Surface */}
            <button
              type="button"
              onClick={triggerRipple}
              className={`relative p-4 rounded-xl border border-black/10 dark:border-white/10 text-left cursor-pointer ${
                config.bounded ? 'overflow-hidden' : 'overflow-visible'
              }`}
              style={{ backgroundColor: scheme.surfaceContainer, color: scheme.onSurface }}
            >
              {ripplePulse && (
                <span
                  key={ripplePulse.key}
                  className="pointer-events-none absolute w-48 h-48 -ml-24 -mt-24 rounded-full animate-ping"
                  style={{
                    left: `${ripplePulse.x}px`,
                    top: `${ripplePulse.y}px`,
                    backgroundColor: hexToRgba(rippleHex, Math.max(0.18, config.pressedOpacity * 1.4)),
                  }}
                />
              )}
              <div className="relative z-10 text-xs font-semibold">Click to Test Live Ripple</div>
              <div className="relative z-10 text-[11px] opacity-75 mt-0.5">
                {config.bounded ? 'Bounded inside card edges' : 'Unbounded radial pulse'} · {config.rippleRole}
              </div>
            </button>

            {/* Disabled State Preview */}
            <div
              className="p-4 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700"
              style={{
                backgroundColor: hexToRgba(scheme.onSurface, config.disabledContainerOpacity),
                color: hexToRgba(scheme.onSurface, config.disabledContentOpacity),
              }}
            >
              <div className="text-xs font-semibold">Disabled Component Preview</div>
              <div className="text-[11px] font-mono mt-0.5">
                bg {Math.round(config.disabledContainerOpacity * 100)}% · fg {Math.round(config.disabledContentOpacity * 100)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-52">
        <code>{kotlinCode}</code>
      </pre>
    </section>
  );
}
