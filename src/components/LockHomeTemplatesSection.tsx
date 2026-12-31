import { useState } from 'react';
import { Check, Copy, LayoutTemplate, Smartphone } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  LOCK_HOME_LAYOUT_TEMPLATES,
  LockHomeLayoutTemplate,
} from '../utils/studioProBundle';

interface LockHomeTemplatesSectionProps {
  scheme: M3ColorScheme;
  isDark: boolean;
  onTriggerSnackbar: (msg: string) => void;
}

function resolveRoleColors(
  scheme: M3ColorScheme,
  role: LockHomeLayoutTemplate['widgets'][number]['role'],
): { bg: string; fg: string } {
  switch (role) {
    case 'primaryContainer':
      return { bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer };
    case 'secondaryContainer':
      return { bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer };
    case 'tertiaryContainer':
      return { bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer };
    case 'surfaceContainerHigh':
      return { bg: scheme.surfaceContainerHigh, fg: scheme.onSurface };
  }
}

export function LockHomeTemplatesSection({
  scheme,
  isDark,
  onTriggerSnackbar,
}: LockHomeTemplatesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(LOCK_HOME_LAYOUT_TEMPLATES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selected =
    LOCK_HOME_LAYOUT_TEMPLATES.find((t) => t.id === selectedId) ??
    LOCK_HOME_LAYOUT_TEMPLATES[0];

  const handleCopyJson = async (tpl: LockHomeLayoutTemplate) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(tpl, null, 2));
    } catch {
      // Ignore clipboard failure
    }
    setCopiedId(tpl.id);
    onTriggerSnackbar(`Copied "${tpl.name}" layout JSON`);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section
      aria-labelledby="lock-home-templates-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <LayoutTemplate className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="lock-home-templates-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Material You Lock Screen &amp; Home Screen Layout Templates
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Preview six paired lock-screen clock and home-screen widget layouts styled automatically with your active {isDark ? 'Dark' : 'Light'} theme.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleCopyJson(selected)}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer self-start sm:self-center shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copiedId === selected.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedId === selected.id ? 'Copied JSON' : 'Copy Selected JSON'}</span>
        </button>
      </div>

      {/* 6 Template Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {LOCK_HOME_LAYOUT_TEMPLATES.map((tpl) => {
          const active = tpl.id === selectedId;
          return (
            <div
              key={tpl.id}
              className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                active
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800/40'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/30'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
                    {tpl.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 truncate">{tpl.mood}</div>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 shrink-0">
                  {tpl.cornerRadiusDp}dp
                </span>
              </div>

              {/* Paired Lock + Home mini phones */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* Lock screen mini */}
                <div
                  className="rounded-2xl p-3 flex flex-col justify-between min-h-[156px] border border-black/10"
                  style={{
                    backgroundColor: tpl.id === 'night-oled' ? '#050507' : scheme.surfaceContainerLowest,
                    color: tpl.id === 'night-oled' ? '#EDE8FF' : scheme.onSurface,
                  }}
                >
                  <div className="text-[9px] font-mono opacity-60 uppercase">Lock</div>
                  <div className="text-center">
                    <div
                      className="font-display font-bold leading-none"
                      style={{
                        fontSize: tpl.lockStyle === 'stacked' ? 28 : 24,
                        color: tpl.id === 'night-oled' ? scheme.primaryContainer : scheme.primary,
                      }}
                    >
                      {tpl.clockLabel}
                    </div>
                    <div className="text-[9px] opacity-75 mt-1 truncate">{tpl.dateLabel}</div>
                  </div>
                  <div className="flex justify-between px-1">
                    <span className="w-4 h-4 rounded-full bg-current opacity-20" />
                    <span className="w-4 h-4 rounded-full bg-current opacity-20" />
                  </div>
                </div>

                {/* Home screen mini */}
                <div
                  className="rounded-2xl p-2.5 flex flex-col justify-between min-h-[156px] border border-black/10"
                  style={{ backgroundColor: scheme.surfaceContainerLow }}
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    {tpl.widgets.map((w) => {
                      const colors = resolveRoleColors(scheme, w.role);
                      return (
                        <div
                          key={w.title}
                          className={`p-1.5 ${w.span === 2 ? 'col-span-2' : 'col-span-1'}`}
                          style={{
                            backgroundColor: colors.bg,
                            color: colors.fg,
                            borderRadius: Math.max(8, Math.round(tpl.cornerRadiusDp * 0.42)),
                          }}
                        >
                          <div className="text-[8px] font-semibold uppercase opacity-75 truncate">
                            {w.title}
                          </div>
                          <div className="text-[11px] font-bold leading-tight truncate">
                            {w.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-4 gap-1 pt-1">
                    {tpl.dockLabels.map((lbl) => (
                      <span
                        key={lbl}
                        title={lbl}
                        className="h-4 rounded-full flex items-center justify-center text-[7px] font-bold"
                        style={{
                          backgroundColor: scheme.secondaryContainer,
                          color: scheme.onSecondaryContainer,
                        }}
                      >
                        {lbl[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(tpl.id);
                    onTriggerSnackbar(`Selected "${tpl.name}" template`);
                  }}
                  className="flex-1 h-8 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                      : { backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }
                  }
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{active ? 'Active Template' : 'Preview Template'}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Copy ${tpl.name} JSON`}
                  onClick={() => handleCopyJson(tpl)}
                  className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 cursor-pointer"
                >
                  {copiedId === tpl.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
