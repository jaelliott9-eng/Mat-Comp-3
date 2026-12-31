import { useMemo, useState } from 'react';
import { Check, Clock, Copy, Mic, Search, X } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildSearchBarComposeKt } from '../utils/studioSpringAndSuite';

interface SearchBarLabSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const RECENT_QUERIES = [
  'Material 3 dynamic surface',
  'Adaptive icon XML export',
  'Jetpack Compose spring',
  'Dark OLED contrast tokens',
  'Glance app widget template',
];

export function SearchBarLabSection({
  scheme,
  onTriggerSnackbar,
}: SearchBarLabSectionProps) {
  const [query, setQuery] = useState('');
  const [docked, setDocked] = useState(true);
  const [expanded, setExpanded] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(
    () =>
      RECENT_QUERIES.filter((q) =>
        q.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  const composeCode = useMemo(
    () => buildSearchBarComposeKt('Search Material 3 tokens...', docked),
    [docked],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose SearchBar snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Search Bar &amp; Autocomplete Filter Lab
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Customize docked vs expandable <span className="font-mono">SearchBar</span> fields with live query filtering and filter chips.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1 text-xs">
            <button
              type="button"
              aria-pressed={docked}
              onClick={() => setDocked(true)}
              className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${docked ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'}`}
            >
              Docked
            </button>
            <button
              type="button"
              aria-pressed={!docked}
              onClick={() => setDocked(false)}
              className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${!docked ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'}`}
            >
              Full-Screen
            </button>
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`lg:col-span-6 p-4 border border-black/10 dark:border-white/10 space-y-3 m3-spring ${
            docked ? 'rounded-2xl' : 'rounded-none sm:rounded-xl'
          }`}
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          <div
            className="h-12 px-4 rounded-full flex items-center gap-2.5"
            style={{ backgroundColor: scheme.surfaceContainerHigh }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: scheme.onSurfaceVariant }} />
            <input
              type="text"
              aria-label="Search bar preview input"
              value={query}
              onFocus={() => setExpanded(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Material 3 tokens..."
              className="flex-1 bg-transparent text-xs outline-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search preview"
                onClick={() => setQuery('')}
                className="p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Mic className="w-4 h-4 shrink-0 opacity-70" />
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', 'Colors', 'Widgets', 'Motion'].map((chip) => {
              const active = activeFilter === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setActiveFilter(chip)}
                  className="m3-spring-fast m3-spring-press px-3 py-1 rounded-lg text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: active ? scheme.primaryContainer : scheme.surfaceContainerHighest,
                    color: active ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                  }}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {expanded && (
            <div className="divide-y divide-black/10 dark:divide-white/10 pt-1">
              {filtered.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setQuery(item);
                    onTriggerSnackbar(`Selected query: ${item}`);
                  }}
                  className="w-full py-2 px-1.5 flex items-center gap-2.5 text-left text-xs hover:opacity-75 cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  <span className="truncate">{item}</span>
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="py-3 text-xs opacity-65 text-center">No matching queries</div>
              )}
            </div>
          )}
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-56">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
