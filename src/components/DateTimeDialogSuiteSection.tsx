import { useState } from 'react';
import { CalendarDays, Clock3, Copy, MessageSquareWarning } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface DateTimeDialogSuiteSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export function DateTimeDialogSuiteSection({
  scheme,
  onTriggerSnackbar,
}: DateTimeDialogSuiteSectionProps) {
  const [rangeStart, setRangeStart] = useState(8);
  const [rangeEnd, setRangeEnd] = useState(14);
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(30);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [dialogStatus, setDialogStatus] = useState<'idle' | 'confirmed' | 'cancelled'>('idle');

  const handleDayClick = (day: number) => {
    if (day < rangeStart) {
      setRangeStart(day);
    } else if (day > rangeStart && rangeStart === rangeEnd) {
      setRangeEnd(day);
    } else {
      setRangeStart(day);
      setRangeEnd(day);
    }
  };

  const composeSnippet = `val dateRangeState = rememberDateRangePickerState(
    initialSelectedStartDateMillis = /* Day ${rangeStart} */,
    initialSelectedEndDateMillis = /* Day ${rangeEnd} */,
)
val timeState = rememberTimePickerState(
    initialHour = ${period === 'PM' && hour < 12 ? hour + 12 : period === 'AM' && hour === 12 ? 0 : hour},
    initialMinute = ${minute},
    is24Hour = false,
)`;

  const copySnippet = () => {
    navigator.clipboard?.writeText(composeSnippet).catch(() => {});
    onTriggerSnackbar('Copied Compose Date/Time picker snippet');
  };

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 border m3-spring"
      style={{
        backgroundColor: scheme.surfaceContainerLow,
        borderColor: scheme.outlineVariant,
        color: scheme.onSurface,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: scheme.tertiaryContainer, color: scheme.onTertiaryContainer }}
          >
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Date/Time Picker &amp; Dialog Suite
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Test calendar range highlight, digital time selector, and confirmation dialog tonal roles.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={copySnippet}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Date Range Picker */}
        <div
          className="rounded-3xl p-4 border"
          style={{
            backgroundColor: scheme.surfaceContainerHigh,
            borderColor: scheme.outlineVariant,
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold">Select Range</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: scheme.primaryContainer,
                color: scheme.onPrimaryContainer,
              }}
            >
              Feb {rangeStart} – {rangeEnd}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium mb-1" style={{ color: scheme.onSurfaceVariant }}>
            {WEEKDAYS.map((d, i) => (
              <div key={`${d}-${i}`}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {DAYS.map((day) => {
              const isEdge = day === rangeStart || day === rangeEnd;
              const isInRange = day > rangeStart && day < rangeEnd;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className="h-8 text-xs font-medium flex items-center justify-center m3-spring cursor-pointer"
                  style={{
                    backgroundColor: isEdge
                      ? scheme.primary
                      : isInRange
                        ? scheme.primaryContainer
                        : 'transparent',
                    color: isEdge
                      ? scheme.onPrimary
                      : isInRange
                        ? scheme.onPrimaryContainer
                        : scheme.onSurface,
                    borderRadius: isEdge ? '9999px' : isInRange ? '0px' : '9999px',
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Picker */}
        <div
          className="rounded-3xl p-4 border flex flex-col justify-between gap-4"
          style={{
            backgroundColor: scheme.surfaceContainerHigh,
            borderColor: scheme.outlineVariant,
          }}
        >
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold mb-3">
              <Clock3 className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
              Enter Time
            </div>

            <div className="flex items-center justify-center gap-2">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-semibold"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                }}
              >
                {String(hour).padStart(2, '0')}
              </div>
              <span className="text-3xl font-bold">:</span>
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-semibold"
                style={{
                  backgroundColor: scheme.surfaceContainerHighest,
                  color: scheme.onSurface,
                }}
              >
                {String(minute).padStart(2, '0')}
              </div>
              <div
                className="flex flex-col rounded-xl overflow-hidden border"
                style={{ borderColor: scheme.outline }}
              >
                {(['AM', 'PM'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className="px-2.5 py-2.5 text-xs font-semibold cursor-pointer m3-spring"
                    style={{
                      backgroundColor: period === p ? scheme.tertiaryContainer : scheme.surface,
                      color: period === p ? scheme.onTertiaryContainer : scheme.onSurfaceVariant,
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-[11px]" style={{ color: scheme.onSurfaceVariant }}>
              Hour ({hour})
              <input
                type="range"
                min={1}
                max={12}
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
                className="w-full accent-current mt-1"
                style={{ color: scheme.primary }}
              />
            </label>
            <label className="block text-[11px]" style={{ color: scheme.onSurfaceVariant }}>
              Minute ({String(minute).padStart(2, '0')})
              <input
                type="range"
                min={0}
                max={55}
                step={5}
                value={minute}
                onChange={(e) => setMinute(Number(e.target.value))}
                className="w-full accent-current mt-1"
                style={{ color: scheme.primary }}
              />
            </label>
          </div>
        </div>

        {/* Confirmation Dialog */}
        <div
          className="rounded-3xl p-5 border flex flex-col justify-between shadow-sm"
          style={{
            backgroundColor: scheme.surfaceContainerHigh,
            borderColor: scheme.outlineVariant,
          }}
        >
          <div className="space-y-2.5">
            <div className="flex justify-center">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: scheme.secondaryContainer,
                  color: scheme.onSecondaryContainer,
                }}
              >
                <MessageSquareWarning className="w-5 h-5" />
              </div>
            </div>
            <h4 className="text-base font-semibold text-center">Schedule Release?</h4>
            <p className="text-xs text-center leading-relaxed" style={{ color: scheme.onSurfaceVariant }}>
              Your theme rollout will run Feb {rangeStart}–{rangeEnd} starting at{' '}
              <strong>
                {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')} {period}
              </strong>
              .
            </p>
            {dialogStatus !== 'idle' && (
              <div
                className="text-[11px] font-medium text-center py-1 px-2.5 rounded-full"
                style={{
                  backgroundColor:
                    dialogStatus === 'confirmed'
                      ? scheme.primaryContainer
                      : scheme.errorContainer,
                  color:
                    dialogStatus === 'confirmed'
                      ? scheme.onPrimaryContainer
                      : scheme.onErrorContainer,
                }}
              >
                {dialogStatus === 'confirmed' ? 'Release scheduled' : 'Cancelled'}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={() => setDialogStatus('cancelled')}
              className="px-3.5 py-2 rounded-full text-xs font-medium m3-spring-press cursor-pointer"
              style={{ color: scheme.primary }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setDialogStatus('confirmed');
                onTriggerSnackbar(
                  `Scheduled Feb ${rangeStart}-${rangeEnd} at ${hour}:${String(minute).padStart(2, '0')} ${period}`,
                );
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold m3-spring-press cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
