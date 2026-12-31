import { useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, ListChecks, RefreshCw, WifiOff } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface ListStateMachineSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type FeedState = 'loading' | 'offline' | 'error' | 'end';

export function ListStateMachineSection({
  scheme,
  onTriggerSnackbar,
}: ListStateMachineSectionProps) {
  const [highlight, setHighlight] = useState<FeedState>('offline');
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(() => {
    return `sealed interface FeedUiState<out T> {
    data object Loading : FeedUiState<Nothing>
    data class Content<T>(val items: List<T>, val offline: Boolean = false, val endReached: Boolean = false) : FeedUiState<T>
    data class Error(val message: String) : FeedUiState<Nothing>
}

@Composable
fun FeedLazyColumn(state: FeedUiState<String>, onRetry: () -> Unit) {
    when (state) {
        FeedUiState.Loading -> repeat(3) { SkeletonRow() }
        is FeedUiState.Error -> ErrorRetryBanner(state.message, onRetry)
        is FeedUiState.Content -> LazyColumn {
            if (state.offline) item { OfflineBanner() }
            items(state.items) { Text(it, Modifier.padding(16.dp)) }
            if (state.endReached) item { EndOfListFooter() }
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
    onTriggerSnackbar('Copied Compose LazyColumn state machine snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              List State Machine Preview
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Compare <span className="font-mono">loading</span>, offline banner, error retry, and end-of-list states for <span className="font-mono">LazyColumn</span> screens side-by-side.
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Loading Skeleton */}
        <button
          type="button"
          onClick={() => setHighlight('loading')}
          className="text-left p-3.5 rounded-2xl border space-y-2.5 m3-spring-fast cursor-pointer"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            borderColor: highlight === 'loading' ? scheme.primary : 'rgba(128,128,128,0.2)',
          }}
        >
          <div className="text-[10px] font-mono uppercase tracking-wide opacity-70">Loading</div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full animate-pulse shrink-0"
                style={{ backgroundColor: scheme.surfaceContainerHighest }}
              />
              <div className="flex-1 space-y-1.5">
                <div
                  className="h-2.5 rounded-full animate-pulse w-3/4"
                  style={{ backgroundColor: scheme.surfaceContainerHighest }}
                />
                <div
                  className="h-2 rounded-full animate-pulse w-1/2"
                  style={{ backgroundColor: scheme.surfaceContainerHighest }}
                />
              </div>
            </div>
          ))}
        </button>

        {/* Offline Banner */}
        <button
          type="button"
          onClick={() => setHighlight('offline')}
          className="text-left p-3.5 rounded-2xl border space-y-2.5 m3-spring-fast cursor-pointer"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            borderColor: highlight === 'offline' ? scheme.primary : 'rgba(128,128,128,0.2)',
          }}
        >
          <div className="text-[10px] font-mono uppercase tracking-wide opacity-70">Offline Banner</div>
          <div
            className="p-2 rounded-xl flex items-center gap-2 text-[11px] font-medium"
            style={{
              backgroundColor: scheme.tertiaryContainer,
              color: scheme.onTertiaryContainer,
            }}
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Showing cached items</span>
          </div>
          <div className="space-y-1.5 pt-1 opacity-75 text-[11px]">
            <div className="p-2 rounded-lg" style={{ backgroundColor: scheme.surfaceContainerLowest }}>
              Theme Spec v4.2
            </div>
            <div className="p-2 rounded-lg" style={{ backgroundColor: scheme.surfaceContainerLowest }}>
              Widget Grid Preset
            </div>
          </div>
        </button>

        {/* Error + Retry */}
        <button
          type="button"
          onClick={() => setHighlight('error')}
          className="text-left p-3.5 rounded-2xl border space-y-2.5 m3-spring-fast cursor-pointer"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            borderColor: highlight === 'error' ? scheme.primary : 'rgba(128,128,128,0.2)',
          }}
        >
          <div className="text-[10px] font-mono uppercase tracking-wide opacity-70">Error + Retry</div>
          <div
            className="p-3 rounded-xl space-y-2 text-center"
            style={{
              backgroundColor: scheme.errorContainer,
              color: scheme.onErrorContainer,
            }}
          >
            <AlertTriangle className="w-4 h-4 mx-auto" />
            <div className="text-[11px] font-semibold">Couldn&apos;t refresh feed</div>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold"
              style={{ backgroundColor: scheme.error, color: scheme.onError }}
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </span>
          </div>
        </button>

        {/* End of List */}
        <button
          type="button"
          onClick={() => setHighlight('end')}
          className="text-left p-3.5 rounded-2xl border space-y-2.5 m3-spring-fast cursor-pointer"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            borderColor: highlight === 'end' ? scheme.primary : 'rgba(128,128,128,0.2)',
          }}
        >
          <div className="text-[10px] font-mono uppercase tracking-wide opacity-70">End of List</div>
          <div className="p-2 rounded-lg text-[11px] opacity-80" style={{ backgroundColor: scheme.surfaceContainerLowest }}>
            Release Checklist #18
          </div>
          <div className="flex flex-col items-center gap-1 pt-2 text-[11px]" style={{ color: scheme.onSurfaceVariant }}>
            <CheckCircle2 className="w-4 h-4" style={{ color: scheme.primary }} />
            <span className="font-medium">You&apos;re all caught up</span>
          </div>
        </button>
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-60">
        <code>{composeCode}</code>
      </pre>
    </section>
  );
}
