import { useMemo, useState } from 'react';
import { CalendarDays, Check, Copy, MapPin, Plus } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface CalendarAgendaKitSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type RsvpStatus = 'yes' | 'maybe' | 'no';

interface AgendaEvent {
  id: string;
  time: string;
  title: string;
  location: string;
  duration: string;
  tone: 'primary' | 'secondary' | 'tertiary';
  rsvp: RsvpStatus;
}

const INITIAL_EVENTS: AgendaEvent[] = [
  {
    id: 'e1',
    time: '09:00',
    title: 'Design Token Sync',
    location: 'Room 4B · Meet',
    duration: '30m',
    tone: 'primary',
    rsvp: 'yes',
  },
  {
    id: 'e2',
    time: '11:30',
    title: 'Compose Motion Review',
    location: 'Studio Lab',
    duration: '45m',
    tone: 'secondary',
    rsvp: 'maybe',
  },
  {
    id: 'e3',
    time: '14:00',
    title: 'Android 16 Widget QA',
    location: 'Pixel Test Bench',
    duration: '1h',
    tone: 'tertiary',
    rsvp: 'yes',
  },
];

const QUICK_ADD_CHIPS = [
  { title: 'Coffee Sync', time: '16:00', duration: '20m' },
  { title: 'Release Triage', time: '16:30', duration: '30m' },
  { title: 'Focus Block', time: '17:00', duration: '1h' },
];

export function CalendarAgendaKitSection({
  scheme,
  onTriggerSnackbar,
}: CalendarAgendaKitSectionProps) {
  const [events, setEvents] = useState<AgendaEvent[]>(INITIAL_EVENTS);
  const [selectedDay, setSelectedDay] = useState(23);
  const [copied, setCopied] = useState(false);

  const cycleRsvp = (id: string) => {
    const order: RsvpStatus[] = ['yes', 'maybe', 'no'];
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== id) return ev;
        const next = order[(order.indexOf(ev.rsvp) + 1) % order.length];
        return { ...ev, rsvp: next };
      }),
    );
  };

  const addQuickEvent = (chip: (typeof QUICK_ADD_CHIPS)[number]) => {
    const id = `ev-${Date.now()}-${chip.title}`;
    setEvents((prev) => [
      ...prev,
      {
        id,
        time: chip.time,
        title: chip.title,
        location: 'Quick Add · Calendar',
        duration: chip.duration,
        tone: prev.length % 3 === 0 ? 'primary' : prev.length % 3 === 1 ? 'secondary' : 'tertiary',
        rsvp: 'yes',
      },
    ]);
    onTriggerSnackbar(`Added "${chip.title}" at ${chip.time}`);
  };

  const composeCode = useMemo(() => {
    return `@Composable
fun AgendaTimelineItem(
    time: String,
    title: String,
    location: String,
    rsvpLabel: String,
    onToggleRsvp: () -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(
            text = time,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.width(44.dp),
        )
        Surface(
            modifier = Modifier.weight(1f),
            shape = MaterialTheme.shapes.medium,
            color = MaterialTheme.colorScheme.primaryContainer,
            contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
        ) {
            Row(
                Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(Modifier.weight(1f)) {
                    Text(title, style = MaterialTheme.typography.titleSmall)
                    Text(location, style = MaterialTheme.typography.bodySmall)
                }
                AssistChip(
                    onClick = onToggleRsvp,
                    label = { Text(rsvpLabel) },
                )
            }
        }
    }
}`;
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose agenda timeline snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const toneColors = (tone: AgendaEvent['tone']) => {
    if (tone === 'secondary') {
      return { bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer };
    }
    if (tone === 'tertiary') {
      return { bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer };
    }
    return { bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer };
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Calendar &amp; Agenda Kit
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Color-coded event cards, live &ldquo;Now&rdquo; indicator line, interactive RSVP chips, and quick-add composer.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 p-4 rounded-2xl border border-black/10 dark:border-white/10 space-y-3.5"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          {/* Compact Week Strip */}
          <div className="grid grid-cols-7 gap-1">
            {[
              { d: 'M', n: 21 },
              { d: 'T', n: 22 },
              { d: 'W', n: 23 },
              { d: 'T', n: 24 },
              { d: 'F', n: 25 },
              { d: 'S', n: 26 },
              { d: 'S', n: 27 },
            ].map((day) => {
              const active = selectedDay === day.n;
              return (
                <button
                  key={day.n}
                  type="button"
                  onClick={() => setSelectedDay(day.n)}
                  className="m3-spring-fast flex flex-col items-center py-1.5 rounded-xl cursor-pointer"
                  style={{
                    backgroundColor: active ? scheme.primary : 'transparent',
                    color: active ? scheme.onPrimary : scheme.onSurfaceVariant,
                  }}
                >
                  <span className="text-[10px] opacity-80">{day.d}</span>
                  <span className="text-xs font-semibold tabular-nums">{day.n}</span>
                </button>
              );
            })}
          </div>

          {/* Timeline + Now Marker */}
          <div className="space-y-2.5">
            {events.map((ev, index) => {
              const colors = toneColors(ev.tone);
              return (
                <div key={ev.id} className="space-y-2.5">
                  {index === 1 && (
                    <div className="flex items-center gap-2 py-0.5">
                      <span
                        className="text-[10px] font-mono font-bold tabular-nums w-10"
                        style={{ color: scheme.primary }}
                      >
                        10:45
                      </span>
                      <div className="flex-1 flex items-center">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: scheme.primary }}
                        />
                        <span
                          className="h-[2px] flex-1"
                          style={{ backgroundColor: scheme.primary }}
                        />
                      </div>
                      <span
                        className="text-[10px] font-semibold uppercase tracking-wide"
                        style={{ color: scheme.primary }}
                      >
                        Now
                      </span>
                    </div>
                  )}
                  <div className="flex items-start gap-2.5">
                    <span className="text-[11px] font-mono tabular-nums opacity-70 w-10 pt-2.5">
                      {ev.time}
                    </span>
                    <div
                      className="flex-1 rounded-xl p-3 flex items-center justify-between gap-3 m3-spring"
                      style={{ backgroundColor: colors.bg, color: colors.fg }}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-semibold truncate">{ev.title}</div>
                        <div className="flex items-center gap-1 text-[11px] opacity-80 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{ev.location}</span>
                          <span>· {ev.duration}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleRsvp(ev.id)}
                        className="m3-spring-fast m3-spring-press px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wide shrink-0 cursor-pointer"
                        style={{
                          backgroundColor:
                            ev.rsvp === 'yes'
                              ? scheme.primary
                              : ev.rsvp === 'maybe'
                                ? scheme.surfaceContainerHighest
                                : scheme.errorContainer,
                          color:
                            ev.rsvp === 'yes'
                              ? scheme.onPrimary
                              : ev.rsvp === 'maybe'
                                ? scheme.onSurface
                                : scheme.onErrorContainer,
                        }}
                      >
                        {ev.rsvp}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick-Add Event Composer */}
          <div className="pt-2 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-medium opacity-70 mr-1">Quick add:</span>
            {QUICK_ADD_CHIPS.map((chip) => (
              <button
                key={chip.title}
                type="button"
                onClick={() => addQuickEvent(chip)}
                className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer"
                style={{
                  backgroundColor: scheme.surfaceContainerHighest,
                  color: scheme.onSurface,
                }}
              >
                <Plus className="w-3 h-3" />
                {chip.title}
              </button>
            ))}
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-80">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
