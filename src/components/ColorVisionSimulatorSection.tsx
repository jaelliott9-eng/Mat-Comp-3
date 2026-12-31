import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye } from 'lucide-react';
import { ColorBlindnessMode } from '../utils/colorBlindness';
import { M3ColorScheme } from '../utils/m3Color';
import { buildCvdSimulationReports } from '../utils/studioVisionPack';

interface ColorVisionSimulatorSectionProps {
  scheme: M3ColorScheme;
  activeMode: ColorBlindnessMode;
  onSelectMode?: (mode: ColorBlindnessMode) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function ColorVisionSimulatorSection({
  scheme,
  activeMode,
  onSelectMode,
  onTriggerSnackbar,
}: ColorVisionSimulatorSectionProps) {
  const [inspectMode, setInspectMode] = useState<ColorBlindnessMode>('deuteranopia');
  const reports = useMemo(() => buildCvdSimulationReports(scheme), [scheme]);
  const selectedReport =
    reports.find((r) => r.mode === inspectMode) ?? reports[0];

  return (
    <section
      aria-labelledby="cvd-matrix-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
          >
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="cvd-matrix-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Color-Blindness &amp; Vision Matrix Simulator
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Compare your live theme, widgets, and icon badges across five vision profiles with automatic separation checks.
            </p>
          </div>
        </div>

        <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 shrink-0 self-start sm:self-center">
          Active Filter: {activeMode}
        </span>
      </div>

      {/* 5-card side-by-side vision grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {reports.map((report) => {
          const isSelected = report.mode === inspectMode;
          const isGlobalActive = report.mode === activeMode;
          return (
            <div
              key={report.mode}
              className={`rounded-xl border p-3 flex flex-col gap-2.5 transition-colors ${
                isSelected
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800/50'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/30'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                    {report.shortLabel}
                  </div>
                  <div className="text-[10px] text-neutral-500 dark:text-neutral-400 line-clamp-1">
                    {report.primaryTextContrast}:1 CTA
                  </div>
                </div>
                {report.issueCount > 0 ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 shrink-0">
                    <AlertTriangle className="w-3 h-3" />
                    {report.issueCount}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    OK
                  </span>
                )}
              </div>

              {/* Simulated mini phone widget + icon strip */}
              <div
                className="rounded-lg p-2.5 space-y-2 border border-black/10"
                style={{ backgroundColor: report.surfaceSim, color: report.onSurfaceSim }}
              >
                <div
                  className="rounded-md px-2 py-1.5 text-[10px] font-semibold flex items-center justify-between"
                  style={{
                    backgroundColor: report.primaryContainerSim,
                    color: report.onPrimaryContainerSim,
                  }}
                >
                  <span>68° Sunny</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: report.errorSim }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    report.primarySim,
                    report.secondarySim,
                    report.tertiarySim,
                    report.errorSim,
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="h-5 rounded-md border border-black/10"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
                <div
                  className="rounded-md py-1 text-center text-[10px] font-semibold"
                  style={{
                    backgroundColor: report.primarySim,
                    color: report.onPrimarySim,
                  }}
                >
                  Apply
                </div>
              </div>

              <div className="flex items-center gap-1.5 mt-auto">
                <button
                  type="button"
                  onClick={() => setInspectMode(report.mode)}
                  className="flex-1 h-7 text-[11px] font-medium rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  {isSelected ? 'Inspecting' : 'Inspect'}
                </button>
                {onSelectMode && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMode(report.mode);
                      onTriggerSnackbar(`Vision filter set to ${report.label}`);
                    }}
                    className="px-2 h-7 text-[11px] font-medium rounded-md cursor-pointer"
                    style={
                      isGlobalActive
                        ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                        : {
                            backgroundColor: scheme.surfaceContainerHigh,
                            color: scheme.onSurface,
                          }
                    }
                  >
                    {isGlobalActive ? 'On' : 'Use'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Accent Separation Diagnostics for selected vision profile */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              Accent Separation Audit · {selectedReport.label}
            </h3>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
              {selectedReport.description}
            </p>
          </div>
          <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
            Surface text {selectedReport.surfaceTextContrast}:1
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {selectedReport.warnings.map((w) => (
            <div
              key={w.pairLabel}
              className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {w.pairLabel}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <span
                    className="w-4 h-4 rounded border border-black/10"
                    style={{ backgroundColor: w.simulatedA }}
                  />
                  <span
                    className="w-4 h-4 rounded border border-black/10"
                    style={{ backgroundColor: w.simulatedB }}
                  />
                  <span className="text-[10px] font-mono text-neutral-500 ml-1">
                    Δ{w.distance}
                  </span>
                </div>
              </div>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                  w.severity === 'blend'
                    ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                    : w.severity === 'close'
                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {w.severity === 'blend' ? 'Blend' : w.severity === 'close' ? 'Close' : 'Clear'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
